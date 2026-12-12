import { ROLES, USER_STATUSES, userHasPermission } from '../../shared/rbac.js';
import { hashToken, verifyPassword } from '../security/crypto.js';
import { recordAudit } from '../services/audit.js';
import { hydrateUserRow } from '../services/users.js';
import { HttpError, getClientMeta, parseCookies } from './http.js';

export const SESSION_COOKIE_NAME = 'bb_session';
export const MFA_CHALLENGE_COOKIE_NAME = 'bb_mfa_challenge';
export const SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 hours
export const REAUTH_WINDOW_SECONDS = 60 * 10; // 10 minutes

export async function authenticateRequest(req, db) {
  const cookies = parseCookies(req);
  const rawToken = cookies[SESSION_COOKIE_NAME];
  if (!rawToken) {
    throw new HttpError(401, 'UNAUTHENTICATED', 'Authentication required.');
  }

  const tokenHash = hashToken(rawToken);
  const sessionRow = await db.get(`SELECT * FROM sessions WHERE token_hash = $1`, [tokenHash]);
  if (!sessionRow) {
    throw new HttpError(401, 'INVALID_SESSION', 'Session is invalid or expired.');
  }

  const now = new Date();
  if (sessionRow.revoked_at) {
    throw new HttpError(401, 'SESSION_REVOKED', 'Session has been revoked.');
  }
  if (new Date(sessionRow.expires_at) <= now) {
    throw new HttpError(401, 'SESSION_EXPIRED', 'Session has expired.');
  }

  const userRow = await db.get(`SELECT * FROM users WHERE id = $1`, [sessionRow.user_id]);
  if (!userRow) {
    throw new HttpError(401, 'USER_NOT_FOUND', 'Account no longer exists.');
  }

  if (userRow.status !== USER_STATUSES.ACTIVE) {
    // Immediately revoke active session when user is inactive/suspended
    await db.run(
      `UPDATE sessions SET revoked_at = $1, revoke_reason = $2 WHERE id = $3 AND revoked_at IS NULL`,
      [now.toISOString(), `account_${userRow.status}`, sessionRow.id],
    );
    throw new HttpError(401, 'ACCOUNT_INACTIVE', `Account is ${userRow.status}.`);
  }

  // Update last_seen_at
  await db.run(`UPDATE sessions SET last_seen_at = $1 WHERE id = $2`, [
    now.toISOString(),
    sessionRow.id,
  ]);

  const user = hydrateUserRow(userRow);
  return {
    user,
    rawUserRow: userRow,
    session: {
      id: sessionRow.id,
      userId: sessionRow.user_id,
      reauthExpiresAt: sessionRow.reauth_expires_at,
      expiresAt: sessionRow.expires_at,
      createdAt: sessionRow.created_at,
    },
  };
}

export async function requirePermission(ctx, permission, db, req, moduleOverride = null) {
  if (!ctx?.user || ctx.user.status !== USER_STATUSES.ACTIVE) {
    throw new HttpError(401, 'UNAUTHENTICATED', 'Authentication required.');
  }
  if (userHasPermission(ctx.user, permission)) {
    return;
  }

  const { ipAddress, userAgent } = getClientMeta(req);
  await recordAudit(db, {
    actorUserId: ctx.user.id,
    actorEmail: ctx.user.email,
    action: 'access.denied',
    module: moduleOverride || permission.split('.')[0] || 'security',
    result: 'denied',
    ipAddress,
    userAgent,
    metadata: { requiredPermission: permission, path: req.url },
  });

  throw new HttpError(403, 'FORBIDDEN', `Missing required permission: ${permission}`);
}

export async function requireAnyPermission(ctx, permissions, db, req, moduleOverride = 'security') {
  if (!ctx?.user || ctx.user.status !== USER_STATUSES.ACTIVE) {
    throw new HttpError(401, 'UNAUTHENTICATED', 'Authentication required.');
  }
  for (const p of permissions) {
    if (userHasPermission(ctx.user, p)) {
      return;
    }
  }
  const { ipAddress, userAgent } = getClientMeta(req);
  await recordAudit(db, {
    actorUserId: ctx.user.id,
    actorEmail: ctx.user.email,
    action: 'access.denied',
    module: moduleOverride,
    result: 'denied',
    ipAddress,
    userAgent,
    metadata: { requiredAnyPermission: permissions, path: req.url },
  });
  throw new HttpError(403, 'FORBIDDEN', 'You do not have permission to perform this action.');
}

export async function requireSuperAdmin(ctx, db, req) {
  if (!ctx?.user || ctx.user.status !== USER_STATUSES.ACTIVE) {
    throw new HttpError(401, 'UNAUTHENTICATED', 'Authentication required.');
  }
  if (ctx.user.role === ROLES.SUPER_ADMIN) {
    return;
  }
  const { ipAddress, userAgent } = getClientMeta(req);
  await recordAudit(db, {
    actorUserId: ctx.user.id,
    actorEmail: ctx.user.email,
    action: 'super_admin_access.denied',
    module: 'security',
    result: 'denied',
    ipAddress,
    userAgent,
    metadata: { path: req.url },
  });
  throw new HttpError(403, 'SUPER_ADMIN_REQUIRED', 'This operation requires Super Admin authority.');
}

export async function requireReauth(ctx, body, db, req) {
  const now = new Date();
  if (ctx.session.reauthExpiresAt && new Date(ctx.session.reauthExpiresAt) > now) {
    return;
  }

  const candidatePassword = body?.reauthPassword ?? body?.currentPassword;
  if (typeof candidatePassword === 'string' && candidatePassword.length > 0) {
    const valid = await verifyPassword(ctx.rawUserRow.password_hash, candidatePassword);
    if (valid) {
      const reauthUntil = new Date(Date.now() + REAUTH_WINDOW_SECONDS * 1000).toISOString();
      await db.run(`UPDATE sessions SET reauth_expires_at = $1 WHERE id = $2`, [
        reauthUntil,
        ctx.session.id,
      ]);
      ctx.session.reauthExpiresAt = reauthUntil;
      return;
    }
    const { ipAddress, userAgent } = getClientMeta(req);
    await recordAudit(db, {
      actorUserId: ctx.user.id,
      actorEmail: ctx.user.email,
      action: 'auth.reauth_failed',
      module: 'auth',
      result: 'failure',
      ipAddress,
      userAgent,
    });
    throw new HttpError(403, 'INVALID_REAUTH_PASSWORD', 'Current password verification failed.');
  }

  throw new HttpError(
    403,
    'REAUTH_REQUIRED',
    'Recent password reauthentication is required for this sensitive security operation.',
  );
}
