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
