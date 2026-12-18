import { siteOrigin } from '../shared/siteOrigin.js';
import { searchFile } from '../server/routes/searchFiles.js';
import assert from 'node:assert/strict';
import test from 'node:test';
import { createDatabase } from '../server/db/index.js';
import { seedInitialData } from '../server/db/seed.js';
import { handlePublicContentRoute } from '../server/routes/cms.js';

test('public content reflects edits, hides drafts and preserves empty collections on restart', async (t) => {
  const db = await createDatabase({ databaseUrl: '', sqlitePath: ':memory:' });
  t.after(() => db.close());
  await db.run("UPDATE cms_settings SET headline = 'New headline'");
  await db.run("UPDATE cms_services SET status = 'draft'");
  await db.run('UPDATE cms_team SET is_placeholder = 1');
  await db.run('DELETE FROM cms_projects');
  await db.run("UPDATE cms_seo SET robots_txt = 'User-agent: *'");
  await seedInitialData(db);
  assert.equal((await searchFile(db, '/robots.txt')).text, 'User-agent: *');
  const sitemap = await searchFile(db, '/sitemap.xml');
  assert.match(sitemap.text, /insights\//);
  assert.doesNotMatch(sitemap.text, /services\/|work\//);
  const { body } = await handlePublicContentRoute(db);
  assert.equal(body.settings.headline, 'New headline');
  assert.equal(body.settings.integrations, undefined);
  assert.deepEqual(body.services, []);
  assert.deepEqual(body.team, []);
  assert.deepEqual(body.projects, []);
});

test('existing sites get Richa once and use the new sitemap domain', async t => {
  const db = await createDatabase({databaseUrl: '', sqlitePath: ':memory:'});
  t.after(() => db.close());
  await db.run("DELETE FROM cms_projects WHERE slug = 'richa-makeovers'");
  await db.run("DELETE FROM content_updates");
  await db.run("UPDATE cms_seo SET robots_txt = 'Sitemap: https://brand-buddies-six.vercel.app/sitemap.xml'");
  await seedInitialData(db);
  const origin = siteOrigin(process.env.VITE_SITE_URL);
  assert.equal((await searchFile(db, '/robots.txt')).text, 'Sitemap: ' + origin + '/sitemap.xml');
  const xml = (await searchFile(db, '/sitemap.xml')).text;
  for (const path of ['/privacy','/terms','/work/richa-makeovers']) assert.ok(xml.includes(origin + path));
  const project = (await handlePublicContentRoute(db)).body.projects.find(p => p.slug === 'richa-makeovers');
  assert.equal(project.category, 'Beauty & Salon Websites');
  assert.equal(project.mockup.liveUrl, 'https://www.richamakeovers.com/');
  await db.run("UPDATE cms_projects SET status = 'draft' WHERE slug = 'richa-makeovers'");
  await seedInitialData(db);
  assert.ok(!(await searchFile(db, '/sitemap.xml')).text.includes('richa-makeovers'));
});
