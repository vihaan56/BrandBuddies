import { SITE_CONFIG } from '../config/site';

export function toAbsoluteUrl(path = '/') {
  if (!path) return `${SITE_CONFIG.siteUrl}/`;
  if (/^https?:\/\//i.test(path)) return path;
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${SITE_CONFIG.siteUrl}${normalized === '/' ? '/' : normalized}`;
}

export function buildOrganizationSchema() {
  const sameAs = [SITE_CONFIG.instagramUrl, SITE_CONFIG.linkedinUrl].filter(
    (url) => typeof url === 'string' && /^https?:\/\//i.test(url.trim())
  );

  const schema = {
    '@type': ['Organization', 'ProfessionalService'],
    '@id': `${SITE_CONFIG.siteUrl}/#organization`,
    name: SITE_CONFIG.brandName,
    url: `${SITE_CONFIG.siteUrl}/`,
    logo: toAbsoluteUrl('/icon-512.png'),
    image: toAbsoluteUrl(SITE_CONFIG.defaultOgImage),
    description:
      'Independent digital marketing agency and website development company in India helping small businesses, startups, and growing companies build, rank, and get noticed.',
    email: SITE_CONFIG.email,
    areaServed: {
      '@type': 'Country',
      name: 'India',
    },
    knowsAbout: [
      'Website Development',
      'Website Design Services',
      'Search Engine Optimization',
      'Local SEO Services',
      'Digital Marketing',
      'Social Media Marketing',
      'Brand Strategy',
    ],
  };

  if (sameAs.length > 0) {
    schema.sameAs = sameAs;
  }

  return schema;
}

export function buildWebSiteSchema() {
  return {
    '@type': 'WebSite',
    '@id': `${SITE_CONFIG.siteUrl}/#website`,
    url: `${SITE_CONFIG.siteUrl}/`,
    name: SITE_CONFIG.brandName,
    inLanguage: 'en-IN',
    publisher: {
      '@id': `${SITE_CONFIG.siteUrl}/#organization`,
    },
  };
}

export function buildBreadcrumbSchema(items) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.label,
      item: toAbsoluteUrl(item.to),
    })),
  };
}

export function buildServiceSchema(service) {
  return {
    '@type': 'Service',
    '@id': `${toAbsoluteUrl(`/services/${service.slug}`)}#service`,
    name: service.title,
    description: service.seoDescription || service.intro,
    serviceType: service.title,
    url: toAbsoluteUrl(`/services/${service.slug}`),
    provider: {
      '@id': `${SITE_CONFIG.siteUrl}/#organization`,
    },
    areaServed: {
      '@type': 'Country',
      name: 'India',
    },
  };
}

export function buildArticleSchema(article) {
  return {
    '@type': 'Article',
    '@id': `${toAbsoluteUrl(`/insights/${article.slug}`)}#article`,
    headline: article.title,
    description: article.excerpt,
    articleSection: article.category,
    inLanguage: 'en-IN',
    image: toAbsoluteUrl(SITE_CONFIG.defaultOgImage),
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': toAbsoluteUrl(`/insights/${article.slug}`),
    },
    author: {
      '@id': `${SITE_CONFIG.siteUrl}/#organization`,
    },
    publisher: {
      '@id': `${SITE_CONFIG.siteUrl}/#organization`,
    },
  };
}

/**
 * Generates Schema.org Person entries only for team profiles with actual,
 * verified names (skipping placeholder profiles to avoid fabricated data).
 */
export function buildTeamPersonSchemas(members) {
  return members
    .filter((member) => !member.isPlaceholder && member.name)
    .map((member) => ({
      '@type': 'Person',
      name: member.name,
      jobTitle: member.role,
      description: member.bio,
      ...(member.photo ? { image: toAbsoluteUrl(member.photo) } : {}),
      worksFor: {
        '@id': `${SITE_CONFIG.siteUrl}/#organization`,
      },
    }));
}

export function composeGraphSchema(...nodes) {
  const cleaned = nodes.flat().filter(Boolean);
  if (cleaned.length === 0) return null;
  return {
    '@context': 'https://schema.org',
    '@graph': cleaned,
  };
}
