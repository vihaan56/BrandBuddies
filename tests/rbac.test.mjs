import { addEnquiry } from '../server/routes/studio.js';
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { after, before, describe, test } from 'node:test';
import { createDatabase } from '../server/db/index.js';
import { dispatchApiRequest } from '../server/router.js';
import { generateTotpCode } from '../server/security/crypto.js';

class InProcessCookieClient {
  constructor(db) {
    this.db = db;
    this.cookies = new Map();
  }

  setCookiesFromHeaderValues(setCookies) {
    const list = Array.isArray(setCookies) ? setCookies : setCookies ? [setCookies] : [];
    for (const raw of list) {
      const [pair, ...attrs] = String(raw).split(';');
      const eq = pair.indexOf('=');
      if (eq === -1) continue;
      const name = pair.slice(0, eq).trim();
      const val = decodeURIComponent(pair.slice(eq + 1).trim());
      const maxAgeAttr = attrs.find((a) => a.trim().toLowerCase().startsWith('max-age='));
      if ((maxAgeAttr && maxAgeAttr.split('=')[1].trim() === '0') || val === '') {
        this.cookies.delete(name);
      } else {
        this.cookies.set(name, val);
      }
    }
  }

  cookieHeader() {
    if (this.cookies.size === 0) return '';
    return Array.from(this.cookies.entries())
      .map(([k, v]) => `${k}=${encodeURIComponent(v)}`)
      .join('; ');
  }

  async request(path, { method = 'GET', body } = {}) {
    const headers = {
      host: 'localhost:5173',
      'x-bb-csrf': '1',
    };
    const cookie = this.cookieHeader();
    if (cookie) headers.cookie = cookie;
    if (body !== undefined) headers['content-type'] = 'application/json';

    const req = new EventEmitter();
    req.url = path;
    req.method = method;
    req.headers = headers;
    req.socket = { remoteAddress: '127.0.0.1' };
    if (body !== undefined) {
      req.body = body;
    }

    const resHeaders = new Map();
    const res = {
      statusCode: 200,
      setHeader(name, value) {
        resHeaders.set(name.toLowerCase(), value);
      },
      getHeader(name) {
        return resHeaders.get(name.toLowerCase());
      },
      endPayload: '',
      end(chunk) {
        this.endPayload = chunk ? String(chunk) : '';
      },
    };

    await dispatchApiRequest(req, res, this.db);
    this.setCookiesFromHeaderValues(resHeaders.get('set-cookie'));
    let data = {};
    if (res.endPayload) {
      try {
        data = JSON.parse(res.endPayload);
      } catch {
        data = { raw: res.endPayload };
      }
    }
    return { status: res.statusCode, data };
  }
}

describe('Brand Buddies RBAC & Super Admin Security Suite', () => {
  let db;
  let superAdminClient;
  let superAdminUser;
  const setupToken = 'TestSetupToken_9876543210_Secure';
  const superAdminEmail = 'founder.test@brandbuddies.local';
  const superAdminPassword = 'SuperAdmin#Pass2026!Secure';

  let employeeId;
  let employeeClient;
  const employeeEmail = 'editor.test@brandbuddies.local';
  const employeePassword = 'Employee#Pass2026!Secure';

  let hrAdminId;
  let hrAdminClient;
  const hrEmail = 'hr.manager@brandbuddies.local';
  const hrPassword = 'HrManager#Pass2026!Secure';

  before(async () => {
    process.env.AUTH_SECRET = 'test_auth_secret_must_be_at_least_32_characters_long_12345';
    process.env.INITIAL_SETUP_TOKEN = setupToken;
    db = await createDatabase({ sqlitePath: ':memory:' });
    superAdminClient = new InProcessCookieClient(db);
    employeeClient = new InProcessCookieClient(db);
    hrAdminClient = new InProcessCookieClient(db);
  });

  after(async () => {
    await db.close();
  });

  test('1. Unauthenticated requests return 401 and initial setup requires valid token', async () => {
    const unauth = await new InProcessCookieClient(db).request('/api/admin/users');
    assert.equal(unauth.status, 401);

    const statusBefore = await superAdminClient.request('/api/auth/status');
    assert.equal(statusBefore.status, 200);
    assert.equal(statusBefore.data.setupRequired, true);

    const badToken = await superAdminClient.request('/api/auth/setup-super-admin', {
      method: 'POST',
      body: {
        setupToken: 'wrong-token',
        name: 'Founder',
        email: superAdminEmail,
        password: superAdminPassword,
      },
    });
    assert.equal(badToken.status, 403);

    const weakPw = await superAdminClient.request('/api/auth/setup-super-admin', {
      method: 'POST',
      body: {
        setupToken,
        name: 'Founder',
        email: superAdminEmail,
        password: 'weak',
      },
    });
    assert.equal(weakPw.status, 422);

    const okSetup = await superAdminClient.request('/api/auth/setup-super-admin', {
      method: 'POST',
      body: {
        setupToken,
        name: 'Studio Founder',
        email: superAdminEmail,
        password: superAdminPassword,
      },
    });
    assert.equal(okSetup.status, 201);
    assert.equal(okSetup.data.user.role, 'SUPER_ADMIN');
    assert.equal(okSetup.data.user.passwordHash, undefined);
    assert.equal(okSetup.data.user.password_hash, undefined);
    superAdminUser = okSetup.data.user;

    // Verify Argon2id in DB
    const rawUser = await db.get('SELECT password_hash FROM users WHERE id = $1', [superAdminUser.id]);
    assert.ok(rawUser.password_hash.startsWith('$argon2id$'));

    // Second setup attempt must be blocked permanently
    const secondSetup = await new InProcessCookieClient(db).request('/api/auth/setup-super-admin', {
      method: 'POST',
      body: {
        setupToken,
        name: 'Attacker',
        email: 'attacker@brandbuddies.local',
        password: superAdminPassword,
      },
    });
    assert.equal(secondSetup.status, 409);
  });

  test('2. Super Admin can access all modules', async () => {
    const endpoints = [
      '/api/admin/users',
      '/api/admin/roles',
      '/api/admin/studio/analytics',
      '/api/admin/studio/records/clients',
      '/api/admin/studio/sections/identity',
      '/api/admin/blogs',
      '/api/admin/projects',
      '/api/admin/team',
      '/api/admin/services',
      '/api/admin/media',
      '/api/admin/seo',
      '/api/admin/settings',
      '/api/admin/audit',
      '/api/admin/login-history',
      '/api/admin/sessions',
    ];
    for (const ep of endpoints) {
      const res = await superAdminClient.request(ep);
      assert.equal(res.status, 200, `Expected 200 for Super Admin on ${ep}, got ${res.status}`);
    }
  });

  test('package drafts stay private, edits require a current revision and proof needs approval', async () => {
    const visitor = new InProcessCookieClient(db);
    const base = '/api/admin/studio/sections/';
    const packages = base + 'packages';
    assert.equal((await visitor.request(packages)).status,401);
    const { data: initial } = await superAdminClient.request(packages);
    assert.equal(initial.data.length,21);
    assert.equal(new Set(initial.data.map(p=>p.name)).size,21);
    assert.equal(initial.data.filter(p=>p.recommended).length,7);
    assert.equal(initial.data.find(p=>p.name==='Startup Launch').startingPrice,'₹10,999');
    assert.equal(initial.data.filter(plan=>!plan.published).length,18);
    const before = await visitor.request('/api/public/content');
    assert.deepEqual(before.data.studio.packages.map(p=>[p.name,p.startingPrice]), [
      ['Business website / Starter','₹5,999'], ['Social media / Essential','₹7,999'], ['Business Growth','₹29,999'],
    ]);
    assert.ok(before.data.studio.packages.every(p=>!('inclusions' in p) && !('exclusions' in p)));
    initial.data.forEach(plan=>{plan.published=false;});
    const result = await superAdminClient.request(packages, {method:'PUT',body:initial});
    assert.equal(result.status,200);
    assert.equal((await superAdminClient.request(packages,{method:'PUT',body:initial})).status,409);
    const after = await visitor.request('/api/public/content');
    assert.deepEqual(after.data.studio.packages,[]);
    const proof = await superAdminClient.request(base+'testimonials',{
      method:'PUT',body:{data:[{name:'Example',quote:'Example',approved:false,published:true}]},
    });
    assert.equal(proof.status,422);
  });

  test('private bookings remove a slot, reject duplicates and support explicit release', async () => {
    const visitor = new InProcessCookieClient(db);
    const base = '/api/admin/studio/';
    const slot = new Date(Date.now()+86400000).toISOString();
    const save = await superAdminClient.request(base+'sections/availability',{
      method:'PUT',body:{data:[{start:slot}]},
    });
    assert.equal(save.status,200);
    const details = {service:'Free consultation',email:'private@example.test'};
    const bookings = await Promise.allSettled([addEnquiry(db,details,slot),addEnquiry(db,details,slot)]);
    assert.equal(bookings.filter(r=>r.status==='fulfilled').length,1);
    assert.equal(bookings.find(r=>r.status==='rejected').reason.status,409);
    const content = (await visitor.request('/api/public/content')).data;
    assert.deepEqual(content.studio.availability,[]);
    assert.ok(!JSON.stringify(content).includes(details.email));
    const inbox = base+'records/enquiries';
    assert.equal((await visitor.request(inbox)).status,401);
    const {data:{items}} = await superAdminClient.request(inbox);
    assert.equal(items[0].email,details.email);
    const release = await superAdminClient.request(inbox+'/'+items[0].id,{
      method:'PUT',body:{stage:'Contacted',release:true,notes:'Internal'},
    });
    assert.equal(release.status,200);
    assert.deepEqual((await visitor.request('/api/public/content')).data.studio.availability,[{start:slot}]);
  });

  test('3. Employee creation, invite token password setup, and granular permission enforcement', async () => {
    const created = await superAdminClient.request('/api/admin/users', {
      method: 'POST',
      body: {
        name: 'Content Editor',
        email: employeeEmail,
        role: 'CONTENT_MANAGER',
        permissions: ['blog.view', 'blog.create', 'blog.edit', 'blog.publish'],
      },
    });
    assert.equal(created.status, 201);
    employeeId = created.data.user.id;
    assert.ok(created.data.setupUrl.includes('token='));
    const token = new URL(created.data.setupUrl).searchParams.get('token');

    // Cannot log in before password setup
    const prematureLogin = await employeeClient.request('/api/auth/login', {
      method: 'POST',
      body: { email: employeeEmail, password: employeePassword },
    });
    assert.equal(prematureLogin.status, 403);

    // Complete password setup
    const setupRes = await employeeClient.request('/api/auth/complete-password-setup', {
      method: 'POST',
      body: { token, newPassword: employeePassword },
    });
    assert.equal(setupRes.status, 200);

    // Token cannot be reused
    const reuseToken = await employeeClient.request('/api/auth/complete-password-setup', {
      method: 'POST',
      body: { token, newPassword: employeePassword },
    });
    assert.equal(reuseToken.status, 400);

    // Login as employee
    const loginRes = await employeeClient.request('/api/auth/login', {
      method: 'POST',
      body: { email: employeeEmail, password: employeePassword },
    });
    assert.equal(loginRes.status, 200);
    assert.equal(loginRes.data.user.role, 'CONTENT_MANAGER');

    // Permitted: view & create draft blog
    const templates = await superAdminClient.request('/api/admin/roles');
    assert.equal(templates.status, 200);
    assert.ok(!templates.data.roles.some(role => role.key === 'SUPER_ADMIN'));
    const duplicateOwner = await superAdminClient.request('/api/admin/users', {
      method: 'POST', body: { name: 'Other Owner', email: 'other@example.com', role: 'SUPER_ADMIN' },
    });
    assert.equal(duplicateOwner.status, 403);
    const promotion = await superAdminClient.request('/api/admin/users/'+employeeId+'/permissions', {
      method: 'PUT', body: { role: 'SUPER_ADMIN', permissions: [] },
    });
    assert.equal(promotion.status, 403);
    for (const action of ['setup', 'enable', 'disable', 'regenerate-recovery']) {
      const result = await employeeClient.request('/api/auth/mfa/'+action, { method: 'POST', body: {} });
      assert.equal(result.status, 403);
      assert.equal(result.data.code, 'OWNER_ONLY');
    }

    const listBlogs = await employeeClient.request('/api/admin/blogs');
    assert.equal(listBlogs.status, 200);

    const createBlog = await employeeClient.request('/api/admin/blogs', {
      method: 'POST',
      body: {
        title: 'RBAC Draft Article',
        excerpt: 'Testing draft isolation',
        body: 'Paragraph one.',
        status: 'draft',
      },
    });
    assert.equal(createBlog.status, 201);
    const blogId = createBlog.data.blog.id;

    // Draft must NOT leak on public endpoint
    const publicContentBefore = await new InProcessCookieClient(db).request('/api/public/content');
    assert.equal(publicContentBefore.status, 200);
    assert.ok(!publicContentBefore.data.blogs.some((b) => b.id === blogId));

    // Denied: cannot set SEO fields without blog.manage_seo
    const seoDenied = await employeeClient.request(`/api/admin/blogs/${blogId}`, {
      method: 'PATCH',
      body: { seoTitle: 'Injected SEO' },
    });
    assert.equal(seoDenied.status, 403);

    // Permitted: can publish blog because blog.publish is assigned
    const publishOk = await employeeClient.request(`/api/admin/blogs/${blogId}/publish`, {
      method: 'POST',
      body: {},
    });
    assert.equal(publishOk.status, 200);

    // Published blog appears on public endpoint
    const publicContentAfter = await new InProcessCookieClient(db).request('/api/public/content');
    assert.ok(publicContentAfter.data.blogs.some((b) => b.id === blogId));

    // Denied: cannot delete blog without blog.delete
    const deleteDenied = await employeeClient.request(`/api/admin/blogs/${blogId}`, {
      method: 'DELETE',
      body: {},
    });
    assert.equal(deleteDenied.status, 403);

    // Denied: cannot access unrelated modules
    assert.equal((await employeeClient.request('/api/admin/seo')).status, 403);
    assert.equal((await employeeClient.request('/api/admin/settings')).status, 403);
    assert.equal((await employeeClient.request('/api/admin/users')).status, 403);
    assert.equal((await employeeClient.request('/api/admin/audit')).status, 403);

    // Revoke blog.publish immediately -> next call with SAME session fails with 403
    const revokePerm = await superAdminClient.request(`/api/admin/users/${employeeId}/permissions`, {
      method: 'PUT',
      body: {
        role: 'CONTENT_MANAGER',
        permissions: ['blog.view', 'blog.create', 'blog.edit'],
      },
    });
    assert.equal(revokePerm.status, 200);

    const publishDeniedNow = await employeeClient.request(`/api/admin/blogs/${blogId}/publish`, {
      method: 'POST',
      body: {},
    });
    assert.equal(publishDeniedNow.status, 403);
  });

  test('4. Privilege escalation & Super Admin protection', async () => {
    // Create an employee with full user management permissions (but NOT SUPER_ADMIN)
    const hrRes = await superAdminClient.request('/api/admin/users', {
      method: 'POST',
      body: {
        name: 'HR Ops',
        email: hrEmail,
        role: 'CUSTOM_ROLE',
        permissions: [
          'users.view',
          'users.create',
          'users.edit',
          'users.deactivate',
          'users.manage_permissions',
          'security.manage_sessions',
        ],
      },
    });
    assert.equal(hrRes.status, 201);
    hrAdminId = hrRes.data.user.id;
    const hrToken = new URL(hrRes.data.setupUrl).searchParams.get('token');
    await hrAdminClient.request('/api/auth/complete-password-setup', {
      method: 'POST',
      body: { token: hrToken, newPassword: hrPassword },
    });
    const hrLogin = await hrAdminClient.request('/api/auth/login', {
      method: 'POST',
      body: { email: hrEmail, password: hrPassword },
    });
    assert.equal(hrLogin.status, 200);

    // Cannot create a SUPER_ADMIN
    const escCreate = await hrAdminClient.request('/api/admin/users', {
      method: 'POST',
      body: {
        name: 'Rogue Admin',
        email: 'rogue@brandbuddies.local',
        role: 'SUPER_ADMIN',
      },
    });
    assert.equal(escCreate.status, 403);

    // Cannot grant security.manage_admins
    const escPerm = await hrAdminClient.request(`/api/admin/users/${employeeId}/permissions`, {
      method: 'PUT',
      body: {
        role: 'CUSTOM_ROLE',
        permissions: ['security.manage_admins'],
      },
    });
    assert.equal(escPerm.status, 403);

    // Cannot promote someone else to SUPER_ADMIN
    const escPromote = await hrAdminClient.request(`/api/admin/users/${employeeId}/permissions`, {
      method: 'PUT',
      body: { role: 'SUPER_ADMIN', permissions: [] },
    });
    assert.equal(escPromote.status, 403);

    // Cannot modify own permissions
    const selfPerm = await hrAdminClient.request(`/api/admin/users/${hrAdminId}/permissions`, {
      method: 'PUT',
      body: { role: 'CUSTOM_ROLE', permissions: ['blog.delete'] },
    });
    assert.equal(selfPerm.status, 403);

    // Cannot deactivate, reset password, revoke sessions, or delete Super Admin
    assert.equal(
      (
        await hrAdminClient.request(`/api/admin/users/${superAdminUser.id}/status`, {
          method: 'PATCH',
          body: { status: 'suspended' },
        })
      ).status,
      403,
    );
    assert.equal(
      (
        await hrAdminClient.request(`/api/admin/users/${superAdminUser.id}/reset-password`, {
          method: 'POST',
          body: {},
        })
      ).status,
      403,
    );
    assert.equal(
      (
        await hrAdminClient.request(`/api/admin/users/${superAdminUser.id}/sessions/revoke`, {
          method: 'POST',
          body: { all: true },
        })
      ).status,
      403,
    );
    assert.equal(
      (
        await hrAdminClient.request(`/api/admin/users/${superAdminUser.id}`, {
          method: 'DELETE',
          body: { reauthPassword: hrPassword },
        })
      ).status,
      403,
    );

    // Last Super Admin cannot delete or deactivate self
    const selfDeactivate = await superAdminClient.request(
      `/api/admin/users/${superAdminUser.id}/status`,
      { method: 'PATCH', body: { status: 'inactive' } },
    );
    assert.equal(selfDeactivate.status, 403);

    const selfDelete = await superAdminClient.request(`/api/admin/users/${superAdminUser.id}`, {
      method: 'DELETE',
      body: { reauthPassword: superAdminPassword },
    });
    assert.equal(selfDelete.status, 403);
  });

  test('5. Deactivation, suspension, and session revocation take effect immediately', async () => {
    // Suspend employee -> existing session immediately rejected, login blocked
    const suspendRes = await superAdminClient.request(`/api/admin/users/${employeeId}/status`, {
      method: 'PATCH',
      body: { status: 'suspended' },
    });
    assert.equal(suspendRes.status, 200);

    const staleReq = await employeeClient.request('/api/admin/blogs');
    assert.equal(staleReq.status, 401);

    const blockedLogin = await new InProcessCookieClient(db).request('/api/auth/login', {
      method: 'POST',
      body: { email: employeeEmail, password: employeePassword },
    });
    assert.equal(blockedLogin.status, 403);

    // Revoke HR Admin's session directly -> next call fails with 401
    const revokeRes = await superAdminClient.request(`/api/admin/users/${hrAdminId}/sessions/revoke`, {
      method: 'POST',
      body: { all: true },
    });
    assert.equal(revokeRes.status, 200);

    const hrAfterRevoke = await hrAdminClient.request('/api/admin/users');
    assert.equal(hrAfterRevoke.status, 401);
  });

  test('6. Reauthentication, MFA TOTP + recovery code flow, password change, and audit log redaction', async () => {
    const freshSa = new InProcessCookieClient(db);
    await freshSa.request('/api/auth/login', {
      method: 'POST',
      body: { email: superAdminEmail, password: superAdminPassword },
    });

    // Delete HR Admin without reauth fails, then with reauth succeeds
    const deleteNoReauth = await freshSa.request(`/api/admin/users/${hrAdminId}`, {
      method: 'DELETE',
      body: {},
    });
    assert.equal(deleteNoReauth.status, 403);
    assert.equal(deleteNoReauth.data.code, 'REAUTH_REQUIRED');

    const deleteWithReauth = await freshSa.request(`/api/admin/users/${hrAdminId}`, {
      method: 'DELETE',
      body: { reauthPassword: superAdminPassword },
    });
    assert.equal(deleteWithReauth.status, 200);

    // MFA Setup & Verification
    const mfaSetup = await freshSa.request('/api/auth/mfa/setup', {
      method: 'POST',
      body: { reauthPassword: superAdminPassword },
    });
    assert.equal(mfaSetup.status, 200);
    const secret = mfaSetup.data.manualSecret;
    const currentStep = Math.floor(Date.now() / 1000 / 30);
    const totpCode = generateTotpCode(secret, currentStep);

    const mfaEnable = await freshSa.request('/api/auth/mfa/enable', {
      method: 'POST',
      body: { code: totpCode },
    });
    assert.equal(mfaEnable.status, 200);
    assert.equal(mfaEnable.data.recoveryCodes.length, 8);

    // New login requires MFA
    const mfaClient = new InProcessCookieClient(db);
    const step1 = await mfaClient.request('/api/auth/login', {
      method: 'POST',
      body: { email: superAdminEmail, password: superAdminPassword },
    });
    assert.equal(step1.status, 200);
    assert.equal(step1.data.mfaRequired, true);

    // Cannot access protected endpoints before completing MFA
    assert.equal((await mfaClient.request('/api/admin/users')).status, 401);

    // Replay of already-used TOTP step is rejected
    const replayAttempt = await mfaClient.request('/api/auth/login-mfa', {
      method: 'POST',
      body: { code: totpCode },
    });
    assert.equal(replayAttempt.status, 401);

    // Recovery code login succeeds
    const recoveryAttempt = await mfaClient.request('/api/auth/login-mfa', {
      method: 'POST',
      body: { recoveryCode: mfaEnable.data.recoveryCodes[0] },
    });
    assert.equal(recoveryAttempt.status, 200);
    assert.equal(recoveryAttempt.data.user.role, 'SUPER_ADMIN');
    assert.equal((await mfaClient.request('/api/admin/users')).status, 200);

    // Super Admin changes password securely -> prior session invalidated
    const nextSaPassword = 'SuperAdmin#Rotated2026!New';
    const pwChange = await mfaClient.request('/api/auth/change-password', {
      method: 'POST',
      body: { currentPassword: superAdminPassword, newPassword: nextSaPassword },
    });
    assert.equal(pwChange.status, 200);
    assert.equal((await freshSa.request('/api/admin/users')).status, 401);

    // Audit log integrity & secret redaction check
    const auditLogs = await db.all('SELECT * FROM audit_logs');
    assert.ok(auditLogs.length >= 10);
    const serializedAudit = JSON.stringify(auditLogs);
    assert.ok(!serializedAudit.includes(superAdminPassword), 'Plaintext password leaked in audit logs!');
    assert.ok(!serializedAudit.includes(nextSaPassword), 'Rotated password leaked in audit logs!');
    assert.ok(!serializedAudit.includes(employeePassword), 'Employee password leaked in audit logs!');
    assert.ok(!serializedAudit.includes(secret), 'TOTP secret leaked in audit logs!');
  });

  test('7. Granular field-level RBAC across Team, Projects, Services, SEO, Settings, and Role Templates', async () => {
    // Re-login Super Admin with rotated password & MFA disabled for clean test setup
    const sa = new InProcessCookieClient(db);
    await db.run('UPDATE users SET mfa_enabled = 0, password_hash = NULL WHERE id = $1', [
      superAdminUser.id,
    ]);
    // Recover via password_tokens directly as CLI recovery does
    const { generateRandomToken, hashToken } = await import('../server/security/crypto.js');
    const recoveryToken = generateRandomToken(32);
    await db.run(
      `INSERT INTO password_tokens (id, user_id, token_hash, purpose, expires_at, created_by, created_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7)`,
      [
        'rec-token-1',
        superAdminUser.id,
        hashToken(recoveryToken),
        'reset',
        new Date(Date.now() + 600000).toISOString(),
        'cli_recovery',
        new Date().toISOString(),
      ],
    );
    const recoveredPw = 'SuperAdmin#Recovered2026!';
    const completeRecovery = await sa.request('/api/auth/complete-password-setup', {
      method: 'POST',
      body: { token: recoveryToken, newPassword: recoveredPw },
    });
    assert.equal(completeRecovery.status, 200);
    const saLogin = await sa.request('/api/auth/login', {
      method: 'POST',
      body: { email: superAdminEmail, password: recoveredPw },
    });
    assert.equal(saLogin.status, 200);

    // Create Designer with team.view + team.edit (NO team.manage_photos, NO team.change_order)
    const designerEmail = 'designer.test@brandbuddies.local';
    const designerPw = 'Designer#Pass2026!Secure';
    const dRes = await sa.request('/api/admin/users', {
      method: 'POST',
      body: {
        name: 'Studio Designer',
        email: designerEmail,
        role: 'DESIGNER',
        permissions: ['team.view', 'team.edit', 'seo.view', 'seo.edit_metadata'],
      },
    });
    assert.equal(dRes.status, 201);
    const dClient = new InProcessCookieClient(db);
    const dToken = new URL(dRes.data.setupUrl).searchParams.get('token');
    await dClient.request('/api/auth/complete-password-setup', {
      method: 'POST',
      body: { token: dToken, newPassword: designerPw },
    });
    await dClient.request('/api/auth/login', {
      method: 'POST',
      body: { email: designerEmail, password: designerPw },
    });

    const teamList = await dClient.request('/api/admin/team');
    assert.equal(teamList.status, 200);
    const firstMember = teamList.data.team[0];

    // Allowed: edit bio
    const editBio = await dClient.request(`/api/admin/team/${firstMember.id}`, {
      method: 'PATCH',
      body: { bio: 'Updated bio' },
    });
    assert.equal(editBio.status, 200);

    // Denied: update photo without team.manage_photos
    const editPhoto = await dClient.request(`/api/admin/team/${firstMember.id}`, {
      method: 'PATCH',
      body: { photo: '/images/test.webp' },
    });
    assert.equal(editPhoto.status, 403);

    // Denied: reorder without team.change_order
    const reorderDenied = await dClient.request('/api/admin/team/reorder', {
      method: 'POST',
      body: { orderedIds: teamList.data.team.map((m) => m.id).reverse() },
    });
    assert.equal(reorderDenied.status, 403);

    // SEO: allowed edit_metadata, denied manage_robots
    const seoMetaOk = await dClient.request('/api/admin/seo', {
      method: 'PATCH',
      body: { defaultTitle: 'Brand Buddies Updated' },
    });
    assert.equal(seoMetaOk.status, 200);

    const seoRobotsDenied = await dClient.request('/api/admin/seo', {
      method: 'PATCH',
      body: { robotsTxt: 'User-agent: *\nDisallow: /' },
    });
    assert.equal(seoRobotsDenied.status, 403);

    // Employee cannot edit global role templates
    const roleEditDenied = await dClient.request('/api/admin/roles/DESIGNER', {
      method: 'PUT',
      body: { permissions: ['users.manage_permissions'] },
    });
    assert.equal(roleEditDenied.status, 403);

    // Super Admin can edit role template
    const roleEditOk = await sa.request('/api/admin/roles/DESIGNER', {
      method: 'PUT',
      body: {
        label: 'Designer',
        description: 'Updated template',
        permissions: ['projects.view', 'media.view', 'media.upload'],
      },
    });
    assert.equal(roleEditOk.status, 200);
  });

  test('8. Brute-force login lockout after 5 failed attempts', async () => {
    const victimEmail = 'designer.test@brandbuddies.local';
    const client = new InProcessCookieClient(db);
    for (let i = 0; i < 5; i++) {
      const r = await client.request('/api/auth/login', {
        method: 'POST',
        body: { email: victimEmail, password: 'WrongPassword!1234' },
      });
      assert.equal(r.status, 401);
    }
    const locked = await client.request('/api/auth/login', {
      method: 'POST',
      body: { email: victimEmail, password: 'Designer#Pass2026!Secure' },
    });
    assert.equal(locked.status, 429);
    assert.equal(locked.data.code, 'ACCOUNT_LOCKED');
  });
});
