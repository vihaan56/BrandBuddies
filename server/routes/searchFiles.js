import { siteOrigin } from '../../shared/siteOrigin.js';

export async function searchFile(db, path) {
  const seo = await db?.get("SELECT robots_txt, sitemap_config_json FROM cms_seo WHERE id = 'global'");
  const origin = siteOrigin(process.env.VITE_SITE_URL);
  if (path === '/robots.txt') {
    return {
      type: 'text/plain',
      text: (seo?.robots_txt ?? 'User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: https://www.brandbuddies.co.in/sitemap.xml\n').replaceAll(
        /https:\/\/(?:brand-buddies-six\.vercel\.app|(?:www\.)?brandbuddies\.co\.in)\/sitemap\.xml/gi,
        origin + '/sitemap.xml'
      ),
    };
  }
  const config = JSON.parse(seo?.sitemap_config_json || '{}');
  const paths = ['/', '/about', '/services', '/work', '/insights', '/contact', '/privacy', '/terms'];
  const collections = [
    ['services', 'cms_services', config.includeServices],
    ['work', 'cms_projects', config.includeProjects],
    ['insights', 'cms_blogs', config.includeInsights ?? config.includeBlogs],
  ];
  for (const [prefix, table, enabled] of collections) {
    if (!db || enabled === false) continue;
    const rows = await db.all(`SELECT slug FROM ${table} WHERE status = 'published' ORDER BY slug`);
    for (const { slug } of rows) paths.push('/' + prefix + '/' + encodeURIComponent(slug));
  }
  const urls = paths.map((route) => `  <url><loc>${origin}${route}</loc></url>`).join('\n');
  return {
    type: 'application/xml',
    text: `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>\n`,
  };
}
