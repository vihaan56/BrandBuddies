import { publicStudio } from './studio.js';
import crypto from 'node:crypto';
import { userHasPermission } from '../../shared/rbac.js';
import {
  authenticateRequest,
  requireAnyPermission,
  requirePermission,
} from '../middleware/auth.js';
import { HttpError, getClientMeta, parseJsonBody } from '../middleware/http.js';
import { recordAudit } from '../services/audit.js';
import { parseJsonSafe } from '../services/users.js';

function slugify(input) {
  return String(input || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

function formatBlog(row) {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    category: row.category,
    readTime: row.read_time,
    publishedLabel: row.published_label,
    excerpt: row.excerpt,
    body: parseJsonSafe(row.body_json, []),
    seoTitle: row.seo_title,
    seoDescription: row.seo_description,
    relatedServiceSlug: row.related_service_slug,
    relatedProjectSlugs: parseJsonSafe(row.related_project_slugs_json, []),
    status: row.status,
    publishedAt: row.published_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function formatProject(row) {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    category: row.category,
    statusLabel: row.status_label,
    year: row.year,
    location: row.location,
    imageBase: row.image_base,
    imageAlt: row.image_alt,
    summary: row.summary,
    serviceSlugs: parseJsonSafe(row.service_slugs_json, []),
    objectives: parseJsonSafe(row.objectives_json, []),
    servicesDelivered: parseJsonSafe(row.services_delivered_json, []),
    technologies: parseJsonSafe(row.technologies_json, []),
    mockup: parseJsonSafe(row.mockup_json, {}),
    seoTitle: row.seo_title,
    seoDescription: row.seo_description,
    status: row.status,
    publishedAt: row.published_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function formatTeamMember(row) {
  return {
    id: row.id,
    index: row.member_index,
    isPlaceholder: Boolean(Number(row.is_placeholder)),
    name: row.name,
    role: row.role,
    serviceSlug: row.service_slug,
    serviceLabel: row.service_label,
    photo: row.photo,
    photoAlt: row.photo_alt,
    bio: row.bio,
    sortOrder: Number(row.sort_order || 0),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function formatService(row) {
  return {
    id: row.id,
    number: row.number,
    slug: row.slug,
    title: row.title,
    shortTitle: row.short_title,
    summary: row.summary,
    intro: row.intro,
    deliverables: parseJsonSafe(row.deliverables_json, []),
    process: parseJsonSafe(row.process_json, []),
    businessValue: row.business_value,
    technologies: parseJsonSafe(row.technologies_json, []),
    relatedProjects: parseJsonSafe(row.related_projects_json, []),
    relatedInsights: parseJsonSafe(row.related_insights_json, []),
    seoTitle: row.seo_title,
    seoDescription: row.seo_description,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function formatMedia(row) {
  return {
    id: row.id,
    title: row.title,
    url: row.url,
    altText: row.alt_text,
    category: row.category,
    mimeType: row.mime_type,
    bytes: Number(row.bytes || 0),
    uploadedBy: row.uploaded_by,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function formatSeo(row) {
  return {
    defaultTitle: row.default_title,
    defaultDescription: row.default_description,
    titleTemplate: row.title_template,
    ogImage: row.og_image,
    redirects: parseJsonSafe(row.redirects_json, []),
    sitemapConfig: parseJsonSafe(row.sitemap_config_json, {}),
    robotsTxt: row.robots_txt,
    updatedAt: row.updated_at,
  };
}

function formatSettings(row, includeIntegrations = false) {
  const base = {
    brandName: row.brand_name,
    tagline: row.tagline,
    headline: row.headline === 'WEB DEVELOPMENT, SEO & DIGITAL BRAND GROWTH.' ? 'We Build Websites & Marketing Campaigns That Grow Your Business.' : row.headline,
    location: row.location,
    email: row.email,
    phoneDisplay: row.phone_display,
    whatsappNumber: row.whatsapp_number,
    instagramUrl: row.instagram_url,
    linkedinUrl: row.linkedin_url,
    gaMeasurementId: row.ga_measurement_id,
    gscVerification: row.gsc_verification,
    updatedAt: row.updated_at,
  };
  if (includeIntegrations) {
    base.integrations = parseJsonSafe(row.integrations_json, {});
  }
  return base;
}

export async function handlePublicContentRoute(db) {
  const [blogs, projects, team, services, seo, settings] = await Promise.all([
    db.all(
      `SELECT * FROM cms_blogs WHERE status = 'published' ORDER BY COALESCE(published_at, created_at) DESC, created_at DESC`,
    ),
    db.all(
      `SELECT * FROM cms_projects WHERE status = 'published' ORDER BY COALESCE(published_at, created_at) DESC, created_at DESC`,
    ),
    db.all(`SELECT * FROM cms_team WHERE is_placeholder = 0 ORDER BY sort_order ASC, member_index ASC`),
    db.all(`SELECT * FROM cms_services WHERE status = 'published' ORDER BY number ASC, created_at ASC`),
    db.get(`SELECT * FROM cms_seo WHERE id = 'global'`),
    db.get(`SELECT * FROM cms_settings WHERE id = 'global'`),
  ]);

  const studio = await publicStudio(db);
  const realProjects = new Set(projects.filter(p=>!/concept/i.test(p.status_label)).map(p=>p.slug));
  studio.results = studio.results.filter(r=>realProjects.has(r.projectSlug));
  return {
    status: 200,
    body: {
      studio,
      syncedAt: new Date().toISOString(),
      blogs: blogs.map(formatBlog),
      projects: projects.map(formatProject),
      team: team.map(formatTeamMember),
      services: services.map(formatService),
      seo: seo ? formatSeo(seo) : null,
      settings: settings ? formatSettings(settings, false) : null,
    },
  };
}

export async function handleCmsRoutes(req, res, db, path) {
  const method = (req.method || 'GET').toUpperCase();
  const { ipAddress, userAgent } = getClientMeta(req);

  // ========================
  // DASHBOARD SUMMARY
  // ========================
  if (path === '/summary' && method === 'GET') {
    const ctx = await authenticateRequest(req, db);
    const [blogs, projects, team, services, media, users, enquiries] = await Promise.all([
      userHasPermission(ctx.user, 'blog.view')
        ? db.get(`SELECT COUNT(*) AS count FROM cms_blogs`)
        : null,
      userHasPermission(ctx.user, 'projects.view')
        ? db.get(`SELECT COUNT(*) AS count FROM cms_projects`)
        : null,
      userHasPermission(ctx.user, 'team.view')
        ? db.get(`SELECT COUNT(*) AS count FROM cms_team`)
        : null,
      userHasPermission(ctx.user, 'services.view')
        ? db.get(`SELECT COUNT(*) AS count FROM cms_services`)
        : null,
      userHasPermission(ctx.user, 'media.view')
        ? db.get(`SELECT COUNT(*) AS count FROM cms_media`)
        : null,
      userHasPermission(ctx.user, 'users.view')
        ? db.get(`SELECT COUNT(*) AS count FROM users`)
        : null,
      userHasPermission(ctx.user,'studio.crm')
        ? db.get("SELECT COUNT(*) AS count FROM studio_records WHERE kind='enquiries'")
        : null,
    ]);

    return {
      status: 200,
      body: {
        storage: {
          dialect: db.dialect || 'unknown',
          persistent: Boolean(db.persistent),
        },
        counts: {
          enquiries: enquiries ? Number(enquiries.count) : null,
          blogs: blogs ? Number(blogs.count) : null,
          projects: projects ? Number(projects.count) : null,
          team: team ? Number(team.count) : null,
          services: services ? Number(services.count) : null,
          media: media ? Number(media.count) : null,
          users: users ? Number(users.count) : null,
        },
      },
    };
  }

  // ========================
  // A. BLOG MANAGEMENT
  // ========================
  if (path === '/blogs' && method === 'GET') {
    const ctx = await authenticateRequest(req, db);
    await requirePermission(ctx, 'blog.view', db, req, 'blog');
    const rows = await db.all(`SELECT * FROM cms_blogs ORDER BY updated_at DESC`);
    return { status: 200, body: { blogs: rows.map(formatBlog) } };
  }

  if (path === '/blogs' && method === 'POST') {
    const ctx = await authenticateRequest(req, db);
    await requirePermission(ctx, 'blog.create', db, req, 'blog');
    const body = await parseJsonBody(req);

    const title = String(body?.title || '').trim();
    if (!title) throw new HttpError(422, 'INVALID_TITLE', 'Blog title is required.');
    const slug = slugify(body?.slug || title);
    if (!slug) throw new HttpError(422, 'INVALID_SLUG', 'Valid slug is required.');

    if ((body?.seoTitle || body?.seoDescription) && !userHasPermission(ctx.user, 'blog.manage_seo')) {
      await requirePermission(ctx, 'blog.manage_seo', db, req, 'blog');
    }

    const status = body?.status === 'published' ? 'published' : 'draft';
    if (status === 'published') {
      await requirePermission(ctx, 'blog.publish', db, req, 'blog');
    }

    const dup = await db.get(`SELECT id FROM cms_blogs WHERE slug = $1`, [slug]);
    if (dup) throw new HttpError(409, 'SLUG_EXISTS', 'A blog post with this slug already exists.');

    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const paragraphs = Array.isArray(body?.body)
      ? body.body
      : String(body?.body || '')
          .split(/\n{2,}/)
          .map((s) => s.trim())
          .filter(Boolean);

    await db.run(
      `INSERT INTO cms_blogs (
        id, slug, title, category, read_time, published_label, excerpt, body_json,
        seo_title, seo_description, related_service_slug, related_project_slugs_json,
        status, published_at, updated_by, created_at, updated_at
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17)`,
      [
        id,
        slug,
        title,
        String(body?.category || 'Insights').trim(),
        String(body?.readTime || '4 min read').trim(),
        String(body?.publishedLabel || 'Studio Essay').trim(),
        String(body?.excerpt || '').trim(),
        JSON.stringify(paragraphs),
        String(body?.seoTitle || '').trim(),
        String(body?.seoDescription || '').trim(),
        String(body?.relatedServiceSlug || '').trim(),
        JSON.stringify(Array.isArray(body?.relatedProjectSlugs) ? body.relatedProjectSlugs : []),
        status,
        status === 'published' ? now : null,
        ctx.user.id,
        now,
        now,
      ],
    );

    await recordAudit(db, {
      actorUserId: ctx.user.id,
      actorEmail: ctx.user.email,
      action: status === 'published' ? 'content.created_and_published' : 'content.created',
      module: 'blog',
      targetId: id,
      result: 'success',
      ipAddress,
      userAgent,
      metadata: { slug, title, status },
    });

    const row = await db.get(`SELECT * FROM cms_blogs WHERE id = $1`, [id]);
    return { status: 201, body: { ok: true, blog: formatBlog(row) } };
  }

  const blogMatch = path.match(/^\/blogs\/([^/]+)$/);
  if (blogMatch && method === 'PATCH') {
    const ctx = await authenticateRequest(req, db);
    await requirePermission(ctx, 'blog.edit', db, req, 'blog');
    const id = blogMatch[1];
    const existing = await db.get(`SELECT * FROM cms_blogs WHERE id = $1`, [id]);
    if (!existing) throw new HttpError(404, 'NOT_FOUND', 'Blog post not found.');

    const body = await parseJsonBody(req);
    const seoTouched =
      (body?.seoTitle !== undefined && body.seoTitle !== existing.seo_title) ||
      (body?.seoDescription !== undefined && body.seoDescription !== existing.seo_description);
    if (seoTouched) {
      await requirePermission(ctx, 'blog.manage_seo', db, req, 'blog');
    }

    let nextStatus = existing.status;
    let publishedAt = existing.published_at;
    if (body?.status && body.status !== existing.status) {
      if (body.status === 'published') {
        await requirePermission(ctx, 'blog.publish', db, req, 'blog');
        nextStatus = 'published';
        publishedAt = new Date().toISOString();
      } else if (body.status === 'draft') {
        await requirePermission(ctx, 'blog.unpublish', db, req, 'blog');
        nextStatus = 'draft';
      }
    }

    const paragraphs =
      body?.body !== undefined
        ? Array.isArray(body.body)
          ? body.body
          : String(body.body)
              .split(/\n{2,}/)
              .map((s) => s.trim())
              .filter(Boolean)
        : parseJsonSafe(existing.body_json, []);

    const now = new Date().toISOString();
    await db.run(
      `UPDATE cms_blogs
       SET title = $1, category = $2, read_time = $3, published_label = $4, excerpt = $5,
           body_json = $6, seo_title = $7, seo_description = $8, related_service_slug = $9,
           related_project_slugs_json = $10, status = $11, published_at = $12,
           updated_by = $13, updated_at = $14
       WHERE id = $15`,
      [
        body?.title !== undefined ? String(body.title).trim() : existing.title,
        body?.category !== undefined ? String(body.category).trim() : existing.category,
        body?.readTime !== undefined ? String(body.readTime).trim() : existing.read_time,
        body?.publishedLabel !== undefined
          ? String(body.publishedLabel).trim()
          : existing.published_label,
        body?.excerpt !== undefined ? String(body.excerpt).trim() : existing.excerpt,
        JSON.stringify(paragraphs),
        body?.seoTitle !== undefined ? String(body.seoTitle).trim() : existing.seo_title,
        body?.seoDescription !== undefined
          ? String(body.seoDescription).trim()
          : existing.seo_description,
        body?.relatedServiceSlug !== undefined
          ? String(body.relatedServiceSlug).trim()
          : existing.related_service_slug,
        body?.relatedProjectSlugs !== undefined
          ? JSON.stringify(Array.isArray(body.relatedProjectSlugs) ? body.relatedProjectSlugs : [])
          : existing.related_project_slugs_json,
        nextStatus,
        publishedAt,
        ctx.user.id,
        now,
        id,
      ],
    );

    await recordAudit(db, {
      actorUserId: ctx.user.id,
      actorEmail: ctx.user.email,
      action: 'content.updated',
      module: 'blog',
      targetId: id,
      result: 'success',
      ipAddress,
      userAgent,
      metadata: { seoTouched, status: nextStatus },
    });

    const row = await db.get(`SELECT * FROM cms_blogs WHERE id = $1`, [id]);
    return { status: 200, body: { ok: true, blog: formatBlog(row) } };
  }

  const blogPublishMatch = path.match(/^\/blogs\/([^/]+)\/(publish|unpublish)$/);
  if (blogPublishMatch && method === 'POST') {
    const ctx = await authenticateRequest(req, db);
    const id = blogPublishMatch[1];
    const op = blogPublishMatch[2];
    await requirePermission(ctx, op === 'publish' ? 'blog.publish' : 'blog.unpublish', db, req, 'blog');
    const existing = await db.get(`SELECT * FROM cms_blogs WHERE id = $1`, [id]);
    if (!existing) throw new HttpError(404, 'NOT_FOUND', 'Blog post not found.');

    const now = new Date().toISOString();
    const nextStatus = op === 'publish' ? 'published' : 'draft';
    await db.run(
      `UPDATE cms_blogs SET status = $1, published_at = $2, updated_by = $3, updated_at = $4 WHERE id = $5`,
      [nextStatus, op === 'publish' ? now : existing.published_at, ctx.user.id, now, id],
    );

    await recordAudit(db, {
      actorUserId: ctx.user.id,
      actorEmail: ctx.user.email,
      action: op === 'publish' ? 'content.published' : 'content.unpublished',
      module: 'blog',
      targetId: id,
      result: 'success',
      ipAddress,
      userAgent,
      metadata: { slug: existing.slug },
    });

    const row = await db.get(`SELECT * FROM cms_blogs WHERE id = $1`, [id]);
    return { status: 200, body: { ok: true, blog: formatBlog(row) } };
  }

  if (blogMatch && method === 'DELETE') {
    const ctx = await authenticateRequest(req, db);
    await requirePermission(ctx, 'blog.delete', db, req, 'blog');
    const id = blogMatch[1];
    const existing = await db.get(`SELECT * FROM cms_blogs WHERE id = $1`, [id]);
    if (!existing) throw new HttpError(404, 'NOT_FOUND', 'Blog post not found.');

    await db.run(`DELETE FROM cms_blogs WHERE id = $1`, [id]);
    await recordAudit(db, {
      actorUserId: ctx.user.id,
      actorEmail: ctx.user.email,
      action: 'content.deleted',
      module: 'blog',
      targetId: id,
      result: 'success',
      ipAddress,
      userAgent,
      metadata: { slug: existing.slug, title: existing.title },
    });
    return { status: 200, body: { ok: true } };
  }

  // ========================
  // B. PROJECT MANAGEMENT
  // ========================
  if (path === '/projects' && method === 'GET') {
    const ctx = await authenticateRequest(req, db);
    await requirePermission(ctx, 'projects.view', db, req, 'projects');
    const rows = await db.all(`SELECT * FROM cms_projects ORDER BY updated_at DESC`);
    return { status: 200, body: { projects: rows.map(formatProject) } };
  }

  if (path === '/projects' && method === 'POST') {
    const ctx = await authenticateRequest(req, db);
    await requirePermission(ctx, 'projects.create', db, req, 'projects');
    const body = await parseJsonBody(req);

    const title = String(body?.title || '').trim();
    if (!title) throw new HttpError(422, 'INVALID_TITLE', 'Project title is required.');
    const slug = slugify(body?.slug || title);
    if (!slug) throw new HttpError(422, 'INVALID_SLUG', 'Valid project slug is required.');

    const status = body?.status === 'published' ? 'published' : 'draft';
    if (status === 'published') {
      await requirePermission(ctx, 'projects.publish', db, req, 'projects');
    }

    const dup = await db.get(`SELECT id FROM cms_projects WHERE slug = $1`, [slug]);
    if (dup) throw new HttpError(409, 'SLUG_EXISTS', 'A project with this slug already exists.');

    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const defaultMockup = {
      liveUrl: /^https:\/\//i.test(body?.liveUrl || '') ? body.liveUrl : '',
      brandMark: title.toUpperCase().slice(0, 16),
      navItems: ['Overview', 'Work', 'Services', 'Contact'],
      heroEyebrow: String(body?.category || 'CASE STUDY').toUpperCase(),
      heroTitle: title,
      heroCta: 'Start a Project',
      highlights: [
        { label: 'Location', value: String(body?.location || 'India').trim() },
        { label: 'Status', value: String(body?.statusLabel || 'Concept Showcase').trim() },
      ],
    };

    await db.run(
      `INSERT INTO cms_projects (
        id, slug, title, category, status_label, year, location, image_base, image_alt,
        summary, service_slugs_json, objectives_json, services_delivered_json,
        technologies_json, mockup_json, seo_title, seo_description, status,
        published_at, updated_by, created_at, updated_at
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22)`,
      [
        id,
        slug,
        title,
        String(body?.category || 'Business Websites').trim(),
        String(body?.statusLabel || 'Concept Showcase').trim(),
        String(body?.year || '2026').trim(),
        String(body?.location || 'India').trim(),
        String(body?.imageBase || '/images/portfolio-business').trim(),
        String(body?.imageAlt || title).trim(),
        String(body?.summary || '').trim(),
        JSON.stringify(Array.isArray(body?.serviceSlugs) ? body.serviceSlugs : []),
        JSON.stringify(Array.isArray(body?.objectives) ? body.objectives : []),
        JSON.stringify(Array.isArray(body?.servicesDelivered) ? body.servicesDelivered : []),
        JSON.stringify(Array.isArray(body?.technologies) ? body.technologies : []),
        JSON.stringify(
          body?.mockup && typeof body.mockup === 'object' && Object.keys(body.mockup).length > 0
            ? body.mockup
            : defaultMockup,
        ),
        String(body?.seoTitle || '').trim(),
        String(body?.seoDescription || '').trim(),
        status,
        status === 'published' ? now : null,
        ctx.user.id,
        now,
        now,
      ],
    );

    await recordAudit(db, {
      actorUserId: ctx.user.id,
      actorEmail: ctx.user.email,
      action: 'content.created',
      module: 'projects',
      targetId: id,
      result: 'success',
      ipAddress,
      userAgent,
      metadata: { slug, title, status },
    });

    const row = await db.get(`SELECT * FROM cms_projects WHERE id = $1`, [id]);
    return { status: 201, body: { ok: true, project: formatProject(row) } };
  }

  const projectMatch = path.match(/^\/projects\/([^/]+)$/);
  if (projectMatch && method === 'PATCH') {
    const ctx = await authenticateRequest(req, db);
    await requirePermission(ctx, 'projects.edit', db, req, 'projects');
    const id = projectMatch[1];
    const existing = await db.get(`SELECT * FROM cms_projects WHERE id = $1`, [id]);
    if (!existing) throw new HttpError(404, 'NOT_FOUND', 'Project not found.');

    const body = await parseJsonBody(req);
    let nextStatus = existing.status;
    let publishedAt = existing.published_at;
    if (body?.status && body.status !== existing.status) {
      if (body.status === 'published') {
        await requirePermission(ctx, 'projects.publish', db, req, 'projects');
        nextStatus = 'published';
        publishedAt = new Date().toISOString();
      } else if (body.status === 'draft') {
        await requirePermission(ctx, 'projects.unpublish', db, req, 'projects');
        nextStatus = 'draft';
      }
    }

    const now = new Date().toISOString();
    await db.run(
      `UPDATE cms_projects
       SET title = $1, category = $2, status_label = $3, year = $4, location = $5,
           image_base = $6, image_alt = $7, summary = $8, service_slugs_json = $9,
           objectives_json = $10, services_delivered_json = $11, technologies_json = $12,
           mockup_json = $13, seo_title = $14, seo_description = $15, status = $16,
           published_at = $17, updated_by = $18, updated_at = $19
       WHERE id = $20`,
      [
        body?.title !== undefined ? String(body.title).trim() : existing.title,
        body?.category !== undefined ? String(body.category).trim() : existing.category,
        body?.statusLabel !== undefined ? String(body.statusLabel).trim() : existing.status_label,
        body?.year !== undefined ? String(body.year).trim() : existing.year,
        body?.location !== undefined ? String(body.location).trim() : existing.location,
        body?.imageBase !== undefined ? String(body.imageBase).trim() : existing.image_base,
        body?.imageAlt !== undefined ? String(body.imageAlt).trim() : existing.image_alt,
        body?.summary !== undefined ? String(body.summary).trim() : existing.summary,
        body?.serviceSlugs !== undefined
          ? JSON.stringify(Array.isArray(body.serviceSlugs) ? body.serviceSlugs : [])
          : existing.service_slugs_json,
        body?.objectives !== undefined
          ? JSON.stringify(Array.isArray(body.objectives) ? body.objectives : [])
          : existing.objectives_json,
        body?.servicesDelivered !== undefined
          ? JSON.stringify(Array.isArray(body.servicesDelivered) ? body.servicesDelivered : [])
          : existing.services_delivered_json,
        body?.technologies !== undefined
          ? JSON.stringify(Array.isArray(body.technologies) ? body.technologies : [])
          : existing.technologies_json,
        body?.mockup !== undefined
          ? JSON.stringify(body.mockup && typeof body.mockup === 'object' ? body.mockup : {})
          : existing.mockup_json,
        body?.seoTitle !== undefined ? String(body.seoTitle).trim() : existing.seo_title,
        body?.seoDescription !== undefined
          ? String(body.seoDescription).trim()
          : existing.seo_description,
        nextStatus,
        publishedAt,
        ctx.user.id,
        now,
        id,
      ],
    );

    await recordAudit(db, {
      actorUserId: ctx.user.id,
      actorEmail: ctx.user.email,
      action: 'content.updated',
      module: 'projects',
      targetId: id,
      result: 'success',
      ipAddress,
      userAgent,
      metadata: { status: nextStatus },
    });

    const row = await db.get(`SELECT * FROM cms_projects WHERE id = $1`, [id]);
    return { status: 200, body: { ok: true, project: formatProject(row) } };
  }

  const projectPubMatch = path.match(/^\/projects\/([^/]+)\/(publish|unpublish)$/);
  if (projectPubMatch && method === 'POST') {
    const ctx = await authenticateRequest(req, db);
    const id = projectPubMatch[1];
    const op = projectPubMatch[2];
    await requirePermission(
      ctx,
      op === 'publish' ? 'projects.publish' : 'projects.unpublish',
      db,
      req,
      'projects',
    );
    const existing = await db.get(`SELECT * FROM cms_projects WHERE id = $1`, [id]);
    if (!existing) throw new HttpError(404, 'NOT_FOUND', 'Project not found.');

    const now = new Date().toISOString();
    await db.run(
      `UPDATE cms_projects SET status = $1, published_at = $2, updated_by = $3, updated_at = $4 WHERE id = $5`,
      [
        op === 'publish' ? 'published' : 'draft',
        op === 'publish' ? now : existing.published_at,
        ctx.user.id,
        now,
        id,
      ],
    );

    await recordAudit(db, {
      actorUserId: ctx.user.id,
      actorEmail: ctx.user.email,
      action: op === 'publish' ? 'content.published' : 'content.unpublished',
      module: 'projects',
      targetId: id,
      result: 'success',
      ipAddress,
      userAgent,
      metadata: { slug: existing.slug },
    });

    const row = await db.get(`SELECT * FROM cms_projects WHERE id = $1`, [id]);
    return { status: 200, body: { ok: true, project: formatProject(row) } };
  }

  if (projectMatch && method === 'DELETE') {
    const ctx = await authenticateRequest(req, db);
    await requirePermission(ctx, 'projects.delete', db, req, 'projects');
    const id = projectMatch[1];
    const existing = await db.get(`SELECT * FROM cms_projects WHERE id = $1`, [id]);
    if (!existing) throw new HttpError(404, 'NOT_FOUND', 'Project not found.');

    await db.run(`DELETE FROM cms_projects WHERE id = $1`, [id]);
    await recordAudit(db, {
      actorUserId: ctx.user.id,
      actorEmail: ctx.user.email,
      action: 'content.deleted',
      module: 'projects',
      targetId: id,
      result: 'success',
      ipAddress,
      userAgent,
      metadata: { slug: existing.slug, title: existing.title },
    });
    return { status: 200, body: { ok: true } };
  }

  // ========================
  // C. TEAM MANAGEMENT
  // ========================
  if (path === '/team' && method === 'GET') {
    const ctx = await authenticateRequest(req, db);
    await requirePermission(ctx, 'team.view', db, req, 'team');
    const rows = await db.all(`SELECT * FROM cms_team ORDER BY sort_order ASC, member_index ASC`);
    return { status: 200, body: { team: rows.map(formatTeamMember) } };
  }

  if (path === '/team' && method === 'POST') {
    const ctx = await authenticateRequest(req, db);
    await requirePermission(ctx, 'team.create', db, req, 'team');
    const body = await parseJsonBody(req);
    const name = String(body?.name || '').trim();
    if (!name) throw new HttpError(422, 'INVALID_NAME', 'Team member name is required.');
    if (body?.photo) {
      await requirePermission(ctx, 'team.manage_photos', db, req, 'team');
    }

    const maxOrderRow = await db.get(`SELECT COALESCE(MAX(sort_order), 0) AS max_order FROM cms_team`);
    const nextOrder = Number(maxOrderRow?.max_order || 0) + 1;
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    await db.run(
      `INSERT INTO cms_team (
        id, member_index, is_placeholder, name, role, service_slug, service_label,
        photo, photo_alt, bio, sort_order, updated_by, created_at, updated_at
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)`,
      [
        id,
        String(body?.index || String(nextOrder).padStart(2, '0')),
        body?.isPlaceholder ? 1 : 0,
        name,
        String(body?.role || '').trim(),
        String(body?.serviceSlug || '').trim(),
        String(body?.serviceLabel || '').trim(),
        body?.photo ? String(body.photo).trim() : null,
        String(body?.photoAlt || '').trim(),
        String(body?.bio || '').trim(),
        nextOrder,
        ctx.user.id,
        now,
        now,
      ],
    );

    await recordAudit(db, {
      actorUserId: ctx.user.id,
      actorEmail: ctx.user.email,
      action: 'content.created',
      module: 'team',
      targetId: id,
      result: 'success',
      ipAddress,
      userAgent,
      metadata: { name },
    });

    const row = await db.get(`SELECT * FROM cms_team WHERE id = $1`, [id]);
    return { status: 201, body: { ok: true, member: formatTeamMember(row) } };
  }

  if (path === '/team/reorder' && method === 'POST') {
    const ctx = await authenticateRequest(req, db);
    await requirePermission(ctx, 'team.change_order', db, req, 'team');
    const body = await parseJsonBody(req);
    const orderedIds = Array.isArray(body?.orderedIds) ? body.orderedIds : [];
    const now = new Date().toISOString();

    await db.transaction(async (tx) => {
      for (let i = 0; i < orderedIds.length; i++) {
        await tx.run(
          `UPDATE cms_team SET sort_order = $1, member_index = $2, updated_by = $3, updated_at = $4 WHERE id = $5`,
          [i + 1, String(i + 1).padStart(2, '0'), ctx.user.id, now, String(orderedIds[i])],
        );
      }
    });

    await recordAudit(db, {
      actorUserId: ctx.user.id,
      actorEmail: ctx.user.email,
      action: 'team.reordered',
      module: 'team',
      result: 'success',
      ipAddress,
      userAgent,
      metadata: { count: orderedIds.length },
    });

    const rows = await db.all(`SELECT * FROM cms_team ORDER BY sort_order ASC, member_index ASC`);
    return { status: 200, body: { ok: true, team: rows.map(formatTeamMember) } };
  }

  const teamMatch = path.match(/^\/team\/([^/]+)$/);
  if (teamMatch && method === 'PATCH') {
    const ctx = await authenticateRequest(req, db);
    const id = teamMatch[1];
    const existing = await db.get(`SELECT * FROM cms_team WHERE id = $1`, [id]);
    if (!existing) throw new HttpError(404, 'NOT_FOUND', 'Team member not found.');

    const body = await parseJsonBody(req);
    const photoTouched = body?.photo !== undefined || body?.photoAlt !== undefined;
    const detailsTouched =
      body?.name !== undefined ||
      body?.role !== undefined ||
      body?.bio !== undefined ||
      body?.serviceSlug !== undefined || body?.serviceLabel !== undefined ||
      body?.isPlaceholder !== undefined;

    if (photoTouched) {
      await requirePermission(ctx, 'team.manage_photos', db, req, 'team');
    }
    if (detailsTouched || !photoTouched) {
      await requirePermission(ctx, 'team.edit', db, req, 'team');
    }

    const now = new Date().toISOString();
    await db.run(
      `UPDATE cms_team
       SET name = $1, role = $2, service_slug = $3, service_label = $4,
           photo = $5, photo_alt = $6, bio = $7, is_placeholder = $8,
           updated_by = $9, updated_at = $10
       WHERE id = $11`,
      [
        body?.name !== undefined ? String(body.name).trim() : existing.name,
        body?.role !== undefined ? String(body.role).trim() : existing.role,
        body?.serviceSlug !== undefined ? String(body.serviceSlug).trim() : existing.service_slug,
        body?.serviceLabel !== undefined ? String(body.serviceLabel).trim() : existing.service_label,
        body?.photo !== undefined ? (body.photo ? String(body.photo).trim() : null) : existing.photo,
        body?.photoAlt !== undefined ? String(body.photoAlt).trim() : existing.photo_alt,
        body?.bio !== undefined ? String(body.bio).trim() : existing.bio,
        body?.isPlaceholder !== undefined ? (body.isPlaceholder ? 1 : 0) : existing.is_placeholder,
        ctx.user.id,
        now,
        id,
      ],
    );

    await recordAudit(db, {
      actorUserId: ctx.user.id,
      actorEmail: ctx.user.email,
      action: 'content.updated',
      module: 'team',
      targetId: id,
      result: 'success',
      ipAddress,
      userAgent,
      metadata: { photoTouched },
    });

    const row = await db.get(`SELECT * FROM cms_team WHERE id = $1`, [id]);
    return { status: 200, body: { ok: true, member: formatTeamMember(row) } };
  }

  if (teamMatch && method === 'DELETE') {
    const ctx = await authenticateRequest(req, db);
    await requirePermission(ctx, 'team.delete', db, req, 'team');
    const id = teamMatch[1];
    const existing = await db.get(`SELECT * FROM cms_team WHERE id = $1`, [id]);
    if (!existing) throw new HttpError(404, 'NOT_FOUND', 'Team member not found.');

    await db.run(`DELETE FROM cms_team WHERE id = $1`, [id]);
    await recordAudit(db, {
      actorUserId: ctx.user.id,
      actorEmail: ctx.user.email,
      action: 'content.deleted',
      module: 'team',
      targetId: id,
      result: 'success',
      ipAddress,
      userAgent,
      metadata: { name: existing.name },
    });
    return { status: 200, body: { ok: true } };
  }

  // ========================
  // D. SERVICES MANAGEMENT
  // ========================
  if (path === '/services' && method === 'GET') {
    const ctx = await authenticateRequest(req, db);
    await requirePermission(ctx, 'services.view', db, req, 'services');
    const rows = await db.all(`SELECT * FROM cms_services ORDER BY number ASC`);
    return { status: 200, body: { services: rows.map(formatService) } };
  }

  if (path === '/services' && method === 'POST') {
    const ctx = await authenticateRequest(req, db);
    await requirePermission(ctx, 'services.create', db, req, 'services');
    const body = await parseJsonBody(req);
    const title = String(body?.title || '').trim();
    if (!title) throw new HttpError(422, 'INVALID_TITLE', 'Service title is required.');
    const slug = slugify(body?.slug || title);
    if (!slug) throw new HttpError(422,'INVALID_SLUG','Use a title with letters or numbers.');

    if (body?.seoTitle || body?.seoDescription) {
      await requirePermission(ctx, 'services.manage_seo', db, req, 'services');
    }
    const status = body?.status === 'published' ? 'published' : 'draft';
    if (status === 'published') {
      await requirePermission(ctx, 'services.publish', db, req, 'services');
    }

    const dup = await db.get(`SELECT id FROM cms_services WHERE slug = $1`, [slug]);
    if (dup) throw new HttpError(409, 'SLUG_EXISTS', 'A service with this slug already exists.');

    const countRow = await db.get(`SELECT COUNT(*) AS count FROM cms_services`);
    const number = String(body?.number || String(Number(countRow?.count || 0) + 1).padStart(2, '0'));
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    await db.run(
      `INSERT INTO cms_services (
        id, number, slug, title, short_title, summary, intro, deliverables_json,
        process_json, business_value, technologies_json, related_projects_json,
        related_insights_json, seo_title, seo_description, status, updated_by, created_at, updated_at
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19)`,
      [
        id,
        number,
        slug,
        title,
        String(body?.shortTitle || title).trim(),
        String(body?.summary || '').trim(),
        String(body?.intro || '').trim(),
        JSON.stringify(Array.isArray(body?.deliverables) ? body.deliverables : []),
        JSON.stringify(Array.isArray(body?.process) ? body.process : []),
        String(body?.businessValue || '').trim(),
        JSON.stringify(Array.isArray(body?.technologies) ? body.technologies : []),
        JSON.stringify(Array.isArray(body?.relatedProjects) ? body.relatedProjects : []),
        JSON.stringify(Array.isArray(body?.relatedInsights) ? body.relatedInsights : []),
        String(body?.seoTitle || '').trim(),
        String(body?.seoDescription || '').trim(),
        status,
        ctx.user.id,
        now,
        now,
      ],
    );

    await recordAudit(db, {
      actorUserId: ctx.user.id,
      actorEmail: ctx.user.email,
      action: 'content.created',
      module: 'services',
      targetId: id,
      result: 'success',
      ipAddress,
      userAgent,
      metadata: { slug, title, status },
    });

    const row = await db.get(`SELECT * FROM cms_services WHERE id = $1`, [id]);
    return { status: 201, body: { ok: true, service: formatService(row) } };
  }

  const serviceMatch = path.match(/^\/services\/([^/]+)$/);
  if (serviceMatch && method === 'PATCH') {
    const ctx = await authenticateRequest(req, db);
    await requirePermission(ctx, 'services.edit', db, req, 'services');
    const id = serviceMatch[1];
    const existing = await db.get(`SELECT * FROM cms_services WHERE id = $1`, [id]);
    if (!existing) throw new HttpError(404, 'NOT_FOUND', 'Service not found.');

    const body = await parseJsonBody(req);
    const seoTouched =
      (body?.seoTitle !== undefined && body.seoTitle !== existing.seo_title) ||
      (body?.seoDescription !== undefined && body.seoDescription !== existing.seo_description);
    if (seoTouched) {
      await requirePermission(ctx, 'services.manage_seo', db, req, 'services');
    }

    let nextStatus = existing.status;
    if (body?.status && body.status !== existing.status) {
      await requirePermission(ctx, 'services.publish', db, req, 'services');
      nextStatus = body.status === 'published' ? 'published' : 'draft';
    }

    const now = new Date().toISOString();
    await db.run(
      `UPDATE cms_services
       SET number = $1, title = $2, short_title = $3, summary = $4, intro = $5,
           deliverables_json = $6, process_json = $7, business_value = $8,
           technologies_json = $9, related_projects_json = $10, related_insights_json = $11,
           seo_title = $12, seo_description = $13, status = $14, updated_by = $15, updated_at = $16
       WHERE id = $17`,
      [
        body?.number !== undefined ? String(body.number).trim() : existing.number,
        body?.title !== undefined ? String(body.title).trim() : existing.title,
        body?.shortTitle !== undefined ? String(body.shortTitle).trim() : existing.short_title,
        body?.summary !== undefined ? String(body.summary).trim() : existing.summary,
        body?.intro !== undefined ? String(body.intro).trim() : existing.intro,
        body?.deliverables !== undefined
          ? JSON.stringify(Array.isArray(body.deliverables) ? body.deliverables : [])
          : existing.deliverables_json,
        body?.process !== undefined
          ? JSON.stringify(Array.isArray(body.process) ? body.process : [])
          : existing.process_json,
        body?.businessValue !== undefined
          ? String(body.businessValue).trim()
          : existing.business_value,
        body?.technologies !== undefined
          ? JSON.stringify(Array.isArray(body.technologies) ? body.technologies : [])
          : existing.technologies_json,
        body?.relatedProjects !== undefined
          ? JSON.stringify(Array.isArray(body.relatedProjects) ? body.relatedProjects : [])
          : existing.related_projects_json,
        body?.relatedInsights !== undefined
          ? JSON.stringify(Array.isArray(body.relatedInsights) ? body.relatedInsights : [])
          : existing.related_insights_json,
        body?.seoTitle !== undefined ? String(body.seoTitle).trim() : existing.seo_title,
        body?.seoDescription !== undefined
          ? String(body.seoDescription).trim()
          : existing.seo_description,
        nextStatus,
        ctx.user.id,
        now,
        id,
      ],
    );

    await recordAudit(db, {
      actorUserId: ctx.user.id,
      actorEmail: ctx.user.email,
      action: 'content.updated',
      module: 'services',
      targetId: id,
      result: 'success',
      ipAddress,
      userAgent,
      metadata: { seoTouched, status: nextStatus },
    });

    const row = await db.get(`SELECT * FROM cms_services WHERE id = $1`, [id]);
    return { status: 200, body: { ok: true, service: formatService(row) } };
  }

  if (serviceMatch && method === 'DELETE') {
    const ctx = await authenticateRequest(req, db);
    await requirePermission(ctx, 'services.delete', db, req, 'services');
    const id = serviceMatch[1];
    const existing = await db.get(`SELECT * FROM cms_services WHERE id = $1`, [id]);
    if (!existing) throw new HttpError(404, 'NOT_FOUND', 'Service not found.');

    await db.run(`DELETE FROM cms_services WHERE id = $1`, [id]);
    await recordAudit(db, {
      actorUserId: ctx.user.id,
      actorEmail: ctx.user.email,
      action: 'content.deleted',
      module: 'services',
      targetId: id,
      result: 'success',
      ipAddress,
      userAgent,
      metadata: { slug: existing.slug, title: existing.title },
    });
    return { status: 200, body: { ok: true } };
  }

  // ========================
  // E. MEDIA MANAGEMENT
  // ========================
  if (path === '/media' && method === 'GET') {
    const ctx = await authenticateRequest(req, db);
    await requirePermission(ctx, 'media.view', db, req, 'media');
    const rows = await db.all(`SELECT * FROM cms_media ORDER BY created_at DESC`);
    return { status: 200, body: { media: rows.map(formatMedia) } };
  }

  if (path === '/media' && method === 'POST') {
    const ctx = await authenticateRequest(req, db);
    await requirePermission(ctx, 'media.upload', db, req, 'media');
    const body = await parseJsonBody(req);
    const title = String(body?.title || '').trim();
    const id = crypto.randomUUID();
    const upload = body?.content;
    let url = String(body?.url || '').trim();
    if (upload) {
      const bytes = Buffer.from(String(upload), 'base64');
      const type = bytes.subarray(0,3).toString('hex') === 'ffd8ff' ? 'jpeg' :
        bytes.subarray(0,8).toString('hex') === '89504e470d0a1a0a' ? 'png' :
        bytes.toString('ascii',0,4) === 'RIFF' && bytes.toString('ascii',8,12) === 'WEBP' ? 'webp' : null;
      if (!type || bytes.length > 720000) throw new HttpError(422,'INVALID_IMAGE','Choose a JPEG, WebP or PNG up to 720 KB.');
      body.mimeType = 'image/' + type;
      body.bytes = bytes.length;
      url = '/api/public/image/' + id + '.' + type;
    }
    if (!title || !url) {
      throw new HttpError(422, 'INVALID_MEDIA', 'Title and asset URL are required.');
    }
    const now = new Date().toISOString();
    await db.transaction(async tx => {
    await tx.run(
      `INSERT INTO cms_media (id, title, url, alt_text, category, mime_type, bytes, uploaded_by, created_at, updated_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
      [
        id,
        title,
        url,
        String(body?.altText || '').trim(),
        String(body?.category || 'Editorial').trim(),
        String(body?.mimeType || 'image/webp').trim(),
        Number(body?.bytes || 0),
        ctx.user.id,
        now,
        now,
      ],
    );
      if (upload) await tx.run('INSERT INTO studio_images(id,mime,content) VALUES($1,$2,$3)',[id,body.mimeType,upload]);
    });
    await recordAudit(db, {
      actorUserId: ctx.user.id,
      actorEmail: ctx.user.email,
      action: 'media.uploaded',
      module: 'media',
      targetId: id,
      result: 'success',
      ipAddress,
      userAgent,
      metadata: { title, url },
    });
    const row = await db.get(`SELECT * FROM cms_media WHERE id = $1`, [id]);
    return { status: 201, body: { ok: true, media: formatMedia(row) } };
  }

  const mediaMatch = path.match(/^\/media\/([^/]+)$/);
  if (mediaMatch && method === 'PATCH') {
    const ctx = await authenticateRequest(req, db);
    await requirePermission(ctx, 'media.edit', db, req, 'media');
    const id = mediaMatch[1];
    const existing = await db.get(`SELECT * FROM cms_media WHERE id = $1`, [id]);
    if (!existing) throw new HttpError(404, 'NOT_FOUND', 'Media asset not found.');

    const body = await parseJsonBody(req);
    const now = new Date().toISOString();
    await db.run(
      `UPDATE cms_media SET title = $1, alt_text = $2, category = $3, updated_at = $4 WHERE id = $5`,
      [
        body?.title !== undefined ? String(body.title).trim() : existing.title,
        body?.altText !== undefined ? String(body.altText).trim() : existing.alt_text,
        body?.category !== undefined ? String(body.category).trim() : existing.category,
        now,
        id,
      ],
    );
    await recordAudit(db, {
      actorUserId: ctx.user.id,
      actorEmail: ctx.user.email,
      action: 'media.updated',
      module: 'media',
      targetId: id,
      result: 'success',
      ipAddress,
      userAgent,
    });
    const row = await db.get(`SELECT * FROM cms_media WHERE id = $1`, [id]);
    return { status: 200, body: { ok: true, media: formatMedia(row) } };
  }

  if (mediaMatch && method === 'DELETE') {
    const ctx = await authenticateRequest(req, db);
    await requirePermission(ctx, 'media.delete', db, req, 'media');
    const id = mediaMatch[1];
    const existing = await db.get(`SELECT * FROM cms_media WHERE id = $1`, [id]);
    if (!existing) throw new HttpError(404, 'NOT_FOUND', 'Media asset not found.');

    await db.run(`DELETE FROM cms_media WHERE id = $1`, [id]);
    await recordAudit(db, {
      actorUserId: ctx.user.id,
      actorEmail: ctx.user.email,
      action: 'media.deleted',
      module: 'media',
      targetId: id,
      result: 'success',
      ipAddress,
      userAgent,
      metadata: { title: existing.title },
    });
    return { status: 200, body: { ok: true } };
  }

  // ========================
  // F. SEO MANAGEMENT
  // ========================
  if (path === '/seo' && method === 'GET') {
    const ctx = await authenticateRequest(req, db);
    await requirePermission(ctx, 'seo.view', db, req, 'seo');
    const row = await db.get(`SELECT * FROM cms_seo WHERE id = 'global'`);
    return { status: 200, body: { seo: row ? formatSeo(row) : null } };
  }

  if (path === '/seo' && method === 'PATCH') {
    const ctx = await authenticateRequest(req, db);
    await requireAnyPermission(
      ctx,
      ['seo.edit_metadata', 'seo.manage_redirects', 'seo.manage_sitemaps', 'seo.manage_robots'],
      db,
      req,
      'seo',
    );
    const existing = await db.get(`SELECT * FROM cms_seo WHERE id = 'global'`);
    const body = await parseJsonBody(req);

    if (
      body?.defaultTitle !== undefined ||
      body?.defaultDescription !== undefined ||
      body?.titleTemplate !== undefined ||
      body?.ogImage !== undefined
    ) {
      await requirePermission(ctx, 'seo.edit_metadata', db, req, 'seo');
    }
    if (body?.redirects !== undefined) {
      await requirePermission(ctx, 'seo.manage_redirects', db, req, 'seo');
    }
    if (body?.sitemapConfig !== undefined) {
      await requirePermission(ctx, 'seo.manage_sitemaps', db, req, 'seo');
    }
    if (body?.robotsTxt !== undefined) {
      await requirePermission(ctx, 'seo.manage_robots', db, req, 'seo');
    }

    const now = new Date().toISOString();
    await db.run(
      `UPDATE cms_seo
       SET default_title = $1, default_description = $2, title_template = $3, og_image = $4,
           redirects_json = $5, sitemap_config_json = $6, robots_txt = $7,
           updated_by = $8, updated_at = $9
       WHERE id = 'global'`,
      [
        body?.defaultTitle !== undefined ? String(body.defaultTitle).trim() : existing.default_title,
        body?.defaultDescription !== undefined
          ? String(body.defaultDescription).trim()
          : existing.default_description,
        body?.titleTemplate !== undefined ? String(body.titleTemplate).trim() : existing.title_template,
        body?.ogImage !== undefined ? String(body.ogImage).trim() : existing.og_image,
        body?.redirects !== undefined
          ? JSON.stringify(Array.isArray(body.redirects) ? body.redirects : [])
          : existing.redirects_json,
        body?.sitemapConfig !== undefined
          ? JSON.stringify(body.sitemapConfig || {})
          : existing.sitemap_config_json,
        body?.robotsTxt !== undefined ? String(body.robotsTxt) : existing.robots_txt,
        ctx.user.id,
        now,
      ],
    );

    await recordAudit(db, {
      actorUserId: ctx.user.id,
      actorEmail: ctx.user.email,
      action: 'seo.updated',
      module: 'seo',
      targetId: 'global',
      result: 'success',
      ipAddress,
      userAgent,
      metadata: { fields: Object.keys(body || {}) },
    });

    const row = await db.get(`SELECT * FROM cms_seo WHERE id = 'global'`);
    return { status: 200, body: { ok: true, seo: formatSeo(row) } };
  }

  // ========================
  // G. WEBSITE SETTINGS
  // ========================
  if (path === '/settings' && method === 'GET') {
    const ctx = await authenticateRequest(req, db);
    await requirePermission(ctx, 'settings.view', db, req, 'settings');
    const row = await db.get(`SELECT * FROM cms_settings WHERE id = 'global'`);
    const includeIntegrations = userHasPermission(ctx.user, 'settings.manage_integrations');
    return {
      status: 200,
      body: { settings: row ? formatSettings(row, includeIntegrations) : null },
    };
  }

  if (path === '/settings' && method === 'PATCH') {
    const ctx = await authenticateRequest(req, db);
    await requireAnyPermission(ctx, ['settings.edit', 'settings.manage_integrations'], db, req, 'settings');
    const existing = await db.get(`SELECT * FROM cms_settings WHERE id = 'global'`);
    const body = await parseJsonBody(req);

    const generalKeys = [
      'brandName',
      'tagline',
      'headline',
      'location',
      'email',
      'phoneDisplay',
      'whatsappNumber',
      'instagramUrl',
      'linkedinUrl',
    ];
    if (generalKeys.some((k) => body?.[k] !== undefined)) {
      await requirePermission(ctx, 'settings.edit', db, req, 'settings');
    }

    if (
      body?.gaMeasurementId !== undefined ||
      body?.gscVerification !== undefined ||
      body?.integrations !== undefined
    ) {
      await requirePermission(ctx, 'settings.manage_integrations', db, req, 'settings');
    }

    const now = new Date().toISOString();
    await db.run(
      `UPDATE cms_settings
       SET brand_name = $1, tagline = $2, headline = $3, location = $4, email = $5,
           phone_display = $6, whatsapp_number = $7, instagram_url = $8, linkedin_url = $9,
           ga_measurement_id = $10, gsc_verification = $11, integrations_json = $12,
           updated_by = $13, updated_at = $14
       WHERE id = 'global'`,
      [
        body?.brandName !== undefined ? String(body.brandName).trim() : existing.brand_name,
        body?.tagline !== undefined ? String(body.tagline).trim() : existing.tagline,
        body?.headline !== undefined ? String(body.headline).trim() : existing.headline,
        body?.location !== undefined ? String(body.location).trim() : existing.location,
        body?.email !== undefined ? String(body.email).trim() : existing.email,
        body?.phoneDisplay !== undefined ? String(body.phoneDisplay).trim() : existing.phone_display,
        body?.whatsappNumber !== undefined ? String(body.whatsappNumber).trim() : existing.whatsapp_number,
        body?.instagramUrl !== undefined ? String(body.instagramUrl).trim() : existing.instagram_url,
        body?.linkedinUrl !== undefined ? String(body.linkedinUrl).trim() : existing.linkedin_url,
        body?.gaMeasurementId !== undefined
          ? String(body.gaMeasurementId).trim()
          : existing.ga_measurement_id,
        body?.gscVerification !== undefined
          ? String(body.gscVerification).trim()
          : existing.gsc_verification,
        body?.integrations !== undefined
          ? JSON.stringify(body.integrations || {})
          : existing.integrations_json,
        ctx.user.id,
        now,
      ],
    );

    await recordAudit(db, {
      actorUserId: ctx.user.id,
      actorEmail: ctx.user.email,
      action: 'settings.updated',
      module: 'settings',
      targetId: 'global',
      result: 'success',
      ipAddress,
      userAgent,
      metadata: { updatedFields: Object.keys(body || {}) },
    });

    const row = await db.get(`SELECT * FROM cms_settings WHERE id = 'global'`);
    const includeIntegrations = userHasPermission(ctx.user, 'settings.manage_integrations');
    return { status: 200, body: { ok: true, settings: formatSettings(row, includeIntegrations) } };
  }

  return null;
}
