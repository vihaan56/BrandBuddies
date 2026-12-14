/**
 * Brand Buddies — Canonical RBAC Permission & Role Taxonomy
 * Shared across backend authorization enforcement and frontend Admin Dashboard UI.
 */

export const ROLES = {
  SUPER_ADMIN: 'SUPER_ADMIN',
  CONTENT_MANAGER: 'CONTENT_MANAGER',
  SEO_MANAGER: 'SEO_MANAGER',
  DESIGNER: 'DESIGNER',
  DEVELOPER: 'DEVELOPER',
  CUSTOM_ROLE: 'CUSTOM_ROLE',
};

export const USER_STATUSES = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
  SUSPENDED: 'suspended',
  PENDING_SETUP: 'pending_setup',
};

export const PERMISSION_GROUPS = [
  {
    id: 'studio', code: 'J', label: 'Studio operations',
    description: 'Manage private customer records, consultations and traffic reporting.',
    permissions: [
      { key: 'studio.crm', label: 'Manage client work', description: 'Read and manage enquiries, bookings, clients and private projects' },
      { key: 'studio.analytics', label: 'View analytics', description: 'View aggregate website traffic and lead totals' },
    ],
  },
  {
    id: 'blog',
    code: 'A',
    label: 'Blog Management',
    description: 'Create, edit, publish, and optimize editorial insights and blog articles.',
    permissions: [
      { key: 'blog.view', label: 'View blogs', description: 'Access blog articles and drafts' },
      { key: 'blog.create', label: 'Create blogs', description: 'Draft new blog posts' },
      { key: 'blog.edit', label: 'Edit blogs', description: 'Modify blog copy and categories' },
      { key: 'blog.delete', label: 'Delete blogs', description: 'Permanently remove blog articles' },
      { key: 'blog.publish', label: 'Publish blogs', description: 'Make blog articles publicly visible' },
      { key: 'blog.unpublish', label: 'Unpublish blogs', description: 'Revert published blogs to draft' },
      { key: 'blog.manage_seo', label: 'Manage blog SEO', description: 'Edit blog SEO titles and meta descriptions' },
    ],
  },
  {
    id: 'projects',
    code: 'B',
    label: 'Project Management',
    description: 'Manage portfolio case studies, project showcases, and publication state.',
    permissions: [
      { key: 'projects.view', label: 'View projects', description: 'View portfolio case studies and drafts' },
      { key: 'projects.create', label: 'Create projects', description: 'Add new portfolio case studies' },
      { key: 'projects.edit', label: 'Edit projects', description: 'Modify project copy, deliverables, and mockups' },
      { key: 'projects.delete', label: 'Delete projects', description: 'Permanently delete portfolio case studies' },
      { key: 'projects.publish', label: 'Publish projects', description: 'Publish case studies to the public portfolio' },
      { key: 'projects.unpublish', label: 'Unpublish projects', description: 'Move published case studies back to draft' },
    ],
  },
  {
    id: 'team',
    code: 'C',
    label: 'Team Management',
    description: 'Maintain studio team profiles, portraits, and display order.',
    permissions: [
      { key: 'team.view', label: 'View team', description: 'View studio team member profiles' },
      { key: 'team.create', label: 'Create team members', description: 'Add new team member entries' },
      { key: 'team.edit', label: 'Edit team members', description: 'Update member bios, titles, and roles' },
      { key: 'team.delete', label: 'Delete team members', description: 'Remove team member entries' },
      { key: 'team.manage_photos', label: 'Manage team photos', description: 'Assign or update portrait photos and alt text' },
      { key: 'team.change_order', label: 'Change team order', description: 'Reorder team members on the About page' },
    ],
  },
  {
    id: 'services',
    code: 'D',
    label: 'Services Management',
    description: 'Maintain agency service offerings, deliverables, and service SEO.',
    permissions: [
      { key: 'services.view', label: 'View services', description: 'View service offerings and drafts' },
      { key: 'services.create', label: 'Create services', description: 'Add new agency services' },
      { key: 'services.edit', label: 'Edit services', description: 'Update service copy, process, and deliverables' },
      { key: 'services.delete', label: 'Delete services', description: 'Remove service offerings' },
      { key: 'services.publish', label: 'Publish services', description: 'Publish or unpublish service pages' },
      { key: 'services.manage_seo', label: 'Manage service SEO', description: 'Edit service SEO titles and descriptions' },
    ],
  },
  {
    id: 'media',
    code: 'E',
    label: 'Media Management',
    description: 'Manage uploaded assets, editorial imagery, and alt descriptions.',
    permissions: [
      { key: 'media.view', label: 'View media', description: 'Browse media asset library' },
      { key: 'media.upload', label: 'Upload media', description: 'Register or upload new media assets' },
      { key: 'media.edit', label: 'Edit media', description: 'Update asset titles, categories, and alt text' },
      { key: 'media.delete', label: 'Delete media', description: 'Remove assets from the media library' },
    ],
  },
  {
    id: 'seo',
    code: 'F',
    label: 'SEO Management',
    description: 'Control global metadata, URL redirects, XML sitemaps, and robots.txt.',
    permissions: [
      { key: 'seo.view', label: 'View SEO settings', description: 'Inspect global SEO configuration' },
      { key: 'seo.edit_metadata', label: 'Edit metadata', description: 'Modify default site titles, meta descriptions, and OG tags' },
      { key: 'seo.manage_redirects', label: 'Manage redirects', description: 'Configure 301/302 URL redirects' },
      { key: 'seo.manage_sitemaps', label: 'Manage sitemaps', description: 'Configure sitemap inclusion and priorities' },
      { key: 'seo.manage_robots', label: 'Manage robots.txt', description: 'Edit crawler directives in robots.txt' },
    ],
  },
  {
    id: 'settings',
    code: 'G',
    label: 'Website Settings',
    description: 'Configure studio contact channels, branding copy, and third-party integrations.',
    permissions: [
      { key: 'settings.view', label: 'View website settings', description: 'View studio configuration and integrations' },
      { key: 'settings.edit', label: 'Edit website settings', description: 'Update studio contact info, tagline, and social links' },
      { key: 'settings.manage_integrations', label: 'Manage integrations', description: 'Configure analytics, verification, and webhooks' },
    ],
  },
  {
    id: 'users',
    code: 'H',
    label: 'User Management',
    description: 'Manage employee accounts, statuses, and individual permissions.',
    permissions: [
      { key: 'users.view', label: 'View users', description: 'View employee directory and profiles' },
      { key: 'users.create', label: 'Create users', description: 'Invite and provision employee accounts' },
      { key: 'users.edit', label: 'Edit users', description: 'Update employee details and email addresses' },
      { key: 'users.deactivate', label: 'Deactivate / suspend users', description: 'Activate, deactivate, suspend, or delete employees' },
      { key: 'users.manage_permissions', label: 'Manage user permissions', description: 'Assign employee roles and individual permissions' },
    ],
  },
  {
    id: 'security',
    code: 'I',
    label: 'Security and Audit',
    description: 'Inspect audit logs, revoke sessions, and govern privileged admin controls.',
    permissions: [
      { key: 'security.view_logs', label: 'View audit & login logs', description: 'Inspect security audit trails and login history' },
      { key: 'security.manage_sessions', label: 'Manage active sessions', description: 'Inspect and revoke active user sessions' },
      { key: 'security.manage_admins', label: 'Manage admin privileges', description: 'Restricted Super Admin privilege governance' },
    ],
  },
];

export const ALL_PERMISSIONS = PERMISSION_GROUPS.flatMap((group) =>
  group.permissions.map((perm) => perm.key),
);

export const PERMISSION_SET = new Set(ALL_PERMISSIONS);

export const PERMISSION_MAP = new Map(
  PERMISSION_GROUPS.flatMap((group) =>
    group.permissions.map((perm) => [perm.key, { ...perm, groupId: group.id, groupLabel: group.label }]),
  ),
);

export const DEFAULT_ROLE_TEMPLATES = [
  {
    key: ROLES.CONTENT_MANAGER,
    label: 'Content Manager',
    description: 'Drafts and publishes blogs, portfolio stories, and media assets.',
    permissions: [
      'blog.view',
      'blog.create',
      'blog.edit',
      'blog.publish',
      'blog.unpublish',
      'projects.view',
      'projects.create',
      'projects.edit',
      'team.view',
      'services.view',
      'media.view',
      'media.upload',
      'media.edit',
    ],
  },
  {
    key: ROLES.SEO_MANAGER,
    label: 'SEO Manager',
    description: 'Optimizes search metadata, redirects, sitemaps, robots.txt, and content SEO.',
    permissions: [
      'blog.view',
      'blog.manage_seo',
      'projects.view',
      'services.view',
      'services.manage_seo',
      'seo.view',
      'seo.edit_metadata',
      'seo.manage_redirects',
      'seo.manage_sitemaps',
      'seo.manage_robots',
    ],
  },
  {
    key: ROLES.DESIGNER,
    label: 'Designer',
    description: 'Curates visual showcases, media library assets, and team portraits.',
    permissions: [
      'projects.view',
      'projects.create',
      'projects.edit',
      'team.view',
      'team.manage_photos',
      'media.view',
      'media.upload',
      'media.edit',
    ],
  },
  {
    key: ROLES.DEVELOPER,
    label: 'Developer',
    description: 'Maintains website settings, integrations, technical SEO, and service structures.',
    permissions: [
      'projects.view',
      'projects.edit',
      'services.view',
      'services.edit',
      'media.view',
      'seo.view',
      'seo.manage_redirects',
      'seo.manage_sitemaps',
      'seo.manage_robots',
      'settings.view',
      'settings.edit',
      'settings.manage_integrations',
    ],
  },
  {
    key: ROLES.CUSTOM_ROLE,
    label: 'Custom Role',
    description: 'Blank template for tailoring bespoke permission combinations.',
    permissions: [],
  },
];

export const ROLE_LABELS = {
  [ROLES.SUPER_ADMIN]: 'Super Admin',
  [ROLES.CONTENT_MANAGER]: 'Content Manager',
  [ROLES.SEO_MANAGER]: 'SEO Manager',
  [ROLES.DESIGNER]: 'Designer',
  [ROLES.DEVELOPER]: 'Developer',
  [ROLES.CUSTOM_ROLE]: 'Custom Role',
};

export const EMPLOYEE_ROLES = [
  ROLES.CONTENT_MANAGER,
  ROLES.SEO_MANAGER,
  ROLES.DESIGNER,
  ROLES.DEVELOPER,
  ROLES.CUSTOM_ROLE,
];

export function isValidPermission(permission) {
  return typeof permission === 'string' && PERMISSION_SET.has(permission);
}

export function sanitizePermissions(permissions) {
  if (!Array.isArray(permissions)) return [];
  const unique = new Set();
  for (const perm of permissions) {
    if (isValidPermission(perm)) {
      unique.add(perm);
    }
  }
  return Array.from(unique);
}

export function computeEffectivePermissions(user) {
  if (!user || user.status !== USER_STATUSES.ACTIVE) {
    return [];
  }
  if (user.role === ROLES.SUPER_ADMIN) {
    return [...ALL_PERMISSIONS];
  }
  return sanitizePermissions(user.permissions);
}

export function userHasPermission(user, permission) {
  if (!user || user.status !== USER_STATUSES.ACTIVE) return false;
  if (user.role === ROLES.SUPER_ADMIN) return true;
  const perms = Array.isArray(user.permissions) ? user.permissions : [];
  return perms.includes(permission);
}

export function userHasAnyPermission(user, permissions) {
  return permissions.some((p) => userHasPermission(user, p));
}
