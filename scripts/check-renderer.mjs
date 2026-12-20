import assert from 'node:assert/strict';
import { createDatabase } from '../server/db/index.js';
import { handlePublicContentRoute } from '../server/routes/cms.js';
import { searchFile } from '../server/routes/searchFiles.js';
import { render } from '../server/generated/render.js';

const db = await createDatabase({ databaseUrl: '', sqlitePath: ':memory:' });
try {
  const { body } = await handlePublicContentRoute(db);
  const sitemap = await searchFile(db, '/sitemap.xml');
  const urls = Array.from(sitemap.text.matchAll(/<loc>(.*?)<\/loc>/g), m => m[1]);
  for (const url of urls) {
    const { html, status } = await render(new URL(url).pathname, body);
    assert.equal(status, 200, url);
    assert.equal(html.match(/<link rel="canonical"/g)?.length, 1);
    assert.ok(html.includes(`<link rel="canonical" href="${url}">`), url);
    assert.match(html, /<h1[ >]/);
    assert.match(html, /id="bb-public-data"/);
    assert.doesNotMatch(html, /name="robots" content="noindex/);
  }
  const post = body.blogs[0];
  await db.run("UPDATE cms_blogs SET status='draft', title='Private test article' WHERE slug=$1", [post.slug]);
  const published = (await handlePublicContentRoute(db)).body;
  const missing = await render('/insights/' + post.slug, published);
  assert.equal(missing.status, 404);
  assert.match(missing.html, /noindex, nofollow/);
  assert.doesNotMatch(missing.html, /Private test article|rel="canonical"/);
  published.blogs[0].title = '</script><script>unsafe()</script>';
  const result = await render('/insights/' + published.blogs[0].slug, published);
  assert.doesNotMatch(result.html, /<script>unsafe/);
  console.log('Verified', urls.length, 'rendered routes, draft exclusion and HTML escaping');
} finally {
  await db.close();
}
