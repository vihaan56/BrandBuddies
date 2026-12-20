import { StrictMode } from 'react';
import { prerender } from 'react-dom/static';
import { StaticRouter } from 'react-router-dom';
import App from './App';

const json = value => JSON.stringify(value).replaceAll('<', '\\u003c');
const escape = value => String(value ?? '').replaceAll('&', '&amp;').replaceAll('"', '&quot;')
  .replaceAll('<', '&lt;').replaceAll('>', '&gt;');

export async function render(path, data) {
  const metadata = {};
  const { prelude } = await prerender(
    <StrictMode><App Router={StaticRouter} location={path} initial={data} metadata={metadata} /></StrictMode>
  );
  const body = await new Response(prelude).text();
  const { fullTitle, description, canonical, type, brand, image, imageAlt, noIndex, verification, structuredData } = metadata;
  if (!fullTitle || !canonical) throw new Error('Missing page metadata');
  const tags = {
    description, robots: noIndex ? 'noindex, nofollow' : 'index, follow',
    'og:title': fullTitle, 'og:type': type, 'og:description': description,
    'og:site_name': brand, 'og:locale': 'en_IN', 'og:image': image, 'og:image:alt': imageAlt,
    'twitter:card': 'summary_large_image', 'twitter:title': fullTitle,
    'twitter:description': description, 'twitter:image': image, 'twitter:image:alt': imageAlt,
  };
  if (verification) tags['google-site-verification'] = verification;
  if (!noIndex) tags['og:url'] = canonical;
  const head = [
    '<title>' + escape(fullTitle) + '</title>',
    ...Object.entries(tags).map(([key, value]) =>
      `<meta ${key.startsWith('og:') ? 'property' : 'name'}="${key}" content="${escape(value)}">`),
    noIndex ? '' : `<link rel="canonical" href="${escape(canonical)}">`,
    structuredData ? `<script id="bb-jsonld" type="application/ld+json">${json(structuredData)}</script>` : '',
  ].join('\n');
  const html = __PAGE_TEMPLATE__
    .replace(/<meta\s+(?:name|property)="(?:description|robots|og:[^"]+|twitter:[^"]+)"[^>]*>/g, '')
    .replace(/<title>.*?<\/title>/, () => head)
    .replace('<!-- PUBLIC_SNAPSHOT -->', () => `<script id="bb-public-data" type="application/json">${json(data)}</script>`)
    .replace('<div id="root"></div>', () => `<div id="root">${body}</div>`);
  return { html, status: noIndex ? 404 : 200 };
}
