#!/usr/bin/env node
/**
 * Brand Buddies — One-Time Secure Super Admin Provisioning Script
 *
 * Usage (non-interactive via environment variables):
 *   SUPER_ADMIN_EMAIL="..." SUPER_ADMIN_PASSWORD="..." SUPER_ADMIN_NAME="Founder" npm run provision:super-admin
 *
 * Usage (interactive terminal prompt with masked password input):
 *   npm run provision:super-admin
 *
 * Security rules:
 * - Never hardcodes credentials.
 * - Refuses to overwrite or duplicate if a SUPER_ADMIN already exists.
 * - Hashes password with Argon2id.
 */

import crypto from 'node:crypto';
import readline from 'node:readline';
import { ROLES, USER_STATUSES } from '../shared/rbac.js';
import { getDatabase } from '../server/db/index.js';
import { hashPassword, validatePasswordStrength } from '../server/security/crypto.js';
import { recordAudit } from '../server/services/audit.js';
import { getUserByEmailRaw, isValidEmail } from '../server/services/users.js';

function promptLine(rl, question) {
  return new Promise((resolve) => rl.question(question, (ans) => resolve(ans.trim())));
}

function promptHidden(question) {
  return new Promise((resolve) => {
    const stdin = process.stdin;
    const stdout = process.stdout;
    stdout.write(question);
    if (!stdin.isTTY) {
      const rl = readline.createInterface({ input: stdin });
      rl.question('', (ans) => {
        rl.close();
        resolve(ans);
      });
      return;
    }
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding('utf8');
    let value = '';
    const onData = (ch) => {
      if (ch === '\r' || ch === '\n' || ch === '\u0004') {
        stdin.setRawMode(false);
        stdin.pause();
        stdin.removeListener('data', onData);
        stdout.write('\n');
        resolve(value);
      } else if (ch === '\u0003') {
        stdin.setRawMode(false);
        process.exit(1);
      } else if (ch === '\u007f' || ch === '\b') {
        if (value.length > 0) {
          value = value.slice(0, -1);
          stdout.write('\b \b');
        }
      } else {
        value += ch;
        stdout.write('*');
      }
    };
    stdin.on('data', onData);
  });
}

async function main() {
  const db = await getDatabase();
  try {
    const existingAdmin = await db.get(
      `SELECT id, email FROM users WHERE role = $1 LIMIT 1`,
      [ROLES.SUPER_ADMIN],
    );
    if (existingAdmin) {
      console.error(
        'Provisioning aborted: A SUPER_ADMIN account already exists. Use scripts/recover-super-admin.mjs if recovery is required.',
      );
      process.exitCode = 1;
      return;
    }

    let name = process.env.SUPER_ADMIN_NAME?.trim() || '';
    let email = process.env.SUPER_ADMIN_EMAIL?.trim().toLowerCase() || '';
    let password = process.env.SUPER_ADMIN_PASSWORD || '';

    if (!email || !password) {
      const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
      if (!name) {
        name = await promptLine(rl, 'Super Admin Full Name: ');
      }
      if (!email) {
        email = (await promptLine(rl, 'Super Admin Email: ')).toLowerCase();
      }
      rl.close();
      if (!password) {
        password = await promptHidden('Super Admin Password (min 12 chars, mixed case, number, symbol): ');
        const confirm = await promptHidden('Confirm Password: ');
        if (password !== confirm) {
          console.error('Passwords do not match.');
          process.exitCode = 1;
          return;
        }
      }
    }

    if (!name || name.length < 2) {
      name = 'Super Admin';
    }
    if (!isValidEmail(email)) {
      console.error('Invalid Super Admin email address.');
      process.exitCode = 1;
      return;
    }

    const pwCheck = validatePasswordStrength(password);
    if (!pwCheck.valid) {
      console.error(`Password policy error: ${pwCheck.error}`);
      process.exitCode = 1;
      return;
    }

    const existingEmail = await getUserByEmailRaw(db, email);
    if (existingEmail) {
      console.error('An account with this email already exists.');
      process.exitCode = 1;
      return;
    }

    const userId = crypto.randomUUID();
    const now = new Date().toISOString();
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
        'Provisioned via CLI setup script',
        0,
        0,
        now,
        'cli_provisioner',
        now,
        now,
      ],
    );

    await recordAudit(db, {
      actorUserId: userId,
      actorEmail: email,
      action: 'setup.super_admin_provisioned_cli',
      module: 'security',
      targetId: userId,
      result: 'success',
      metadata: { role: ROLES.SUPER_ADMIN },
    });

    console.log(`Super Admin provisioned successfully for ${email} (id: ${userId}).`);
    console.log('Recommendation: Sign in at /admin/login and enable TOTP Multi-Factor Authentication.');
  } finally {
    await db.close();
  }
}

main().catch((err) => {
  console.error('Provisioning failed:', err?.message || err);
  process.exitCode = 1;
});
