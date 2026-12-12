import {
  ROLES,
  USER_STATUSES,
  computeEffectivePermissions,
  sanitizePermissions,
} from '../../shared/rbac.js';

export function parseJsonSafe(raw, fallback) {
  if (raw === null || raw === undefined) return fallback;
  if (typeof raw !== 'string') return raw;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function hydrateUserRow(row) {
  if (!row) return null;
  const permissions =
    row.role === ROLES.SUPER_ADMIN
      ? computeEffectivePermissions({ role: ROLES.SUPER_ADMIN, status: USER_STATUSES.ACTIVE })
      : sanitizePermissions(parseJsonSafe(row.permissions_json, []));

  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    status: row.status,
    permissions,
    notes: row.notes || '',
    mfaEnabled: Boolean(Number(row.mfa_enabled)),
    failedLoginAttempts: Number(row.failed_login_attempts || 0),
    lockedUntil: row.locked_until || null,
    lastLoginAt: row.last_login_at || null,
    passwordChangedAt: row.password_changed_at || null,
    createdBy: row.created_by || null,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function serializePublicUser(rowOrUser) {
  if (!rowOrUser) return null;
  const u = rowOrUser.permissions ? rowOrUser : hydrateUserRow(rowOrUser);
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    status: u.status,
    permissions: u.permissions,
    effectivePermissions: computeEffectivePermissions(u),
    notes: u.notes,
    mfaEnabled: u.mfaEnabled,
    lastLoginAt: u.lastLoginAt,
    passwordChangedAt: u.passwordChangedAt,
    createdBy: u.createdBy,
    createdAt: u.createdAt,
    updatedAt: u.updatedAt,
  };
}

export async function countActiveSuperAdmins(db) {
  const row = await db.get(
    `SELECT COUNT(*) AS count FROM users WHERE role = $1 AND status = $2`,
    [ROLES.SUPER_ADMIN, USER_STATUSES.ACTIVE],
  );
  return Number(row?.count || 0);
}

export async function getUserByIdRaw(db, id) {
  return db.get(`SELECT * FROM users WHERE id = $1`, [id]);
}

export async function getUserByEmailRaw(db, email) {
  return db.get(`SELECT * FROM users WHERE LOWER(email) = LOWER($1)`, [String(email || '').trim()]);
}

export function isValidEmail(email) {
  return typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export async function revokeAllUserSessions(db, userId, revokedBy, reason) {
  const now = new Date().toISOString();
  await db.run(
    `UPDATE sessions
     SET revoked_at = $1, revoked_by = $2, revoke_reason = $3
     WHERE user_id = $4 AND revoked_at IS NULL`,
    [now, revokedBy || null, reason || 'revoked', userId],
  );
}
