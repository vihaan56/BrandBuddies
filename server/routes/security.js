import { ROLES } from '../../shared/rbac.js';
import { authenticateRequest, requirePermission } from '../middleware/auth.js';
import { HttpError, getClientMeta } from '../middleware/http.js';
import { recordAudit } from '../services/audit.js';
import { parseJsonSafe } from '../services/users.js';

export async function handleSecurityRoutes(req, res, db, path) {
  const method = (req.method || 'GET').toUpperCase();
  const { ipAddress, userAgent } = getClientMeta(req);

  // GET /api/admin/audit
  if (path === '/audit' && method === 'GET') {
    const ctx = await authenticateRequest(req, db);
    await requirePermission(ctx, 'security.view_logs', db, req, 'security');

    const url = new URL(req.url, 'http://localhost');
    const moduleFilter = url.searchParams.get('module')?.trim() || '';
    const resultFilter = url.searchParams.get('result')?.trim() || '';
    const userIdFilter = url.searchParams.get('userId')?.trim() || '';
    const search = url.searchParams.get('q')?.trim().toLowerCase() || '';
    const limit = Math.min(200, Math.max(1, Number(url.searchParams.get('limit') || 100)));

    const where = [];
    const params = [];

    if (moduleFilter) {
      params.push(moduleFilter);
      where.push(`module = $${params.length}`);
    }
    if (resultFilter) {
      params.push(resultFilter);
      where.push(`result = $${params.length}`);
    }
    if (userIdFilter) {
      params.push(userIdFilter);
      where.push(`(actor_user_id = $${params.length} OR target_id = $${params.length})`);
    }
    if (search) {
      params.push(`%${search}%`);
      where.push(`(LOWER(actor_email) LIKE $${params.length} OR LOWER(action) LIKE $${params.length} OR LOWER(module) LIKE $${params.length})`);
    }

    params.push(limit);
    const whereClause = where.length > 0 ? `WHERE ${where.join(' AND ')}` : '';
    const rows = await db.all(
      `SELECT * FROM audit_logs ${whereClause} ORDER BY created_at DESC LIMIT $${params.length}`,
      params,
    );

    return {
      status: 200,
      body: {
        logs: rows.map((r) => ({
          id: r.id,
          actorUserId: r.actor_user_id,
          actorEmail: r.actor_email,
          action: r.action,
          module: r.module,
          targetId: r.target_id,
          result: r.result,
          ipAddress: r.ip_address,
          userAgent: r.user_agent,
          metadata: parseJsonSafe(r.metadata_json, {}),
          createdAt: r.created_at,
        })),
      },
    };
  }

  // GET /api/admin/login-history
  if (path === '/login-history' && method === 'GET') {
    const ctx = await authenticateRequest(req, db);
    await requirePermission(ctx, 'security.view_logs', db, req, 'security');

    const url = new URL(req.url, 'http://localhost');
    const resultFilter = url.searchParams.get('result')?.trim() || '';
    const userIdFilter = url.searchParams.get('userId')?.trim() || '';
    const limit = Math.min(200, Math.max(1, Number(url.searchParams.get('limit') || 100)));

    const where = [];
    const params = [];
    if (resultFilter) {
      params.push(resultFilter);
      where.push(`result = $${params.length}`);
    }
    if (userIdFilter) {
      params.push(userIdFilter);
      where.push(`user_id = $${params.length}`);
    }

    params.push(limit);
    const whereClause = where.length > 0 ? `WHERE ${where.join(' AND ')}` : '';
    const rows = await db.all(
      `SELECT * FROM login_history ${whereClause} ORDER BY created_at DESC LIMIT $${params.length}`,
      params,
    );

    return {
      status: 200,
      body: {
        history: rows.map((r) => ({
          id: r.id,
          userId: r.user_id,
          email: r.email,
          result: r.result,
          failureReason: r.failure_reason,
          ipAddress: r.ip_address,
          userAgent: r.user_agent,
          createdAt: r.created_at,
        })),
      },
    };
  }

  // GET /api/admin/sessions
  if (path === '/sessions' && method === 'GET') {
    const ctx = await authenticateRequest(req, db);
    await requirePermission(ctx, 'security.manage_sessions', db, req, 'sessions');

    const rows = await db.all(
      `SELECT s.id, s.user_id, s.ip_address, s.user_agent, s.revoked_at, s.revoke_reason,
              s.expires_at, s.last_seen_at, s.created_at,
              u.name AS user_name, u.email AS user_email, u.role AS user_role
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.revoked_at IS NULL AND s.expires_at > $1
       ORDER BY s.last_seen_at DESC`,
      [new Date().toISOString()],
    );

    return {
      status: 200,
      body: {
        sessions: rows.map((s) => ({
          id: s.id,
          userId: s.user_id,
          userName: s.user_name,
          userEmail: s.user_email,
          userRole: s.user_role,
          ipAddress: s.ip_address,
          userAgent: s.user_agent,
          expiresAt: s.expires_at,
          lastSeenAt: s.last_seen_at,
          createdAt: s.created_at,
          isCurrent: s.id === ctx.session.id,
        })),
      },
    };
  }

  // POST /api/admin/sessions/:id/revoke
  const revokeMatch = path.match(/^\/sessions\/([^/]+)\/revoke$/);
  if (revokeMatch && method === 'POST') {
    const ctx = await authenticateRequest(req, db);
    await requirePermission(ctx, 'security.manage_sessions', db, req, 'sessions');
    const sessionId = revokeMatch[1];

    const row = await db.get(
      `SELECT s.*, u.role AS user_role, u.email AS user_email
       FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.id = $1`,
      [sessionId],
    );
    if (!row) {
      throw new HttpError(404, 'SESSION_NOT_FOUND', 'Session not found.');
    }
    if (row.user_role === ROLES.SUPER_ADMIN && ctx.user.role !== ROLES.SUPER_ADMIN) {
      throw new HttpError(
        403,
        'SUPER_ADMIN_PROTECTED',
        'Only a Super Admin can revoke a Super Admin session.',
      );
    }

    await db.run(
      `UPDATE sessions SET revoked_at = $1, revoked_by = $2, revoke_reason = $3 WHERE id = $4 AND revoked_at IS NULL`,
      [new Date().toISOString(), ctx.user.id, 'security_panel_revoked', sessionId],
    );

    await recordAudit(db, {
      actorUserId: ctx.user.id,
      actorEmail: ctx.user.email,
      action: 'session.revoked',
      module: 'sessions',
      targetId: sessionId,
      result: 'success',
      ipAddress,
      userAgent,
      metadata: { targetEmail: row.user_email },
    });

    return { status: 200, body: { ok: true } };
  }

  return null;
}
