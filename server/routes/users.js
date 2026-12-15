import crypto from 'node:crypto';
import {
  EMPLOYEE_ROLES,
  ROLES,
  USER_STATUSES,
  isValidPermission,
  sanitizePermissions,
  userHasPermission,
} from '../../shared/rbac.js';
import { generateRandomToken, hashToken } from '../security/crypto.js';
import {
  authenticateRequest,
  requirePermission,
  requireReauth,
  requireSuperAdmin,
} from '../middleware/auth.js';
import { HttpError, getAppOrigin, getClientMeta, parseJsonBody } from '../middleware/http.js';
import { recordAudit } from '../services/audit.js';
import { sendAccountSecurityEmail } from '../services/email.js';
import {
  countActiveSuperAdmins,
  getUserByEmailRaw,
  getUserByIdRaw,
  isValidEmail,
  parseJsonSafe,
  revokeAllUserSessions,
  serializePublicUser,
} from '../services/users.js';

const VALID_ROLES = new Set([ROLES.SUPER_ADMIN, ...EMPLOYEE_ROLES]);
const VALID_MANAGE_STATUSES = new Set([
  USER_STATUSES.ACTIVE,
  USER_STATUSES.INACTIVE,
  USER_STATUSES.SUSPENDED,
  USER_STATUSES.PENDING_SETUP,
]);

export async function handleUserAndRoleRoutes(req, res, db, path) {
  const method = (req.method || 'GET').toUpperCase();
  const { ipAddress, userAgent } = getClientMeta(req);

  // Role templates endpoints: /api/admin/roles
  if (path === '/roles' && method === 'GET') {
    const ctx = await authenticateRequest(req, db);
    if (
      ctx.user.role !== ROLES.SUPER_ADMIN &&
      !userHasPermission(ctx.user, 'users.view') &&
      !userHasPermission(ctx.user, 'users.manage_permissions')
    ) {
      await requirePermission(ctx, 'users.view', db, req, 'users');
    }
    const rows = await db.all(`SELECT * FROM role_templates ORDER BY role_key ASC`);
    return {
      status: 200,
      body: {
        roles: rows.filter((r) => EMPLOYEE_ROLES.includes(r.role_key)).map((r) => ({
          key: r.role_key,
          label: r.label,
          description: r.description,
          permissions: parseJsonSafe(r.permissions_json, []),
          updatedAt: r.updated_at,
        })),
      },
    };
  }

  const roleMatch = path.match(/^\/roles\/([A-Z_]+)$/);
  if (roleMatch && method === 'PUT') {
    const ctx = await authenticateRequest(req, db);
    await requireSuperAdmin(ctx, db, req);
    const roleKey = roleMatch[1];
    if (!EMPLOYEE_ROLES.includes(roleKey)) {
      throw new HttpError(400, 'INVALID_ROLE_TEMPLATE', 'Unknown or non-editable role template.');
    }

    const body = await parseJsonBody(req);
    const label = String(body?.label || '').trim();
    const description = String(body?.description || '').trim();
    const rawPerms = Array.isArray(body?.permissions) ? body.permissions : [];
    for (const p of rawPerms) {
      if (!isValidPermission(p)) {
        throw new HttpError(422, 'INVALID_PERMISSION', `Unknown permission: ${p}`);
      }
    }
    const permissions = sanitizePermissions(rawPerms);
    const now = new Date().toISOString();

    await db.run(
      `UPDATE role_templates
       SET label = COALESCE(NULLIF($1, ''), label),
           description = $2,
           permissions_json = $3,
           updated_by = $4,
           updated_at = $5
       WHERE role_key = $6`,
      [label, description, JSON.stringify(permissions), ctx.user.id, now, roleKey],
    );

    await recordAudit(db, {
      actorUserId: ctx.user.id,
      actorEmail: ctx.user.email,
      action: 'role_template.updated',
      module: 'roles',
      targetId: roleKey,
      result: 'success',
      ipAddress,
      userAgent,
      metadata: { permissionCount: permissions.length, permissions },
    });

    const updated = await db.get(`SELECT * FROM role_templates WHERE role_key = $1`, [roleKey]);
    return {
      status: 200,
      body: {
        ok: true,
        role: {
          key: updated.role_key,
          label: updated.label,
          description: updated.description,
          permissions: parseJsonSafe(updated.permissions_json, []),
          updatedAt: updated.updated_at,
        },
      },
    };
  }

  // GET /api/admin/users
  if (path === '/users' && method === 'GET') {
    const ctx = await authenticateRequest(req, db);
    await requirePermission(ctx, 'users.view', db, req, 'users');

    const rows = await db.all(`SELECT * FROM users ORDER BY created_at DESC`);
    const activeSessions = await db.all(
      `SELECT user_id, COUNT(*) AS count FROM sessions WHERE revoked_at IS NULL AND expires_at > $1 GROUP BY user_id`,
      [new Date().toISOString()],
    );
    const sessionCountMap = new Map(activeSessions.map((r) => [r.user_id, Number(r.count)]));

    return {
      status: 200,
      body: {
        users: rows.map((r) => ({
          ...serializePublicUser(r),
          activeSessionCount: sessionCountMap.get(r.id) || 0,
        })),
      },
    };
  }

  // POST /api/admin/users
  if (path === '/users' && method === 'POST') {
    const ctx = await authenticateRequest(req, db);
    await requirePermission(ctx, 'users.create', db, req, 'users');

    const body = await parseJsonBody(req);
    const name = String(body?.name || '').trim();
    const email = String(body?.email || '').trim().toLowerCase();
    const role = String(body?.role || ROLES.CUSTOM_ROLE).trim();
    const requestedStatus = String(body?.status || USER_STATUSES.PENDING_SETUP).trim();
    const notes = String(body?.notes || '').trim().slice(0, 500);

    if (!name || name.length < 2) {
      throw new HttpError(422, 'INVALID_NAME', 'Employee name must be at least 2 characters.');
    }
    if (!isValidEmail(email)) {
      throw new HttpError(422, 'INVALID_EMAIL', 'Please provide a valid email address.');
    }
    if (!VALID_ROLES.has(role)) {
      throw new HttpError(422, 'INVALID_ROLE', 'Invalid role specified.');
    }
    if (!VALID_MANAGE_STATUSES.has(requestedStatus)) {
      throw new HttpError(422, 'INVALID_STATUS', 'Invalid account status.');
    }

    // Only initial setup may create the owner.
    if (role === ROLES.SUPER_ADMIN) {
      await recordAudit(db, {
        actorUserId: ctx.user.id,
        actorEmail: ctx.user.email,
        action: 'user.privilege_escalation_blocked',
        module: 'security',
        result: 'denied',
        ipAddress,
        userAgent,
        metadata: { attemptedRole: role, targetEmail: email },
      });
      throw new HttpError(
        403,
        'PRIVILEGE_ESCALATION_FORBIDDEN',
        'Only one Super Admin account is allowed.',
      );
    }

    let permissions = [];
    if (role !== ROLES.SUPER_ADMIN) {
      if (Array.isArray(body?.permissions)) {
        await requirePermission(ctx, 'users.manage_permissions', db, req, 'users');
        for (const p of body.permissions) {
          if (!isValidPermission(p)) {
            throw new HttpError(422, 'INVALID_PERMISSION', `Unknown permission: ${p}`);
          }
        }
        if (
          body.permissions.includes('security.manage_admins') &&
          ctx.user.role !== ROLES.SUPER_ADMIN
        ) {
          throw new HttpError(
            403,
            'PRIVILEGE_ESCALATION_FORBIDDEN',
            'Only a Super Admin can grant security.manage_admins.',
          );
        }
        permissions = sanitizePermissions(body.permissions);
      } else {
        const tpl = await db.get(`SELECT permissions_json FROM role_templates WHERE role_key = $1`, [
          role,
        ]);
        permissions = sanitizePermissions(parseJsonSafe(tpl?.permissions_json, []));
      }
    }

    const existing = await getUserByEmailRaw(db, email);
    if (existing) {
      throw new HttpError(409, 'EMAIL_EXISTS', 'An account with this email already exists.');
    }

    const now = new Date().toISOString();
    const userId = crypto.randomUUID();
    // Account starts in pending_setup (or requested status if inactive/suspended; active still requires password setup via invite token)
    const initialStatus =
      requestedStatus === USER_STATUSES.INACTIVE || requestedStatus === USER_STATUSES.SUSPENDED
        ? requestedStatus
        : USER_STATUSES.PENDING_SETUP;

    await db.run(
      `INSERT INTO users (
        id, name, email, password_hash, role, status, permissions_json,
        notes, mfa_enabled, failed_login_attempts, created_by, created_at, updated_at
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)`,
      [
        userId,
        name,
        email,
        null,
        role,
        initialStatus,
        JSON.stringify(permissions),
        notes,
        0,
        0,
        ctx.user.id,
        now,
        now,
      ],
    );

    // Issue secure one-time password setup invitation token (72h)
    const rawInviteToken = generateRandomToken(32);
    const tokenHash = hashToken(rawInviteToken);
    const expiresAt = new Date(Date.now() + 72 * 60 * 60 * 1000).toISOString();
    await db.run(
      `INSERT INTO password_tokens (id, user_id, token_hash, purpose, expires_at, created_by, created_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7)`,
      [crypto.randomUUID(), userId, tokenHash, 'invite', expiresAt, ctx.user.id, now],
    );

    const setupUrl = `${getAppOrigin(req)}/admin/setup-password?token=${encodeURIComponent(
      rawInviteToken,
    )}`;

    let emailResult = { delivered: false, channel: 'none' };
    if (body?.sendInvite !== false) {
      emailResult = await sendAccountSecurityEmail({
        to: email,
        subject: 'Brand Buddies Admin — Complete Your Account Setup',
        text: [
          `Hello ${name},`,
          '',
          `You have been invited to the Brand Buddies Admin Dashboard (${role}).`,
          'Use the secure one-time link below within 72 hours to set your password:',
          setupUrl,
          '',
          'This link expires automatically after use.',
        ].join('\n'),
      });
    }

    await recordAudit(db, {
      actorUserId: ctx.user.id,
      actorEmail: ctx.user.email,
      action: 'user.created',
      module: 'users',
      targetId: userId,
      result: 'success',
      ipAddress,
      userAgent,
      metadata: {
        targetEmail: email,
        role,
        status: initialStatus,
        permissionCount: permissions.length,
        emailDelivered: emailResult.delivered,
      },
    });

    const created = await getUserByIdRaw(db, userId);
    return {
      status: 201,
      body: {
        ok: true,
        user: serializePublicUser(created),
        setupUrl,
        emailDelivered: emailResult.delivered,
      },
    };
  }

  // Match /users/:id and sub-routes
  const userDetailMatch = path.match(/^\/users\/([^/]+)$/);
  if (userDetailMatch && method === 'GET') {
    const ctx = await authenticateRequest(req, db);
    await requirePermission(ctx, 'users.view', db, req, 'users');
    const targetId = userDetailMatch[1];
    const targetRow = await getUserByIdRaw(db, targetId);
    if (!targetRow) {
      throw new HttpError(404, 'USER_NOT_FOUND', 'Employee account not found.');
    }

    const canViewLogs =
      ctx.user.role === ROLES.SUPER_ADMIN || userHasPermission(ctx.user, 'security.view_logs');
    const canManageSessions =
      ctx.user.role === ROLES.SUPER_ADMIN ||
      userHasPermission(ctx.user, 'security.manage_sessions');

    const [auditRows, loginRows, sessionRows] = await Promise.all([
      canViewLogs
        ? db.all(
            `SELECT * FROM audit_logs WHERE actor_user_id = $1 OR target_id = $2 ORDER BY created_at DESC LIMIT 50`,
            [targetId, targetId],
          )
        : Promise.resolve([]),
      canViewLogs
        ? db.all(
            `SELECT * FROM login_history WHERE user_id = $1 ORDER BY created_at DESC LIMIT 30`,
            [targetId],
          )
        : Promise.resolve([]),
      canManageSessions || userHasPermission(ctx.user, 'users.view')
        ? db.all(
            `SELECT id, ip_address, user_agent, revoked_at, revoke_reason, expires_at, last_seen_at, created_at
             FROM sessions WHERE user_id = $1 ORDER BY created_at DESC LIMIT 30`,
            [targetId],
          )
        : Promise.resolve([]),
    ]);

    return {
      status: 200,
      body: {
        user: serializePublicUser(targetRow),
        activity: auditRows.map((a) => ({
          id: a.id,
          actorEmail: a.actor_email,
          action: a.action,
          module: a.module,
          targetId: a.target_id,
          result: a.result,
          ipAddress: a.ip_address,
          metadata: parseJsonSafe(a.metadata_json, {}),
          createdAt: a.created_at,
        })),
        loginHistory: loginRows.map((l) => ({
          id: l.id,
          email: l.email,
          result: l.result,
          failureReason: l.failure_reason,
          ipAddress: l.ip_address,
          userAgent: l.user_agent,
          createdAt: l.created_at,
        })),
        sessions: sessionRows.map((s) => ({
          id: s.id,
          ipAddress: s.ip_address,
          userAgent: s.user_agent,
          revokedAt: s.revoked_at,
          revokeReason: s.revoke_reason,
          expiresAt: s.expires_at,
          lastSeenAt: s.last_seen_at,
          createdAt: s.created_at,
          isActive: !s.revoked_at && new Date(s.expires_at) > new Date(),
        })),
      },
    };
  }

  // PATCH /api/admin/users/:id (edit details and/or secure email change)
  if (userDetailMatch && method === 'PATCH') {
    const ctx = await authenticateRequest(req, db);
    await requirePermission(ctx, 'users.edit', db, req, 'users');
    const targetId = userDetailMatch[1];
    const targetRow = await getUserByIdRaw(db, targetId);
    if (!targetRow) {
      throw new HttpError(404, 'USER_NOT_FOUND', 'Employee account not found.');
    }

    if (targetRow.role === ROLES.SUPER_ADMIN && ctx.user.role !== ROLES.SUPER_ADMIN) {
      throw new HttpError(
        403,
        'SUPER_ADMIN_PROTECTED',
        'Only a Super Admin can modify a Super Admin account.',
      );
    }

    const body = await parseJsonBody(req);
    const nextName =
      body?.name !== undefined ? String(body.name).trim() : targetRow.name;
    const nextNotes =
      body?.notes !== undefined ? String(body.notes).trim().slice(0, 500) : targetRow.notes;
    const nextEmail =
      body?.email !== undefined ? String(body.email).trim().toLowerCase() : targetRow.email;

    if (!nextName || nextName.length < 2) {
      throw new HttpError(422, 'INVALID_NAME', 'Name must be at least 2 characters.');
    }
    if (!isValidEmail(nextEmail)) {
      throw new HttpError(422, 'INVALID_EMAIL', 'Please enter a valid email address.');
    }

    const emailChanged = nextEmail !== targetRow.email.toLowerCase();
    if (emailChanged) {
      // Sensitive security operation: require reauthentication
      await requireReauth(ctx, body, db, req);
      const conflict = await getUserByEmailRaw(db, nextEmail);
      if (conflict && conflict.id !== targetId) {
        throw new HttpError(409, 'EMAIL_EXISTS', 'Another account already uses this email.');
      }
    }

    const now = new Date().toISOString();
    await db.run(
      `UPDATE users SET name = $1, email = $2, notes = $3, updated_at = $4 WHERE id = $5`,
      [nextName, nextEmail, nextNotes, now, targetId],
    );

    if (emailChanged && targetId !== ctx.user.id) {
      await revokeAllUserSessions(db, targetId, ctx.user.id, 'email_changed');
    }

    await recordAudit(db, {
      actorUserId: ctx.user.id,
      actorEmail: ctx.user.email,
      action: emailChanged ? 'user.email_changed' : 'user.updated',
      module: 'users',
      targetId,
      result: 'success',
      ipAddress,
      userAgent,
      metadata: {
        previousEmail: emailChanged ? targetRow.email : undefined,
        newEmail: emailChanged ? nextEmail : undefined,
        name: nextName,
      },
    });

    const updated = await getUserByIdRaw(db, targetId);
    return { status: 200, body: { ok: true, user: serializePublicUser(updated) } };
  }

  // DELETE /api/admin/users/:id
  if (userDetailMatch && method === 'DELETE') {
    const ctx = await authenticateRequest(req, db);
    await requirePermission(ctx, 'users.deactivate', db, req, 'users');
    const targetId = userDetailMatch[1];

    if (targetId === ctx.user.id) {
      throw new HttpError(403, 'SELF_DELETE_FORBIDDEN', 'You cannot delete your own account.');
    }

    const targetRow = await getUserByIdRaw(db, targetId);
    if (!targetRow) {
      throw new HttpError(404, 'USER_NOT_FOUND', 'Account not found.');
    }

    if (targetRow.role === ROLES.SUPER_ADMIN) {
      if (ctx.user.role !== ROLES.SUPER_ADMIN) {
        throw new HttpError(
          403,
          'SUPER_ADMIN_PROTECTED',
          'Only a Super Admin can delete a Super Admin account.',
        );
      }
      const adminCount = await countActiveSuperAdmins(db);
      if (adminCount <= 1 && targetRow.status === USER_STATUSES.ACTIVE) {
        throw new HttpError(
          409,
          'LAST_SUPER_ADMIN_PROTECTED',
          'Cannot delete the last active Super Admin account.',
        );
      }
    }

    const body = await parseJsonBody(req);
    await requireReauth(ctx, body, db, req);

    await db.transaction(async (tx) => {
      await tx.run(`DELETE FROM sessions WHERE user_id = $1`, [targetId]);
      await tx.run(`DELETE FROM password_tokens WHERE user_id = $1`, [targetId]);
      await tx.run(`DELETE FROM users WHERE id = $1`, [targetId]);
    });

    await recordAudit(db, {
      actorUserId: ctx.user.id,
      actorEmail: ctx.user.email,
      action: 'user.deleted',
      module: 'users',
      targetId,
      result: 'success',
      ipAddress,
      userAgent,
      metadata: { deletedEmail: targetRow.email, deletedRole: targetRow.role },
    });

    return { status: 200, body: { ok: true } };
  }

  // PATCH /api/admin/users/:id/status
  const statusMatch = path.match(/^\/users\/([^/]+)\/status$/);
  if (statusMatch && method === 'PATCH') {
    const ctx = await authenticateRequest(req, db);
    await requirePermission(ctx, 'users.deactivate', db, req, 'users');
    const targetId = statusMatch[1];

    if (targetId === ctx.user.id) {
      throw new HttpError(
        403,
        'SELF_STATUS_MODIFICATION_FORBIDDEN',
        'You cannot deactivate or suspend your own account.',
      );
    }

    const targetRow = await getUserByIdRaw(db, targetId);
    if (!targetRow) {
      throw new HttpError(404, 'USER_NOT_FOUND', 'Account not found.');
    }

    if (targetRow.role === ROLES.SUPER_ADMIN && ctx.user.role !== ROLES.SUPER_ADMIN) {
      throw new HttpError(
        403,
        'SUPER_ADMIN_PROTECTED',
        'Employees cannot deactivate or suspend a Super Admin account.',
      );
    }

    const body = await parseJsonBody(req);
    const nextStatus = String(body?.status || '').trim();
    if (![USER_STATUSES.ACTIVE, USER_STATUSES.INACTIVE, USER_STATUSES.SUSPENDED].includes(nextStatus)) {
      throw new HttpError(422, 'INVALID_STATUS', 'Status must be active, inactive, or suspended.');
    }

    if (nextStatus === USER_STATUSES.ACTIVE && !targetRow.password_hash) {
      throw new HttpError(
        422,
        'PASSWORD_NOT_SET',
        'Account cannot be activated until the user completes password setup.',
      );
    }

    if (
      targetRow.role === ROLES.SUPER_ADMIN &&
      targetRow.status === USER_STATUSES.ACTIVE &&
      nextStatus !== USER_STATUSES.ACTIVE
    ) {
      const adminCount = await countActiveSuperAdmins(db);
      if (adminCount <= 1) {
        throw new HttpError(
          409,
          'LAST_SUPER_ADMIN_PROTECTED',
          'Cannot deactivate or suspend the last active Super Admin.',
        );
      }
    }

    const now = new Date().toISOString();
    await db.run(`UPDATE users SET status = $1, updated_at = $2 WHERE id = $3`, [
      nextStatus,
      now,
      targetId,
    ]);

    if (nextStatus !== USER_STATUSES.ACTIVE) {
      await revokeAllUserSessions(db, targetId, ctx.user.id, `account_${nextStatus}`);
    }

    const actionName =
      nextStatus === USER_STATUSES.ACTIVE
        ? 'user.activated'
        : nextStatus === USER_STATUSES.SUSPENDED
          ? 'user.suspended'
          : 'user.deactivated';

    await recordAudit(db, {
      actorUserId: ctx.user.id,
      actorEmail: ctx.user.email,
      action: actionName,
      module: 'users',
      targetId,
      result: 'success',
      ipAddress,
      userAgent,
      metadata: { previousStatus: targetRow.status, nextStatus, targetEmail: targetRow.email },
    });

    const updated = await getUserByIdRaw(db, targetId);
    return { status: 200, body: { ok: true, user: serializePublicUser(updated) } };
  }

  // PUT /api/admin/users/:id/permissions
  const permMatch = path.match(/^\/users\/([^/]+)\/permissions$/);
  if (permMatch && method === 'PUT') {
    const ctx = await authenticateRequest(req, db);
    await requirePermission(ctx, 'users.manage_permissions', db, req, 'users');
    const targetId = permMatch[1];

    if (targetId === ctx.user.id) {
      await recordAudit(db, {
        actorUserId: ctx.user.id,
        actorEmail: ctx.user.email,
        action: 'user.self_permission_change_blocked',
        module: 'security',
        targetId,
        result: 'denied',
        ipAddress,
        userAgent,
      });
      throw new HttpError(
        403,
        'SELF_PERMISSION_MODIFICATION_FORBIDDEN',
        'You cannot modify your own role or permissions.',
      );
    }

    const targetRow = await getUserByIdRaw(db, targetId);
    if (!targetRow) {
      throw new HttpError(404, 'USER_NOT_FOUND', 'Account not found.');
    }

    if (targetRow.role === ROLES.SUPER_ADMIN && ctx.user.role !== ROLES.SUPER_ADMIN) {
      throw new HttpError(
        403,
        'SUPER_ADMIN_PROTECTED',
        'Employees cannot modify a Super Admin.',
      );
    }

    const body = await parseJsonBody(req);
    const nextRole = body?.role ? String(body.role).trim() : targetRow.role;
    if (nextRole === ROLES.SUPER_ADMIN && targetRow.role !== ROLES.SUPER_ADMIN) {
      throw new HttpError(403, 'OWNER_ROLE_RESERVED', 'Only one Super Admin account is allowed.');
    }
    if (!VALID_ROLES.has(nextRole)) {
      throw new HttpError(422, 'INVALID_ROLE', 'Invalid role specified.');
    }

    const rawPerms = Array.isArray(body?.permissions)
      ? body.permissions
      : parseJsonSafe(targetRow.permissions_json, []);
    for (const p of rawPerms) {
      if (!isValidPermission(p)) {
        throw new HttpError(422, 'INVALID_PERMISSION', `Unknown permission: ${p}`);
      }
    }
    const nextPermissions = nextRole === ROLES.SUPER_ADMIN ? [] : sanitizePermissions(rawPerms);

    const involvesSuperAdmin =
      nextRole === ROLES.SUPER_ADMIN ||
      targetRow.role === ROLES.SUPER_ADMIN ||
      nextPermissions.includes('security.manage_admins');

    if (involvesSuperAdmin && ctx.user.role !== ROLES.SUPER_ADMIN) {
      await recordAudit(db, {
        actorUserId: ctx.user.id,
        actorEmail: ctx.user.email,
        action: 'user.privilege_escalation_blocked',
        module: 'security',
        targetId,
        result: 'denied',
        ipAddress,
        userAgent,
        metadata: { attemptedRole: nextRole, attemptedPerms: nextPermissions },
      });
      throw new HttpError(
        403,
        'PRIVILEGE_ESCALATION_FORBIDDEN',
        'Only a Super Admin can grant or modify Super Admin privileges.',
      );
    }

    if (
      targetRow.role === ROLES.SUPER_ADMIN &&
      nextRole !== ROLES.SUPER_ADMIN &&
      targetRow.status === USER_STATUSES.ACTIVE
    ) {
      const adminCount = await countActiveSuperAdmins(db);
      if (adminCount <= 1) {
        throw new HttpError(
          409,
          'LAST_SUPER_ADMIN_PROTECTED',
          'Cannot demote the last active Super Admin.',
        );
      }
    }

    if (involvesSuperAdmin) {
      await requireReauth(ctx, body, db, req);
    }

    const previousPermissions = parseJsonSafe(targetRow.permissions_json, []);
    const now = new Date().toISOString();
    await db.run(
      `UPDATE users SET role = $1, permissions_json = $2, updated_at = $3 WHERE id = $4`,
      [nextRole, JSON.stringify(nextPermissions), now, targetId],
    );

    await recordAudit(db, {
      actorUserId: ctx.user.id,
      actorEmail: ctx.user.email,
      action:
        nextRole !== targetRow.role ? 'user.role_and_permissions_changed' : 'user.permissions_changed',
      module: 'users',
      targetId,
      result: 'success',
      ipAddress,
      userAgent,
      metadata: {
        targetEmail: targetRow.email,
        previousRole: targetRow.role,
        nextRole,
        added: nextPermissions.filter((p) => !previousPermissions.includes(p)),
        removed: previousPermissions.filter((p) => !nextPermissions.includes(p)),
      },
    });

    const updated = await getUserByIdRaw(db, targetId);
    return { status: 200, body: { ok: true, user: serializePublicUser(updated) } };
  }

  // POST /api/admin/users/:id/reset-password
  const resetPwMatch = path.match(/^\/users\/([^/]+)\/reset-password$/);
  if (resetPwMatch && method === 'POST') {
    const ctx = await authenticateRequest(req, db);
    await requirePermission(ctx, 'users.edit', db, req, 'users');
    const targetId = resetPwMatch[1];
    const targetRow = await getUserByIdRaw(db, targetId);
    if (!targetRow) {
      throw new HttpError(404, 'USER_NOT_FOUND', 'Account not found.');
    }

    if (targetRow.role === ROLES.SUPER_ADMIN && ctx.user.role !== ROLES.SUPER_ADMIN) {
      throw new HttpError(
        403,
        'SUPER_ADMIN_PROTECTED',
        'Employees cannot initiate password resets for a Super Admin.',
      );
    }

    const rawToken = generateRandomToken(32);
    const tokenHash = hashToken(rawToken);
    const now = new Date();
    const expiresAt = new Date(now.getTime() + 60 * 60 * 1000).toISOString();

    await db.run(
      `INSERT INTO password_tokens (id, user_id, token_hash, purpose, expires_at, created_by, created_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7)`,
      [crypto.randomUUID(), targetId, tokenHash, 'reset', expiresAt, ctx.user.id, now.toISOString()],
    );

    await revokeAllUserSessions(db, targetId, ctx.user.id, 'admin_password_reset');

    const resetUrl = `${getAppOrigin(req)}/admin/setup-password?token=${encodeURIComponent(rawToken)}`;
    const emailResult = await sendAccountSecurityEmail({
      to: targetRow.email,
      subject: 'Brand Buddies Admin — Password Reset Required',
      text: [
        `Hello ${targetRow.name},`,
        '',
        'An administrator has initiated a password reset for your Brand Buddies Admin account.',
        'Use this secure one-time link within 60 minutes to set a new password:',
        resetUrl,
      ].join('\n'),
    });

    await recordAudit(db, {
      actorUserId: ctx.user.id,
      actorEmail: ctx.user.email,
      action: 'user.password_reset_initiated',
      module: 'users',
      targetId,
      result: 'success',
      ipAddress,
      userAgent,
      metadata: { targetEmail: targetRow.email, emailDelivered: emailResult.delivered },
    });

    return {
      status: 200,
      body: { ok: true, resetUrl, emailDelivered: emailResult.delivered },
    };
  }

  // POST /api/admin/users/:id/sessions/revoke
  const revokeUserSessionsMatch = path.match(/^\/users\/([^/]+)\/sessions\/revoke$/);
  if (revokeUserSessionsMatch && method === 'POST') {
    const ctx = await authenticateRequest(req, db);
    await requirePermission(ctx, 'security.manage_sessions', db, req, 'sessions');
    const targetId = revokeUserSessionsMatch[1];
    const targetRow = await getUserByIdRaw(db, targetId);
    if (!targetRow) {
      throw new HttpError(404, 'USER_NOT_FOUND', 'Account not found.');
    }

    if (targetRow.role === ROLES.SUPER_ADMIN && ctx.user.role !== ROLES.SUPER_ADMIN) {
      throw new HttpError(
        403,
        'SUPER_ADMIN_PROTECTED',
        'Only a Super Admin can revoke Super Admin sessions.',
      );
    }

    const body = await parseJsonBody(req);
    const now = new Date().toISOString();

    if (body?.sessionId) {
      await db.run(
        `UPDATE sessions SET revoked_at = $1, revoked_by = $2, revoke_reason = $3
         WHERE id = $4 AND user_id = $5 AND revoked_at IS NULL`,
        [now, ctx.user.id, 'admin_revoked', String(body.sessionId), targetId],
      );
      await recordAudit(db, {
        actorUserId: ctx.user.id,
        actorEmail: ctx.user.email,
        action: 'session.revoked',
        module: 'sessions',
        targetId: String(body.sessionId),
        result: 'success',
        ipAddress,
        userAgent,
        metadata: { targetUserId: targetId },
      });
    } else {
      await revokeAllUserSessions(db, targetId, ctx.user.id, 'admin_revoked_all');
      await recordAudit(db, {
        actorUserId: ctx.user.id,
        actorEmail: ctx.user.email,
        action: 'session.revoked_all',
        module: 'sessions',
        targetId,
        result: 'success',
        ipAddress,
        userAgent,
        metadata: { targetEmail: targetRow.email },
      });
    }

    return { status: 200, body: { ok: true } };
  }

  return null;
}
