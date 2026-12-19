# Brand Buddies — Super Admin & RBAC Setup Guide

## Architecture Overview

- **Admin Dashboard Route:** `/admin` (`/admin/login` for authentication, `/admin/users` for Users & Permissions, `/admin/security` for Audit Logs & Sessions, `/admin/account` for Password & MFA).
- **Password Hashing:** Argon2id (`memoryCost: 65536`, `timeCost: 3`, `parallelism: 1`). Plaintext passwords are never stored or logged.
- **Sessions & CSRF:** HTTP-only opaque random session tokens stored as SHA-256 hashes in the `sessions` table, verified against live user `status` and live DB `permissions_json` on every request, with anti-CSRF origin + header verification.
- **MFA:** Optional RFC 6238 TOTP (6-digit authenticator app) with AES-256-GCM encrypted secrets at rest, step replay protection, and 8 single-use hashed recovery codes.
- **Database Support:**
  - **Production (PostgreSQL):** Set `DATABASE_URL` (Neon, Supabase, Vercel Postgres, etc.).
  - **Local Development / Tests (SQLite):** Automatically uses Node.js `node:sqlite` at `SQLITE_PATH` (defaults to `.data/brandbuddies.db`).

---

## Required & Optional Environment Variables

Configure these in `.env.local` for local dev or in Vercel Project Settings (never prefix server secrets with `VITE_`):

| Variable | Required | Description |
| :--- | :--- | :--- |
| `AUTH_SECRET` | **Required in production** | Minimum 32-character random secret used to sign MFA challenge cookies and derive MFA encryption keys. Generate via `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`. |
| `DATABASE_URL` | **Required on Vercel / prod** | PostgreSQL connection string (`postgres://...`). When omitted locally, falls back to SQLite at `SQLITE_PATH`. |
| `SQLITE_PATH` | Optional (local) | Custom SQLite file path (default: `.data/brandbuddies.db`). |
| `MFA_ENCRYPTION_KEY` | Optional | Dedicated key for AES-256-GCM TOTP secret encryption (falls back to `AUTH_SECRET`). |
| `APP_URL` | Recommended in prod | Canonical dashboard origin (e.g., `https://brandbuddies.co.in`) used when generating password setup/reset links. |
| `INITIAL_SETUP_TOKEN` | Optional | Min 16-char one-time token to enable initial Super Admin web setup at `/admin/login` when no Super Admin exists yet. |
| `RESEND_API_KEY` | Optional | Enables automatic email delivery for employee invitations and password resets. |
| `CONTACT_FROM_EMAIL` | Optional | Sender email address for Resend (e.g., `Brand Buddies Security <security@yourdomain.com>`). |
| `EMAIL_WEBHOOK_URL` | Optional | Alternative webhook endpoint to deliver security/invitation emails. |

---

## Initial Super Admin Provisioning (One-Time Setup)

No default email or password is hardcoded anywhere in the codebase.

### Option A: Interactive CLI Provisioning (Recommended)

1. Ensure `DATABASE_URL` (for production) or local SQLite is configured in `.env.local` or shell environment.
2. Run:
   ```bash
   npm run provision:super-admin
   ```
3. Enter the Super Admin full name, email address, and a strong password (minimum 12 characters with uppercase, lowercase, number, and symbol).
4. Once provisioned, the script permanently refuses to create duplicate Super Admins.

### Option B: Non-Interactive Provisioning (CI / Cloud Shell)

```bash
SUPER_ADMIN_NAME="Studio Founder" \
SUPER_ADMIN_EMAIL="founder@yourdomain.com" \
SUPER_ADMIN_PASSWORD="YourStrongPasswordHere" \
npm run provision:super-admin
```
Clear your shell history or unset the variables immediately afterward.

### Option C: Web One-Time Token Setup (Headless Deployments)

1. Set `INITIAL_SETUP_TOKEN` (at least 16 random characters) in Vercel Project Settings.
2. Visit `/admin/login`. When zero `SUPER_ADMIN` accounts exist, the one-time provisioning form appears.
3. Submit the `INITIAL_SETUP_TOKEN`, name, email, and strong password.
4. Once completed, the setup endpoint permanently locks (`409 Conflict`) and you can remove `INITIAL_SETUP_TOKEN` from environment variables.

---

## Super Admin Emergency Recovery

If a Super Admin loses access or loses their MFA authenticator device, run the server-side recovery script with direct database access:

```bash
SUPER_ADMIN_EMAIL="founder@yourdomain.com" npm run recover:super-admin
```

To also reset TOTP MFA during recovery:

```bash
SUPER_ADMIN_EMAIL="founder@yourdomain.com" node scripts/recover-super-admin.mjs --reset-mfa
```

This unlocks the account, revokes all active sessions, and outputs a single-use 30-minute recovery link.

---

## Automated Verification

Run the RBAC & security test suite:

```bash
npm test
```

Run the production build:

```bash
npm run build
```
