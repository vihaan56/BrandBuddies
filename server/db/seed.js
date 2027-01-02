import crypto from 'node:crypto';
import { DEFAULT_ROLE_TEMPLATES } from '../../shared/rbac.js';
import { INSIGHTS } from '../../src/data/insights.js';
import { PROJECTS } from '../../src/data/projects.js';
import { TEAM_MEMBERS } from '../../src/data/team.js';
import { SERVICES } from '../../src/data/services.js';

export async function seedInitialData(db) {
  const now = new Date().toISOString();

  // 1. Seed default role templates idempotently
  for (const tpl of DEFAULT_ROLE_TEMPLATES) {
    const existing = await db.get(
      'SELECT role_key FROM role_templates WHERE role_key = $1',
      [tpl.key],
    );
    if (!existing) {
      await db.run(
        `INSERT INTO role_templates (role_key, label, description, permissions_json, updated_by, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (role_key) DO NOTHING`,
        [tpl.key, tpl.label, tpl.description, JSON.stringify(tpl.permissions), 'system', now],
      );
    }
  }

  // Settings are created last on first setup. Preserve collections emptied by editors.
  const settingsRow = await db.get('SELECT id FROM cms_settings WHERE id = $1', ['global']);

  // Add approved guides once, preserving later CMS edits and removals.
  const blogCountRow = await db.get('SELECT COUNT(*) AS count FROM cms_blogs');
  const freshBlogs = !settingsRow && Number(blogCountRow?.count || 0) === 0;
  await db.transaction(async (tx) => {
    const approved = ['compare-website-development-quotes-india', 'one-page-vs-multi-page-website', 'how-to-write-a-local-service-page', 'whatsapp-enquiry-message-templates', 'how-to-choose-portfolio-photos-for-your-homepage', 'separate-service-pages-for-each-city', 'how-to-track-leads-from-blog-posts', 'website-design-brief-template', 'how-to-choose-a-memorable-brand-name', 'google-search-console-query-analysis', 'online-booking-vs-phone-booking-for-salons', 'how-to-turn-customer-feedback-into-a-case-study', 'out-of-stock-product-pages-seo', 'logo-refresh-vs-rebrand', 'website-reopening-checklist', 'marketplace-vs-own-website'];
    for (const item of INSIGHTS) {
      if (approved.includes(item.slug)) {
        const applied = await tx.run(
          'INSERT INTO content_updates (name) VALUES ($1) ON CONFLICT (name) DO NOTHING',
          [item.slug],
        );
        if (!applied.changes) continue;
      } else if (!freshBlogs) continue;
      await tx.run(
        `INSERT INTO cms_blogs (
          id, slug, title, category, read_time, published_label, excerpt, body_json,
          seo_title, seo_description, related_service_slug, related_project_slugs_json,
          status, published_at, updated_by, created_at, updated_at
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17) ON CONFLICT (slug) DO NOTHING`,
        [
          crypto.randomUUID(),
          item.slug,
          item.title,
          item.category,
          item.readTime,
          item.publishedLabel,
          item.excerpt,
          JSON.stringify(item.body || []),
          item.seoTitle || '',
          item.seoDescription || '',
          item.relatedServiceSlug || '',
          JSON.stringify(item.relatedProjectSlugs || []),
          'published',
          now,
          'system',
          now,
          now,
        ],
      );
    }
  });

  await db.transaction(async (tx) => {
    const applied = await tx.run(
      'INSERT INTO content_updates (name) VALUES ($1) ON CONFLICT (name) DO NOTHING',
      ['studio-essay-05-label'],
    );
    if (applied.changes) {
      await tx.run(
        'UPDATE cms_blogs SET published_label = $1, updated_at = $2 WHERE slug = $3 AND published_label = $4',
        ['Studio Essay 05', now, 'compare-website-development-quotes-india', 'Buyer’s Guide'],
      );
    }
  });

  // Only revise the published versions reviewed by the editor.
  await db.transaction(async (tx) => {
    const applied = await tx.run(
      'INSERT INTO content_updates (name) VALUES ($1) ON CONFLICT (name) DO NOTHING',
      ['studio-essays-01-05-internal-links'],
    );
    if (!applied.changes) return;
    const reviewed = {
      "compare-website-development-quotes-india": "2026-12-18T17:34:47.788Z",
      "why-minimalist-web-architecture-converts": "2026-12-14T22:23:36.949Z",
      "technical-seo-foundations-before-scaling-ads": "2026-12-14T22:23:36.949Z",
      "cohesive-visual-identity-for-growing-brands": "2026-12-14T22:23:36.949Z",
      "aligning-campaigns-with-landing-page-strategy": "2026-12-14T22:23:36.949Z"
    };
    for (const item of INSIGHTS) {
      if (!reviewed[item.slug]) continue;
      await tx.run(
        `UPDATE cms_blogs SET title = $1, seo_title = $2, seo_description = $3, excerpt = $4,
          body_json = $5, read_time = $6, updated_at = $7
          WHERE slug = $8 AND updated_at = $9 AND status = 'published'`,
        [item.title, item.seoTitle, item.seoDescription, item.excerpt, JSON.stringify(item.body),
          item.readTime, now, item.slug, reviewed[item.slug]],
      );
    }
  });

  // 3. Seed initial projects from PROJECTS if empty
  const projectCountRow = await db.get('SELECT COUNT(*) AS count FROM cms_projects');
  await db.transaction(async (tx) => {
    const applied = await tx.run(
      'INSERT INTO content_updates (name) VALUES ($1) ON CONFLICT (name) DO NOTHING',
      ['richa-makeovers-v1'],
    );
    const additions = await tx.run(
      'INSERT INTO content_updates (name) VALUES ($1) ON CONFLICT (name) DO NOTHING',
      ['cafe-and-portfolio-v1'],
    );
    if (!applied.changes && !additions.changes) return;
    if (applied.changes) {
      await tx.run(
        'UPDATE cms_seo SET robots_txt = replace(robots_txt, $1, $2) WHERE id = $3',
        ['https://brand-buddies-six.vercel.app/sitemap.xml', 'https://brandbuddies.co.in/sitemap.xml', 'global'],
      );
    }
    const fresh = applied.changes && !settingsRow && Number(projectCountRow?.count || 0) === 0;
    for (const p of PROJECTS) {
      const includeRicha = applied.changes && p.slug === 'richa-makeovers';
      const includeNew = additions.changes && ['banarasi-kulhad-cafe', 'portfolio-web'].includes(p.slug);
      if (!fresh && !includeRicha && !includeNew) continue;
      await tx.run(
        `INSERT INTO cms_projects (
          id, slug, title, category, status_label, year, location, image_base, image_alt,
          summary, service_slugs_json, objectives_json, services_delivered_json,
          technologies_json, mockup_json, seo_title, seo_description,
          status, published_at, updated_by, created_at, updated_at
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22) ON CONFLICT (slug) DO NOTHING`,
        [
          crypto.randomUUID(),
          p.slug,
          p.title,
          p.category,
          p.statusLabel || 'Concept Showcase',
          p.year || '',
          p.location || '',
          p.imageBase || '',
          p.imageAlt || '',
          p.summary || '',
          JSON.stringify(p.serviceSlugs || []),
          JSON.stringify(p.objectives || []),
          JSON.stringify(p.servicesDelivered || []),
          JSON.stringify(p.technologies || []),
          JSON.stringify(p.mockup || {}),
          p.seoTitle || '',
          p.seoDescription || '',
          'published',
          now,
          'system',
          now,
          now,
        ],
      );
    }
  });

  // 4. Seed initial team members if empty
  const teamCountRow = await db.get('SELECT COUNT(*) AS count FROM cms_team');
  if (!settingsRow && Number(teamCountRow?.count || 0) === 0) {
    for (let i = 0; i < TEAM_MEMBERS.length; i++) {
      const m = TEAM_MEMBERS[i];
      await db.run(
        `INSERT INTO cms_team (
          id, member_index, is_placeholder, name, role, service_slug, service_label,
          photo, photo_alt, bio, sort_order, updated_by, created_at, updated_at
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)`,
        [
          crypto.randomUUID(),
          m.index,
          m.isPlaceholder ? 1 : 0,
          m.name,
          m.role,
          m.serviceSlug || '',
          m.serviceLabel || '',
          m.photo || null,
          m.photoAlt || '',
          m.bio || '',
          i + 1,
          'system',
          now,
          now,
        ],
      );
    }
  }

  // 5. Seed initial services if empty
  const serviceCountRow = await db.get('SELECT COUNT(*) AS count FROM cms_services');
  if (!settingsRow && Number(serviceCountRow?.count || 0) === 0) {
    for (const s of SERVICES) {
      await db.run(
        `INSERT INTO cms_services (
          id, number, slug, title, short_title, summary, intro, deliverables_json,
          process_json, business_value, technologies_json, related_projects_json,
          related_insights_json, seo_title, seo_description, status, updated_by, created_at, updated_at
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19)`,
        [
          crypto.randomUUID(),
          s.number,
          s.slug,
          s.title,
          s.shortTitle,
          s.summary,
          s.intro,
          JSON.stringify(s.deliverables || []),
          JSON.stringify(s.process || []),
          s.businessValue || '',
          JSON.stringify(s.technologies || []),
          JSON.stringify(s.relatedProjects || []),
          JSON.stringify(s.relatedInsights || []),
          s.seoTitle || '',
          s.seoDescription || '',
          'published',
          'system',
          now,
          now,
        ],
      );
    }
  }

  // 6. Seed initial media assets if empty
  const mediaCountRow = await db.get('SELECT COUNT(*) AS count FROM cms_media');
  if (!settingsRow && Number(mediaCountRow?.count || 0) === 0) {
    const assets = [
      {
        title: 'Studio Hero Architecture',
        url: '/images/hero-studio-1400.webp',
        altText: 'Monochrome architectural view of the Brand Buddies digital studio',
        category: 'Hero & Brand',
        mimeType: 'image/webp',
      },
      {
        title: 'About Studio Editorial',
        url: '/images/about-editorial-1400.webp',
        altText: 'Editorial monochrome workspace photography',
        category: 'Editorial',
        mimeType: 'image/webp',
      },
      {
        title: 'Kora Dining Case Study',
        url: '/images/portfolio-restaurant-1400.webp',
        altText: 'Monochrome editorial photograph of an intimate contemporary dining room',
        category: 'Portfolio',
        mimeType: 'image/webp',
      },
      {
        title: 'Maison Velour Case Study',
        url: '/images/portfolio-salon-1400.webp',
        altText: 'Monochrome architectural photograph of a serene luxury hair and beauty salon',
        category: 'Portfolio',
        mimeType: 'image/webp',
      },
      {
        title: 'Aranya Estates Case Study',
        url: '/images/portfolio-realestate-1400.webp',
        altText: 'Black and white architectural photograph of a modern cantilevered concrete villa',
        category: 'Portfolio',
        mimeType: 'image/webp',
      },
      {
        title: 'Verve Advisory Case Study',
        url: '/images/portfolio-business-1400.webp',
        altText: 'High-contrast monochrome architectural photograph of a modern corporate atrium',
        category: 'Portfolio',
        mimeType: 'image/webp',
      },
    ];
    for (const a of assets) {
      await db.run(
        `INSERT INTO cms_media (id, title, url, alt_text, category, mime_type, bytes, uploaded_by, created_at, updated_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
        [crypto.randomUUID(), a.title, a.url, a.altText, a.category, a.mimeType, 0, 'system', now, now],
      );
    }
  }

  // 7. Seed SEO config if empty
  const seoRow = await db.get('SELECT id FROM cms_seo WHERE id = $1', ['global']);
  if (!seoRow) {
    await db.run(
      `INSERT INTO cms_seo (
        id, default_title, default_description, title_template, og_image,
        redirects_json, sitemap_config_json, robots_txt, updated_by, updated_at
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
      [
        'global',
        'Brand Buddies | Web Development & Digital Marketing',
        'Brand Buddies is a digital marketing agency and website development company in India helping startups and small businesses grow with custom web design and SEO.',
        '%s | Brand Buddies',
        '/images/hero-studio-1400.jpg',
        JSON.stringify([]),
        JSON.stringify({ includeInsights: true, includeProjects: true, includeServices: true, changeFreq: 'weekly' }),
        'User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: https://brandbuddies.co.in/sitemap.xml\n',
        'system',
        now,
      ],
    );
  }

  // 8. Seed Website Settings if empty
  if (!settingsRow) {
    await db.run(
      `INSERT INTO cms_settings (
        id, brand_name, tagline, headline, location, email, phone_display,
        whatsapp_number, instagram_url, linkedin_url, ga_measurement_id, gsc_verification,
        integrations_json, updated_by, updated_at
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)`,
      [
        'global',
        'Brand Buddies',
        'Build. Grow. Get Noticed.',
        'We Build Websites & Marketing Campaigns That Grow Your Business.',
        'India',
        'hello.brandbuddies@gmail.com',
        process.env.VITE_PHONE_DISPLAY || '',
        process.env.VITE_WHATSAPP_NUMBER || '',
        process.env.VITE_INSTAGRAM_URL || '',
        process.env.VITE_LINKEDIN_URL || '',
        process.env.VITE_GA_MEASUREMENT_ID || '',
        process.env.VITE_GSC_VERIFICATION || '',
        JSON.stringify({ contactWebhookConfigured: Boolean(process.env.CONTACT_WEBHOOK_URL), resendConfigured: Boolean(process.env.RESEND_API_KEY) }),
        'system',
        now,
      ],
    );
  }

  // Public GA4 stream identifier. A later dashboard change, including clearing it, wins.
  if (process.env.VERCEL_ENV === 'production' && db.dialect === 'postgres') {
    await db.transaction(async tx => {
      const once = await tx.run(
        'INSERT INTO content_updates (name) VALUES ($1) ON CONFLICT (name) DO NOTHING',
        ['brand-buddies-ga4-v1'],
      );
      if (once.changes) await tx.run(
        "UPDATE cms_settings SET ga_measurement_id = $1 WHERE id = 'global' AND ga_measurement_id = ''",
        ['G-5Q0ZW87V3X'],
      );
    });
  }
}
