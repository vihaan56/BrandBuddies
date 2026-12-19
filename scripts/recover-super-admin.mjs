#!/usr/bin/env node
import { siteOrigin } from '../shared/siteOrigin.js';
/**
 * Brand Buddies — Super Admin Emergency Account Recovery Script
 *
 * Generates a single-use short-lived password reset token (or unlocks a locked Super Admin),
 * revokes active sessions, and optionally resets MFA if a hardware authenticator was lost.
 *
 * Usage:
 *   SUPER_ADMIN_EMAIL="..." node scripts/recover-super-admin.mjs [--reset-mfa]
 */

import crypto from 'node:crypto';
import readline from 'node:readline';
import { ROLES, USER_STATUSES } from '../shared/rbac.js';
import { getDatabase } from '../server/db/index.js';
import { generateRandomToken, hashToken } from '../server/security/crypto.js';
import { recordAudit } from '../server/services/audit.js';
import { getUserByEmailRaw, revokeAllUserSessions } from '../server/services/users.js';

async function main() {
  const db = await getDatabase();
  try {
    let email = process.env.SUPER_ADMIN_EMAIL?.trim().toLowerCase() || '';
    if (!email) {
      const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
      email = await new Promise((resolve) =>
        rl.question('Super Admin Email to recover: ', (ans) => {
          rl.close();
          resolve(ans.trim().toLowerCase());
        }),
      );
    }

    const userRow = await getUserByEmailRaw(db, email);
    if (!userRow || userRow.role !== ROLES.SUPER_ADMIN) {
      console.error('No Super Admin account found matching that email.');
      process.exitCode = 1;
      return;
    }

    const resetMfa = process.argv.includes('--reset-mfa');
    const now = new Date().toISOString();

    await db.run(
      `UPDATE users
       SET status = $1, failed_login_attempts = 0, locked_until = NULL,
           mfa_enabled = CASE WHEN $2 = 1 THEN 0 ELSE mfa_enabled END,
           mfa_secret_enc = CASE WHEN $2 = 1 THEN NULL ELSE mfa_secret_enc END,
           mfa_recovery_hashes_json = CASE WHEN $2 = 1 THEN '[]' ELSE mfa_recovery_hashes_json END,
           updated_at = $3
       WHERE id = $4`,
      [USER_STATUSES.ACTIVE, resetMfa ? 1 : 0, now, userRow.id],
    );

    await revokeAllUserSessions(db, userRow.id, 'cli_recovery', 'super_admin_recovery');

    const rawToken = generateRandomToken(32);
    const tokenHash = hashToken(rawToken);
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000).toISOString();

    await db.run(
      `INSERT INTO password_tokens (id, user_id, token_hash, purpose, expires_at, created_by, created_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7)`,
      [crypto.randomUUID(), userRow.id, tokenHash, 'reset', expiresAt, 'cli_recovery', now],
    );

    await recordAudit(db, {
      actorUserId: userRow.id,
      actorEmail: userRow.email,
      action: 'security.super_admin_cli_recovery',
      module: 'security',
      targetId: userRow.id,
      result: 'success',
      metadata: { resetMfa },
    });

    const baseUrl = siteOrigin(process.env.APP_URL || process.env.VITE_SITE_URL || 'http://localhost:5173');
    console.log('Super Admin recovery initialized. Existing sessions have been revoked.');
    console.log(`One-time recovery link (valid for 30 minutes):`);
    console.log(`${baseUrl}/admin/setup-password?token=${rawToken}`);
  } finally {
    await db.close();
  }
}

main().catch((err) => {
  console.error('Recovery failed:', err?.message || err);
  process.exitCode = 1;
});
