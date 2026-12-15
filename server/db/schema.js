export const SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS content_updates (name TEXT PRIMARY KEY)`,
  `CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT,
    role TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'active',
    permissions_json TEXT NOT NULL DEFAULT '[]',
    notes TEXT NOT NULL DEFAULT '',
    mfa_enabled INTEGER NOT NULL DEFAULT 0,
    mfa_secret_enc TEXT,
    mfa_pending_secret_enc TEXT,
    mfa_last_step INTEGER,
    mfa_recovery_hashes_json TEXT NOT NULL DEFAULT '[]',
    failed_login_attempts INTEGER NOT NULL DEFAULT 0,
    locked_until TEXT,
    last_login_at TEXT,
    password_changed_at TEXT,
    created_by TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,

  `CREATE UNIQUE INDEX IF NOT EXISTS users_single_super_admin
    ON users(role) WHERE role = 'SUPER_ADMIN'`,

  `CREATE TABLE IF NOT EXISTS sessions (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    token_hash TEXT NOT NULL UNIQUE,
    ip_address TEXT NOT NULL DEFAULT '',
    user_agent TEXT NOT NULL DEFAULT '',
    reauth_expires_at TEXT,
    revoked_at TEXT,
    revoked_by TEXT,
    revoke_reason TEXT,
    expires_at TEXT NOT NULL,
    last_seen_at TEXT NOT NULL,
    created_at TEXT NOT NULL
  )`,

  `CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions(user_id)`,
  `CREATE INDEX IF NOT EXISTS idx_sessions_token_hash ON sessions(token_hash)`,

  `CREATE TABLE IF NOT EXISTS password_tokens (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    token_hash TEXT NOT NULL UNIQUE,
    purpose TEXT NOT NULL,
    expires_at TEXT NOT NULL,
    used_at TEXT,
    created_by TEXT,
    created_at TEXT NOT NULL
  )`,

  `CREATE INDEX IF NOT EXISTS idx_password_tokens_user_id ON password_tokens(user_id)`,

  `CREATE TABLE IF NOT EXISTS role_templates (
    role_key TEXT PRIMARY KEY,
    label TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    permissions_json TEXT NOT NULL DEFAULT '[]',
    updated_by TEXT,
    updated_at TEXT NOT NULL
  )`,

  `CREATE TABLE IF NOT EXISTS audit_logs (
    id TEXT PRIMARY KEY,
    actor_user_id TEXT,
    actor_email TEXT NOT NULL DEFAULT '',
    action TEXT NOT NULL,
    module TEXT NOT NULL,
    target_id TEXT,
    result TEXT NOT NULL,
    ip_address TEXT NOT NULL DEFAULT '',
    user_agent TEXT NOT NULL DEFAULT '',
    metadata_json TEXT NOT NULL DEFAULT '{}',
    created_at TEXT NOT NULL
  )`,

  `CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON audit_logs(created_at)`,
  `CREATE INDEX IF NOT EXISTS idx_audit_logs_actor ON audit_logs(actor_user_id)`,
  `CREATE INDEX IF NOT EXISTS idx_audit_logs_module ON audit_logs(module)`,

  `CREATE TABLE IF NOT EXISTS login_history (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    email TEXT NOT NULL,
    result TEXT NOT NULL,
    failure_reason TEXT NOT NULL DEFAULT '',
    ip_address TEXT NOT NULL DEFAULT '',
    user_agent TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL
  )`,

  `CREATE INDEX IF NOT EXISTS idx_login_history_user_id ON login_history(user_id)`,
  `CREATE INDEX IF NOT EXISTS idx_login_history_created_at ON login_history(created_at)`,

  `CREATE TABLE IF NOT EXISTS cms_blogs (
    id TEXT PRIMARY KEY,
    slug TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'Insights',
    read_time TEXT NOT NULL DEFAULT '4 min read',
    published_label TEXT NOT NULL DEFAULT '',
    excerpt TEXT NOT NULL DEFAULT '',
    body_json TEXT NOT NULL DEFAULT '[]',
    seo_title TEXT NOT NULL DEFAULT '',
    seo_description TEXT NOT NULL DEFAULT '',
    related_service_slug TEXT NOT NULL DEFAULT '',
    related_project_slugs_json TEXT NOT NULL DEFAULT '[]',
    status TEXT NOT NULL DEFAULT 'draft',
    published_at TEXT,
    updated_by TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,

  `CREATE TABLE IF NOT EXISTS cms_projects (
    id TEXT PRIMARY KEY,
    slug TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'Business Websites',
    status_label TEXT NOT NULL DEFAULT 'Concept Showcase',
    year TEXT NOT NULL DEFAULT '',
    location TEXT NOT NULL DEFAULT '',
    image_base TEXT NOT NULL DEFAULT '',
    image_alt TEXT NOT NULL DEFAULT '',
    summary TEXT NOT NULL DEFAULT '',
    service_slugs_json TEXT NOT NULL DEFAULT '[]',
    objectives_json TEXT NOT NULL DEFAULT '[]',
    services_delivered_json TEXT NOT NULL DEFAULT '[]',
    technologies_json TEXT NOT NULL DEFAULT '[]',
    mockup_json TEXT NOT NULL DEFAULT '{}',
    seo_title TEXT NOT NULL DEFAULT '',
    seo_description TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'draft',
    published_at TEXT,
    updated_by TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,

  `CREATE TABLE IF NOT EXISTS cms_team (
    id TEXT PRIMARY KEY,
    member_index TEXT NOT NULL DEFAULT '01',
    is_placeholder INTEGER NOT NULL DEFAULT 0,
    name TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT '',
    service_slug TEXT NOT NULL DEFAULT '',
    service_label TEXT NOT NULL DEFAULT '',
    photo TEXT,
    photo_alt TEXT NOT NULL DEFAULT '',
    bio TEXT NOT NULL DEFAULT '',
    sort_order INTEGER NOT NULL DEFAULT 0,
    updated_by TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,

  `CREATE TABLE IF NOT EXISTS cms_services (
    id TEXT PRIMARY KEY,
    number TEXT NOT NULL DEFAULT '01',
    slug TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    short_title TEXT NOT NULL DEFAULT '',
    summary TEXT NOT NULL DEFAULT '',
    intro TEXT NOT NULL DEFAULT '',
    deliverables_json TEXT NOT NULL DEFAULT '[]',
    process_json TEXT NOT NULL DEFAULT '[]',
    business_value TEXT NOT NULL DEFAULT '',
    technologies_json TEXT NOT NULL DEFAULT '[]',
    related_projects_json TEXT NOT NULL DEFAULT '[]',
    related_insights_json TEXT NOT NULL DEFAULT '[]',
    seo_title TEXT NOT NULL DEFAULT '',
    seo_description TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'published',
    updated_by TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,

  `CREATE TABLE IF NOT EXISTS cms_media (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    url TEXT NOT NULL,
    alt_text TEXT NOT NULL DEFAULT '',
    category TEXT NOT NULL DEFAULT 'Editorial',
    mime_type TEXT NOT NULL DEFAULT 'image/webp',
    bytes INTEGER NOT NULL DEFAULT 0,
    uploaded_by TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,

  `CREATE TABLE IF NOT EXISTS cms_seo (
    id TEXT PRIMARY KEY,
    default_title TEXT NOT NULL DEFAULT '',
    default_description TEXT NOT NULL DEFAULT '',
    title_template TEXT NOT NULL DEFAULT '%s | Brand Buddies',
    og_image TEXT NOT NULL DEFAULT '/images/hero-studio-1400.jpg',
    redirects_json TEXT NOT NULL DEFAULT '[]',
    sitemap_config_json TEXT NOT NULL DEFAULT '{}',
    robots_txt TEXT NOT NULL DEFAULT '',
    updated_by TEXT,
    updated_at TEXT NOT NULL
  )`,

  `CREATE TABLE IF NOT EXISTS cms_settings (
    id TEXT PRIMARY KEY,
    brand_name TEXT NOT NULL DEFAULT 'Brand Buddies',
    tagline TEXT NOT NULL DEFAULT 'Build. Grow. Get Noticed.',
    headline TEXT NOT NULL DEFAULT 'We Build Websites & Marketing Campaigns That Grow Your Business.',
    location TEXT NOT NULL DEFAULT 'India',
    email TEXT NOT NULL DEFAULT 'hello.brandbuddies@gmail.com',
    phone_display TEXT NOT NULL DEFAULT '',
    whatsapp_number TEXT NOT NULL DEFAULT '',
    instagram_url TEXT NOT NULL DEFAULT '',
    linkedin_url TEXT NOT NULL DEFAULT '',
    ga_measurement_id TEXT NOT NULL DEFAULT '',
    gsc_verification TEXT NOT NULL DEFAULT '',
    integrations_json TEXT NOT NULL DEFAULT '{}',
    updated_by TEXT,
    updated_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS studio_sections (
    name TEXT PRIMARY KEY, data TEXT NOT NULL, revision TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS studio_records (
    id TEXT PRIMARY KEY, kind TEXT NOT NULL, data TEXT NOT NULL,
    slot TEXT UNIQUE, created_at TEXT NOT NULL, updated_at TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS studio_kind_date ON studio_records(kind, created_at)`,
  `CREATE TABLE IF NOT EXISTS studio_views (
    day TEXT NOT NULL, page TEXT NOT NULL, views INTEGER NOT NULL,
    PRIMARY KEY(day, page)
  )`,
  `CREATE TABLE IF NOT EXISTS studio_images (
    id TEXT PRIMARY KEY REFERENCES cms_media(id) ON DELETE CASCADE,
    mime TEXT NOT NULL, content TEXT NOT NULL
  )`,
];
