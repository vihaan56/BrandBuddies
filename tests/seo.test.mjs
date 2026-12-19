import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { siteOrigin } from '../shared/siteOrigin.js';
import { searchFile } from '../server/routes/searchFiles.js';
import { enquiryLink, readEnquiry } from '../src/utils/enquiry.js';

const origin = 'https://brandbuddies.co.in';
test('production sitemap, robots and contact response agree even with legacy settings', async t => {
  const old = process.env.VITE_SITE_URL;
  t.after(() => {
    if (old === undefined) delete process.env.VITE_SITE_URL;
    else process.env.VITE_SITE_URL = old;
  });
  assert.equal(siteOrigin(), origin);
  assert.equal(siteOrigin('https://preview.example/'), 'https://preview.example');
  process.env.VITE_SITE_URL = 'https://www.brandbuddies.co.in/';
  const db = {
    get: async () => ({ robots_txt: 'Sitemap: https://www.brandbuddies.co.in/sitemap.xml' }),
    all: async () => [],
  };
  assert.equal((await searchFile(db, '/robots.txt')).text, 'Sitemap: ' + origin + '/sitemap.xml');
  const xml = (await searchFile(db, '/sitemap.xml')).text;
  assert.deepEqual(xml.match(/<loc>[^<]*\/contact[^<]*<\/loc>/g), ['<loc>' + origin + '/contact</loc>']);
  const config = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url)));
  const contact = config.headers.find(rule => rule.source === '/contact');
  assert.equal(contact.headers.find(h => h.key === 'Link').value, '<' + origin + '/contact>; rel="canonical"');
});

test('contact links prefill the form without making new query URLs', () => {
  const service = 'Design & SEO + Growth';
  for (const focusForm of [true, false]) {
    const url = new URL(enquiryLink(service, focusForm), origin);
    assert.equal(url.pathname + url.search, '/contact');
    assert.deepEqual(readEnquiry(url), { initialService: service, focusForm });
  }
  assert.deepEqual(readEnquiry(new URL('/contact?service=Business%20Growth#enquiry', origin)),
    { initialService: 'Business Growth', focusForm: true });
});
