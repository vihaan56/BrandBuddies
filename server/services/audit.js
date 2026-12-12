import crypto from 'node:crypto';
import { redactMetadata } from '../security/crypto.js';

export async function recordAudit(
  db,
  {
    actorUserId = null,
    actorEmail = '',
    action,
    module,
    targetId = null,
    result = 'success',
    ipAddress = '',
    userAgent = '',
    metadata = {},
  },
) {
  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();
  const safeMeta = redactMetadata(metadata || {});

  await db.run(
    `INSERT INTO audit_logs (
      id, actor_user_id, actor_email, action, module, target_id,
      result, ip_address, user_agent, metadata_json, created_at
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
    [
      id,
      actorUserId,
      String(actorEmail || '').slice(0, 180),
      String(action),
      String(module),
      targetId ? String(targetId).slice(0, 180) : null,
      String(result),
      String(ipAddress || '').slice(0, 120),
      String(userAgent || '').slice(0, 300),
      JSON.stringify(safeMeta),
      createdAt,
    ],
  );
  return id;
}

export async function recordLoginAttempt(
  db,
  { userId = null, email, result, failureReason = '', ipAddress = '', userAgent = '' },
) {
  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();
  await db.run(
    `INSERT INTO login_history (
      id, user_id, email, result, failure_reason, ip_address, user_agent, created_at
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
    [
      id,
      userId,
      String(email || '').toLowerCase().slice(0, 180),
      String(result),
      String(failureReason || '').slice(0, 180),
      String(ipAddress || '').slice(0, 120),
      String(userAgent || '').slice(0, 300),
      createdAt,
    ],
  );
  return id;
}
