import crypto from 'node:crypto';
import QRCode from 'qrcode';
import { ROLES, USER_STATUSES } from '../../shared/rbac.js';
import {
  buildOtpAuthUri,
  decryptSecret,
  encryptSecret,
  generateRandomToken,
  generateRecoveryCodes,
  generateTotpSecret,
  getAuthSecret,
  hashPassword,
  hashToken,
  timingSafeEqualStrings,
  validatePasswordStrength,
  verifyPassword,
  verifyTotpCode,
} from '../security/crypto.js';
import {
  MFA_CHALLENGE_COOKIE_NAME,
  REAUTH_WINDOW_SECONDS,
  SESSION_COOKIE_NAME,
  SESSION_TTL_SECONDS,
  authenticateRequest,
  requireReauth,
} from '../middleware/auth.js';
import {
  HttpError,
  appendSetCookie,
  buildSessionCookie,
  getAppOrigin,
  getClientMeta,
  parseCookies,
  parseJsonBody,
} from '../middleware/http.js';
import { recordAudit, recordLoginAttempt } from '../services/audit.js';
import { sendAccountSecurityEmail } from '../services/email.js';
import {
  getUserByEmailRaw,
  getUserByIdRaw,
  isValidEmail,
  parseJsonSafe,
  revokeAllUserSessions,
  serializePublicUser,
} from '../services/users.js';

const MAX_FAILED_LOGINS = 5;
const LOCKOUT_MINUTES = 15;

function signMfaChallenge(userId) {
  const exp = Date.now() + 5 * 60 * 1000;
  const nonce = generateRandomToken(12);
  const payload = `${userId}.${exp}.${nonce}`;
  const sig = crypto.createHmac('sha256', getAuthSecret()).update(payload).digest('hex');
  return `${payload}.${sig}`;
}

function verifyMfaChallenge(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 4) return null;
  const [userId, expStr, nonce, sig] = parts;
  const payload = `${userId}.${expStr}.${nonce}`;
  const expectedSig = crypto.createHmac('sha256', getAuthSecret()).update(payload).digest('hex');
  if (!timingSafeEqualStrings(sig, expectedSig)) return null;
  if (Number(expStr) <= Date.now()) return null;
  return userId;
}

function hashRecoveryCode(code) {
  const normalized = String(code || '').trim().toUpperCase();
  return crypto
    .createHmac('sha256', getAuthSecret())
    .update(`bb-recovery:${normalized}`)
    .digest('hex');
}

async function createSessionForUser(db, req, res, userRow) {
  const rawToken = generateRandomToken(32);
  const tokenHash = hashToken(rawToken);
  const sessionId = crypto.randomUUID();
  const now = new Date();
  const expiresAt = new Date(now.getTime() + SESSION_TTL_SECONDS * 1000).toISOString();
  const { ipAddress, userAgent } = getClientMeta(req);

  await db.run(
    `INSERT INTO sessions (
      id, user_id, token_hash, ip_address, user_agent, reauth_expires_at,
      revoked_at, revoked_by, revoke_reason, expires_at, last_seen_at, created_at
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)`,
    [
      sessionId,
      userRow.id,
      tokenHash,
      ipAddress,
      userAgent,
      null,
      null,
      null,
      null,
      expiresAt,
      now.toISOString(),
      now.toISOString(),
    ],
  );

  appendSetCookie(
    res,
    buildSessionCookie(SESSION_COOKIE_NAME, rawToken, {
      maxAgeSeconds: SESSION_TTL_SECONDS,
      req,
    }),
  );

  return sessionId;
}

export async function handleAuthRoutes(req, res, db, subpath) {
  const method = (req.method || 'GET').toUpperCase();
  const { ipAddress, userAgent } = getClientMeta(req);

  // GET /api/auth/status
  if (method === 'GET' && subpath === '/status') {
    const row = await db.get(
      `SELECT COUNT(*) AS count FROM users WHERE role = $1`,
      [ROLES.SUPER_ADMIN],
    );
    const hasSuperAdmin = Number(row?.count || 0) > 0;
    return {
      status: 200,
      body: {
        setupRequired: !hasSuperAdmin,
        initialTokenConfigured: Boolean(
          process.env.INITIAL_SETUP_TOKEN && process.env.INITIAL_SETUP_TOKEN.trim().length >= 16,
        ),
      },
    };
  }

  // POST /api/auth/setup-super-admin (One-time secure provisioning when zero Super Admins exist)
  if (method === 'POST' && subpath === '/setup-super-admin') {
    const existingAdmin = await db.get(
      `SELECT id FROM users WHERE role = $1 LIMIT 1`,
      [ROLES.SUPER_ADMIN],
    );
    if (existingAdmin) {
      throw new HttpError(
        409,
        'SETUP_ALREADY_COMPLETED',
        'Initial Super Admin has already been provisioned.',
      );
    }

    const expectedSetupToken = process.env.INITIAL_SETUP_TOKEN?.trim();
    if (!expectedSetupToken || expectedSetupToken.length < 16) {
      throw new HttpError(
        403,
        'SETUP_TOKEN_NOT_CONFIGURED',
        'INITIAL_SETUP_TOKEN (min 16 chars) is not configured on the server. Use the CLI provisioning script instead.',
      );
    }

    const body = await parseJsonBody(req);
    const providedToken = String(body?.setupToken || '').trim();
    if (!timingSafeEqualStrings(providedToken, expectedSetupToken)) {
      await recordAudit(db, {
        actorEmail: body?.email || '',
        action: 'setup.super_admin_denied',
        module: 'security',
        result: 'denied',
        ipAddress,
        userAgent,
        metadata: { reason: 'invalid_setup_token' },
      });
      throw new HttpError(403, 'INVALID_SETUP_TOKEN', 'Invalid initial setup token.');
    }

    const name = String(body?.name || '').trim();
    const email = String(body?.email || '').trim().toLowerCase();
    const password = body?.password;

    if (!name || name.length < 2) {
      throw new HttpError(422, 'INVALID_NAME', 'Please enter a valid full name.');
    }
    if (!isValidEmail(email)) {
      throw new HttpError(422, 'INVALID_EMAIL', 'Please enter a valid email address.');
    }
    const pwCheck = validatePasswordStrength(password);
    if (!pwCheck.valid) {
      throw new HttpError(422, 'WEAK_PASSWORD', pwCheck.error);
    }

    const existingEmail = await getUserByEmailRaw(db, email);
    if (existingEmail) {
      throw new HttpError(409, 'EMAIL_EXISTS', 'An account with this email already exists.');
    }

    const now = new Date().toISOString();
    const userId = crypto.randomUUID();
    const passwordHash = await hashPassword(password);

    await db.run(
      `INSERT INTO users (
        id, name, email, password_hash, role, status, permissions_json,
        notes, mfa_enabled, failed_login_attempts, password_changed_at,
        created_by, created_at, updated_at
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)`,
      [
        userId,
        name,
        email,
        passwordHash,
        ROLES.SUPER_ADMIN,
        USER_STATUSES.ACTIVE,
        '[]',
        'Initial Super Admin account',
        0,
        0,
        now,
        'initial_setup',
        now,
        now,
      ],
    );

    const userRow = await getUserByIdRaw(db, userId);
    await createSessionForUser(db, req, res, userRow);
    await db.run(`UPDATE users SET last_login_at = $1 WHERE id = $2`, [now, userId]);

    await recordAudit(db, {
      actorUserId: userId,
      actorEmail: email,
      action: 'setup.super_admin_created',
      module: 'security',
      targetId: userId,
      result: 'success',
      ipAddress,
      userAgent,
      metadata: { role: ROLES.SUPER_ADMIN },
    });

    return {
      status: 201,
      body: { ok: true, user: serializePublicUser(userRow) },
    };
  }

  // POST /api/auth/login
  if (method === 'POST' && subpath === '/login') {
    const body = await parseJsonBody(req);
    const email = String(body?.email || '').trim().toLowerCase();
    const password = String(body?.password || '');

    if (!isValidEmail(email) || !password) {
      throw new HttpError(400, 'INVALID_CREDENTIALS', 'Email and password are required.');
    }

    const userRow = await getUserByEmailRaw(db, email);
    if (!userRow) {
      await recordLoginAttempt(db, {
        email,
        result: 'failure',
        failureReason: 'unknown_account',
        ipAddress,
        userAgent,
      });
      await recordAudit(db, {
        actorEmail: email,
        action: 'auth.login_failed',
        module: 'auth',
        result: 'failure',
        ipAddress,
        userAgent,
        metadata: { reason: 'unknown_account' },
      });
      throw new HttpError(401, 'INVALID_CREDENTIALS', 'Invalid email or password.');
    }

    // Check account status before/after lock
    if (userRow.status === USER_STATUSES.INACTIVE || userRow.status === USER_STATUSES.SUSPENDED) {
      await recordLoginAttempt(db, {
        userId: userRow.id,
        email,
        result: 'denied',
        failureReason: `account_${userRow.status}`,
        ipAddress,
        userAgent,
      });
      await recordAudit(db, {
        actorUserId: userRow.id,
        actorEmail: email,
        action: 'auth.login_blocked',
        module: 'auth',
        targetId: userRow.id,
        result: 'denied',
        ipAddress,
        userAgent,
        metadata: { status: userRow.status },
      });
      throw new HttpError(
        403,
        'ACCOUNT_DISABLED',
        `This account is ${userRow.status}. Contact the Super Admin for assistance.`,
      );
    }

    if (userRow.status === USER_STATUSES.PENDING_SETUP || !userRow.password_hash) {
      await recordLoginAttempt(db, {
        userId: userRow.id,
        email,
        result: 'denied',
        failureReason: 'pending_password_setup',
        ipAddress,
        userAgent,
      });
      throw new HttpError(
        403,
        'ACCOUNT_PENDING_SETUP',
        'Please complete your password setup using your invitation link before signing in.',
      );
    }

    // Check brute-force lockout
    if (userRow.locked_until && new Date(userRow.locked_until) > new Date()) {
      await recordLoginAttempt(db, {
        userId: userRow.id,
        email,
        result: 'denied',
        failureReason: 'account_locked',
        ipAddress,
        userAgent,
      });
      throw new HttpError(
        429,
        'ACCOUNT_LOCKED',
        'Too many failed login attempts. Please wait 15 minutes before trying again.',
      );
    }

    const passwordValid = await verifyPassword(userRow.password_hash, password);
    if (!passwordValid) {
      const nextFailures = Number(userRow.failed_login_attempts || 0) + 1;
      const lockedUntil =
        nextFailures >= MAX_FAILED_LOGINS
          ? new Date(Date.now() + LOCKOUT_MINUTES * 60 * 1000).toISOString()
          : null;

      await db.run(
        `UPDATE users SET failed_login_attempts = $1, locked_until = $2, updated_at = $3 WHERE id = $4`,
        [nextFailures, lockedUntil, new Date().toISOString(), userRow.id],
      );
      await recordLoginAttempt(db, {
        userId: userRow.id,
        email,
        result: 'failure',
        failureReason: lockedUntil ? 'invalid_password_locked' : 'invalid_password',
        ipAddress,
        userAgent,
      });
      await recordAudit(db, {
        actorUserId: userRow.id,
        actorEmail: email,
        action: 'auth.login_failed',
        module: 'auth',
        targetId: userRow.id,
        result: 'failure',
        ipAddress,
        userAgent,
        metadata: { attemptCount: nextFailures, locked: Boolean(lockedUntil) },
      });
      throw new HttpError(401, 'INVALID_CREDENTIALS', 'Invalid email or password.');
    }

    // Password valid! Reset failure counter
    const now = new Date().toISOString();
    await db.run(
      `UPDATE users SET failed_login_attempts = 0, locked_until = NULL, updated_at = $1 WHERE id = $2`,
      [now, userRow.id],
    );

    // Check MFA
    if (Number(userRow.mfa_enabled) === 1) {
      const challengeToken = signMfaChallenge(userRow.id);
      appendSetCookie(
        res,
        buildSessionCookie(MFA_CHALLENGE_COOKIE_NAME, challengeToken, {
          maxAgeSeconds: 300,
          req,
        }),
      );
      await recordAudit(db, {
        actorUserId: userRow.id,
        actorEmail: email,
        action: 'auth.mfa_challenge_issued',
        module: 'auth',
        targetId: userRow.id,
        result: 'success',
        ipAddress,
        userAgent,
      });
      return {
        status: 200,
        body: { ok: true, mfaRequired: true },
      };
    }

    await createSessionForUser(db, req, res, userRow);
    await db.run(`UPDATE users SET last_login_at = $1 WHERE id = $2`, [now, userRow.id]);

    await recordLoginAttempt(db, {
      userId: userRow.id,
      email,
      result: 'success',
      ipAddress,
      userAgent,
    });
    await recordAudit(db, {
      actorUserId: userRow.id,
      actorEmail: email,
      action: 'auth.login_success',
      module: 'auth',
      targetId: userRow.id,
      result: 'success',
      ipAddress,
      userAgent,
      metadata: { role: userRow.role },
    });

    const refreshed = await getUserByIdRaw(db, userRow.id);
    return {
      status: 200,
      body: { ok: true, mfaRequired: false, user: serializePublicUser(refreshed) },
    };
  }

  // POST /api/auth/login-mfa
  if (method === 'POST' && subpath === '/login-mfa') {
    const cookies = parseCookies(req);
    const challengeToken = cookies[MFA_CHALLENGE_COOKIE_NAME];
    const userId = verifyMfaChallenge(challengeToken);
    if (!userId) {
      throw new HttpError(401, 'MFA_CHALLENGE_EXPIRED', 'MFA session expired. Please sign in again.');
    }

    const userRow = await getUserByIdRaw(db, userId);
    if (!userRow || userRow.status !== USER_STATUSES.ACTIVE || Number(userRow.mfa_enabled) !== 1) {
      throw new HttpError(401, 'MFA_INVALID_ACCOUNT', 'Account is not eligible for MFA verification.');
    }

    const body = await parseJsonBody(req);
    const code = String(body?.code || '').trim();
    const recoveryCode = String(body?.recoveryCode || '').trim();

    let verified = false;
    let methodUsed = 'totp';

    if (code) {
      const secret = decryptSecret(userRow.mfa_secret_enc);
      const check = verifyTotpCode(secret, code, userRow.mfa_last_step);
      if (check.valid) {
        verified = true;
        await db.run(`UPDATE users SET mfa_last_step = $1 WHERE id = $2`, [check.step, userRow.id]);
      }
    } else if (recoveryCode) {
      methodUsed = 'recovery_code';
      const hashed = hashRecoveryCode(recoveryCode);
      const storedHashes = parseJsonSafe(userRow.mfa_recovery_hashes_json, []);
      const idx = storedHashes.findIndex((h) => timingSafeEqualStrings(h, hashed));
      if (idx !== -1) {
        verified = true;
        storedHashes.splice(idx, 1);
        await db.run(`UPDATE users SET mfa_recovery_hashes_json = $1 WHERE id = $2`, [
          JSON.stringify(storedHashes),
          userRow.id,
        ]);
      }
    }

    if (!verified) {
      await recordLoginAttempt(db, {
        userId: userRow.id,
        email: userRow.email,
        result: 'failure',
        failureReason: 'invalid_mfa_code',
        ipAddress,
        userAgent,
      });
      await recordAudit(db, {
        actorUserId: userRow.id,
        actorEmail: userRow.email,
        action: 'auth.mfa_failed',
        module: 'auth',
        targetId: userRow.id,
        result: 'failure',
        ipAddress,
        userAgent,
        metadata: { method: methodUsed },
      });
      throw new HttpError(401, 'INVALID_MFA_CODE', 'Invalid authentication or recovery code.');
    }

    // Clear MFA challenge cookie and issue real session
    appendSetCookie(
      res,
      buildSessionCookie(MFA_CHALLENGE_COOKIE_NAME, '', { maxAgeSeconds: 0, req }),
    );
    await createSessionForUser(db, req, res, userRow);
    const now = new Date().toISOString();
    await db.run(`UPDATE users SET last_login_at = $1 WHERE id = $2`, [now, userRow.id]);

    await recordLoginAttempt(db, {
      userId: userRow.id,
      email: userRow.email,
      result: 'success',
      ipAddress,
      userAgent,
    });
    await recordAudit(db, {
      actorUserId: userRow.id,
      actorEmail: userRow.email,
      action: 'auth.login_success',
      module: 'auth',
      targetId: userRow.id,
      result: 'success',
      ipAddress,
      userAgent,
      metadata: { mfa: true, method: methodUsed },
    });

    const refreshed = await getUserByIdRaw(db, userRow.id);
    return {
      status: 200,
      body: { ok: true, user: serializePublicUser(refreshed) },
    };
  }

  // POST /api/auth/logout
  if (method === 'POST' && subpath === '/logout') {
    const cookies = parseCookies(req);
    const rawToken = cookies[SESSION_COOKIE_NAME];
    if (rawToken) {
      const tokenHash = hashToken(rawToken);
      const sessionRow = await db.get(`SELECT * FROM sessions WHERE token_hash = $1`, [tokenHash]);
      if (sessionRow) {
        await db.run(
          `UPDATE sessions SET revoked_at = $1, revoke_reason = $2 WHERE id = $3 AND revoked_at IS NULL`,
          [new Date().toISOString(), 'user_logout', sessionRow.id],
        );
        const userRow = await getUserByIdRaw(db, sessionRow.user_id);
        await recordAudit(db, {
          actorUserId: sessionRow.user_id,
          actorEmail: userRow?.email || '',
          action: 'auth.logout',
          module: 'auth',
          targetId: sessionRow.id,
          result: 'success',
          ipAddress,
          userAgent,
        });
      }
    }
    appendSetCookie(res, buildSessionCookie(SESSION_COOKIE_NAME, '', { maxAgeSeconds: 0, req }));
    appendSetCookie(
      res,
      buildSessionCookie(MFA_CHALLENGE_COOKIE_NAME, '', { maxAgeSeconds: 0, req }),
    );
    return { status: 200, body: { ok: true } };
  }

  // GET /api/auth/me
  if (method === 'GET' && subpath === '/me') {
    const ctx = await authenticateRequest(req, db);
    const roles = await db.all(`SELECT * FROM role_templates ORDER BY role_key ASC`);
    return {
      status: 200,
      body: {
        user: serializePublicUser(ctx.rawUserRow),
        session: ctx.session,
        roleTemplates: roles.map((r) => ({
          key: r.role_key,
          label: r.label,
          description: r.description,
          permissions: parseJsonSafe(r.permissions_json, []),
        })),
      },
    };
  }

  // POST /api/auth/reauthenticate
  if (method === 'POST' && subpath === '/reauthenticate') {
    const ctx = await authenticateRequest(req, db);
    const body = await parseJsonBody(req);
    const password = String(body?.password || '');
    const valid = await verifyPassword(ctx.rawUserRow.password_hash, password);
    if (!valid) {
      await recordAudit(db, {
        actorUserId: ctx.user.id,
        actorEmail: ctx.user.email,
        action: 'auth.reauth_failed',
        module: 'auth',
        result: 'failure',
        ipAddress,
        userAgent,
      });
      throw new HttpError(403, 'INVALID_REAUTH_PASSWORD', 'Password verification failed.');
    }

    if (ctx.user.mfaEnabled) {
      const totpCode = String(body?.totpCode || '').trim();
      const secret = decryptSecret(ctx.rawUserRow.mfa_secret_enc);
      const check = verifyTotpCode(secret, totpCode, ctx.rawUserRow.mfa_last_step);
      if (!check.valid) {
        throw new HttpError(403, 'MFA_REQUIRED_FOR_REAUTH', 'Valid 6-digit MFA code required.');
      }
      await db.run(`UPDATE users SET mfa_last_step = $1 WHERE id = $2`, [check.step, ctx.user.id]);
    }

    const reauthUntil = new Date(Date.now() + REAUTH_WINDOW_SECONDS * 1000).toISOString();
    await db.run(`UPDATE sessions SET reauth_expires_at = $1 WHERE id = $2`, [
      reauthUntil,
      ctx.session.id,
    ]);
    await recordAudit(db, {
      actorUserId: ctx.user.id,
      actorEmail: ctx.user.email,
      action: 'auth.reauth_success',
      module: 'auth',
      result: 'success',
      ipAddress,
      userAgent,
    });
    return { status: 200, body: { ok: true, reauthExpiresAt: reauthUntil } };
  }

  // POST /api/auth/change-password
  if (method === 'POST' && subpath === '/change-password') {
    const ctx = await authenticateRequest(req, db);
    const body = await parseJsonBody(req);
    await requireReauth(ctx, body, db, req);

    const newPassword = body?.newPassword;
    const pwCheck = validatePasswordStrength(newPassword);
    if (!pwCheck.valid) {
      throw new HttpError(422, 'WEAK_PASSWORD', pwCheck.error);
    }

    const newHash = await hashPassword(newPassword);
    const now = new Date().toISOString();
    await db.run(
      `UPDATE users SET password_hash = $1, password_changed_at = $2, updated_at = $3 WHERE id = $4`,
      [newHash, now, now, ctx.user.id],
    );

    // Revoke all OTHER sessions for this user
    await db.run(
      `UPDATE sessions SET revoked_at = $1, revoked_by = $2, revoke_reason = $3
       WHERE user_id = $4 AND id != $5 AND revoked_at IS NULL`,
      [now, ctx.user.id, 'password_changed', ctx.user.id, ctx.session.id],
    );

    await recordAudit(db, {
      actorUserId: ctx.user.id,
      actorEmail: ctx.user.email,
      action: 'auth.password_changed',
      module: 'auth',
      targetId: ctx.user.id,
      result: 'success',
      ipAddress,
      userAgent,
    });

    return { status: 200, body: { ok: true, message: 'Password updated securely.' } };
  }

  // POST /api/auth/forgot-password
  if (method === 'POST' && subpath === '/forgot-password') {
    const body = await parseJsonBody(req);
    const email = String(body?.email || '').trim().toLowerCase();
    if (!isValidEmail(email)) {
      throw new HttpError(422, 'INVALID_EMAIL', 'Please provide a valid email address.');
    }

    const userRow = await getUserByEmailRaw(db, email);
    if (userRow && (userRow.status === USER_STATUSES.ACTIVE || userRow.status === USER_STATUSES.PENDING_SETUP)) {
      const rawToken = generateRandomToken(32);
      const tokenHash = hashToken(rawToken);
      const now = new Date();
      const expiresAt = new Date(now.getTime() + 30 * 60 * 1000).toISOString();

      await db.run(
        `INSERT INTO password_tokens (id, user_id, token_hash, purpose, expires_at, created_by, created_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7)`,
        [crypto.randomUUID(), userRow.id, tokenHash, 'reset', expiresAt, 'self_service', now.toISOString()],
      );

      const resetUrl = `${getAppOrigin(req)}/admin/setup-password?token=${encodeURIComponent(rawToken)}`;
      await sendAccountSecurityEmail({
        to: userRow.email,
        subject: 'Brand Buddies Admin — Password Reset Verification',
        text: [
          `Hello ${userRow.name},`,
          '',
          'A password reset was requested for your Brand Buddies Admin account.',
          'Use the secure one-time link below within 30 minutes:',
          resetUrl,
          '',
          'If you did not request this, you can safely ignore this message.',
        ].join('\n'),
      });

      await recordAudit(db, {
        actorUserId: userRow.id,
        actorEmail: userRow.email,
        action: 'auth.password_reset_requested',
        module: 'auth',
        targetId: userRow.id,
        result: 'success',
        ipAddress,
        userAgent,
      });
    } else {
      await recordAudit(db, {
        actorEmail: email,
        action: 'auth.password_reset_requested',
        module: 'auth',
        result: 'ignored',
        ipAddress,
        userAgent,
        metadata: { reason: userRow ? `status_${userRow.status}` : 'unknown_email' },
      });
    }

    // Never confirm email existence in public response
    return {
      status: 200,
      body: {
        ok: true,
        message: 'If an eligible account matches that email, password reset instructions have been sent.',
      },
    };
  }

  // GET /api/auth/verify-token?token=...
  if (method === 'GET' && subpath === '/verify-token') {
    const url = new URL(req.url, 'http://localhost');
    const rawToken = String(url.searchParams.get('token') || '').trim();
    if (!rawToken) {
      return { status: 200, body: { valid: false } };
    }
    const tokenHash = hashToken(rawToken);
    const tokenRow = await db.get(`SELECT * FROM password_tokens WHERE token_hash = $1`, [tokenHash]);
    if (!tokenRow || tokenRow.used_at || new Date(tokenRow.expires_at) <= new Date()) {
      return { status: 200, body: { valid: false } };
    }
    const userRow = await getUserByIdRaw(db, tokenRow.user_id);
    if (!userRow || userRow.status === USER_STATUSES.SUSPENDED || userRow.status === USER_STATUSES.INACTIVE) {
      return { status: 200, body: { valid: false } };
    }
    const [local, domain] = userRow.email.split('@');
    const maskedEmail = `${local.slice(0, 2)}***@${domain}`;
    return {
      status: 200,
      body: { valid: true, purpose: tokenRow.purpose, maskedEmail, name: userRow.name },
    };
  }

  // POST /api/auth/complete-password-setup
  if (method === 'POST' && subpath === '/complete-password-setup') {
    const body = await parseJsonBody(req);
    const rawToken = String(body?.token || '').trim();
    const newPassword = body?.newPassword;

    if (!rawToken) {
      throw new HttpError(400, 'INVALID_TOKEN', 'Verification token is required.');
    }
    const pwCheck = validatePasswordStrength(newPassword);
    if (!pwCheck.valid) {
      throw new HttpError(422, 'WEAK_PASSWORD', pwCheck.error);
    }

    const tokenHash = hashToken(rawToken);
    const tokenRow = await db.get(`SELECT * FROM password_tokens WHERE token_hash = $1`, [tokenHash]);
    if (!tokenRow || tokenRow.used_at || new Date(tokenRow.expires_at) <= new Date()) {
      throw new HttpError(400, 'TOKEN_EXPIRED_OR_INVALID', 'This password link is invalid or has expired.');
    }

    const userRow = await getUserByIdRaw(db, tokenRow.user_id);
    if (!userRow || userRow.status === USER_STATUSES.INACTIVE || userRow.status === USER_STATUSES.SUSPENDED) {
      throw new HttpError(403, 'ACCOUNT_DISABLED', 'This account is disabled.');
    }

    const now = new Date().toISOString();
    const newHash = await hashPassword(newPassword);
    const nextStatus =
      userRow.status === USER_STATUSES.PENDING_SETUP ? USER_STATUSES.ACTIVE : userRow.status;

    await db.run(
      `UPDATE users
       SET password_hash = $1, status = $2, failed_login_attempts = 0, locked_until = NULL,
           password_changed_at = $3, updated_at = $4
       WHERE id = $5`,
      [newHash, nextStatus, now, now, userRow.id],
    );

    await db.run(`UPDATE password_tokens SET used_at = $1 WHERE id = $2`, [now, tokenRow.id]);
    await revokeAllUserSessions(db, userRow.id, userRow.id, 'password_reset_completed');

    await recordAudit(db, {
      actorUserId: userRow.id,
      actorEmail: userRow.email,
      action:
        tokenRow.purpose === 'reset'
          ? 'auth.password_reset_completed'
          : 'auth.password_setup_completed',
      module: 'auth',
      targetId: userRow.id,
      result: 'success',
      ipAddress,
      userAgent,
    });

    return { status: 200, body: { ok: true, message: 'Password configured. You may now sign in.' } };
  }

  async function requireMfaOwner() {
    const ctx = await authenticateRequest(req, db);
    if (ctx.user.role !== ROLES.SUPER_ADMIN) {
      throw new HttpError(403, 'OWNER_ONLY', 'Only the Super Admin can manage MFA.');
    }
    return ctx;
  }

  // POST /api/auth/mfa/setup
  if (method === 'POST' && subpath === '/mfa/setup') {
    const ctx = await requireMfaOwner();
    const body = await parseJsonBody(req);
    await requireReauth(ctx, body, db, req);

    const secret = generateTotpSecret();
    const encrypted = encryptSecret(secret);
    await db.run(`UPDATE users SET mfa_pending_secret_enc = $1, updated_at = $2 WHERE id = $3`, [
      encrypted,
      new Date().toISOString(),
      ctx.user.id,
    ]);

    const otpauthUri = buildOtpAuthUri({ secret, email: ctx.user.email });
    const qrDataUrl = await QRCode.toDataURL(otpauthUri, { margin: 1, width: 220 });

    return {
      status: 200,
      body: { ok: true, otpauthUri, qrDataUrl, manualSecret: secret },
    };
  }

  // POST /api/auth/mfa/enable
  if (method === 'POST' && subpath === '/mfa/enable') {
    const ctx = await requireMfaOwner();
    const body = await parseJsonBody(req);
    const code = String(body?.code || '').trim();

    if (!ctx.rawUserRow.mfa_pending_secret_enc) {
      throw new HttpError(400, 'MFA_NOT_INITIATED', 'Start MFA setup before enabling.');
    }

    const secret = decryptSecret(ctx.rawUserRow.mfa_pending_secret_enc);
    const check = verifyTotpCode(secret, code);
    if (!check.valid) {
      throw new HttpError(422, 'INVALID_TOTP_CODE', 'The 6-digit authenticator code did not match.');
    }

    const recoveryCodes = generateRecoveryCodes(8);
    const recoveryHashes = recoveryCodes.map(hashRecoveryCode);
    const now = new Date().toISOString();

    await db.run(
      `UPDATE users
       SET mfa_enabled = 1, mfa_secret_enc = $1, mfa_pending_secret_enc = NULL,
           mfa_last_step = $2, mfa_recovery_hashes_json = $3, updated_at = $4
       WHERE id = $5`,
      [
        ctx.rawUserRow.mfa_pending_secret_enc,
        check.step,
        JSON.stringify(recoveryHashes),
        now,
        ctx.user.id,
      ],
    );

    await recordAudit(db, {
      actorUserId: ctx.user.id,
      actorEmail: ctx.user.email,
      action: 'auth.mfa_enabled',
      module: 'auth',
      targetId: ctx.user.id,
      result: 'success',
      ipAddress,
      userAgent,
    });

    return {
      status: 200,
      body: { ok: true, recoveryCodes },
    };
  }

  // POST /api/auth/mfa/disable
  if (method === 'POST' && subpath === '/mfa/disable') {
    const ctx = await requireMfaOwner();
    const body = await parseJsonBody(req);
    await requireReauth(ctx, body, db, req);

    if (!ctx.user.mfaEnabled) {
      throw new HttpError(400, 'MFA_NOT_ENABLED', 'MFA is not currently enabled.');
    }

    await db.run(
      `UPDATE users
       SET mfa_enabled = 0, mfa_secret_enc = NULL, mfa_pending_secret_enc = NULL,
           mfa_last_step = NULL, mfa_recovery_hashes_json = '[]', updated_at = $1
       WHERE id = $2`,
      [new Date().toISOString(), ctx.user.id],
    );

    await recordAudit(db, {
      actorUserId: ctx.user.id,
      actorEmail: ctx.user.email,
      action: 'auth.mfa_disabled',
      module: 'auth',
      targetId: ctx.user.id,
      result: 'success',
      ipAddress,
      userAgent,
    });

    return { status: 200, body: { ok: true } };
  }

  // POST /api/auth/mfa/regenerate-recovery
  if (method === 'POST' && subpath === '/mfa/regenerate-recovery') {
    const ctx = await requireMfaOwner();
    const body = await parseJsonBody(req);
    await requireReauth(ctx, body, db, req);

    if (!ctx.user.mfaEnabled) {
      throw new HttpError(400, 'MFA_NOT_ENABLED', 'MFA must be enabled first.');
    }

    const recoveryCodes = generateRecoveryCodes(8);
    const recoveryHashes = recoveryCodes.map(hashRecoveryCode);
    await db.run(
      `UPDATE users SET mfa_recovery_hashes_json = $1, updated_at = $2 WHERE id = $3`,
      [JSON.stringify(recoveryHashes), new Date().toISOString(), ctx.user.id],
    );

    await recordAudit(db, {
      actorUserId: ctx.user.id,
      actorEmail: ctx.user.email,
      action: 'auth.mfa_recovery_regenerated',
      module: 'auth',
      targetId: ctx.user.id,
      result: 'success',
      ipAddress,
      userAgent,
    });

    return { status: 200, body: { ok: true, recoveryCodes } };
  }

  return null;
}
