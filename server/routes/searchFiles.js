export async function searchFile(db, path) {
  const seo = await db?.get("SELECT robots_txt, sitemap_config_json FROM cms_seo WHERE id = 'global'");
  const origin = (process.env.VITE_SITE_URL || 'https://brand-buddies-six.vercel.app').replace(
    /\/$/,
    ''
  );
  if (path === '/robots.txt') {
    return {
      type: 'text/plain',
      text: (seo?.robots_txt ?? 'User-agent: *\nAllow: /\n\nSitemap: https://brand-buddies-six.vercel.app/sitemap.xml\n').replaceAll(
        'https://brand-buddies-six.vercel.app/sitemap.xml',
        origin + '/sitemap.xml'
      ),
    };
  }
  const config = JSON.parse(seo?.sitemap_config_json || '{}');
  const paths = ['/', '/about', '/services', '/work', '/insights', '/contact'];
  const collections = [
    ['services', 'cms_services', config.includeServices],
    ['work', 'cms_projects', config.includeProjects],
    ['insights', 'cms_blogs', config.includeInsights],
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
