import { usePublicContent } from '../PublicContent';
import { useEffect } from 'react';
import { toAbsoluteUrl } from '../utils/seoSchema';

function upsertMeta(selector, attrs) {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement('meta');
    document.head.appendChild(el);
  }
  Object.entries(attrs).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') {
      el.setAttribute(k, v);
    }
  });
}

export default function SeoHead({
  title,
  rawTitle = false,
  description,
  path = '/',
  type = 'website',
  image,
  imageAlt = 'Brand Buddies — Digital Marketing and Website Development Studio in India',
  noIndex = false,
  structuredData = null,
}) {
  const { SITE_CONFIG, seo, metadata } = usePublicContent();
  const fullTitle = rawTitle
    ? title?.replaceAll('Brand Buddies', () => SITE_CONFIG.brandName)
    : title
      ? (seo?.titleTemplate?.includes('%s')
          ? seo.titleTemplate
          : `%s | ${SITE_CONFIG.brandName}`
        ).replace('%s', () => title)
      : `${SITE_CONFIG.brandName} — Digital Marketing & Website Development Agency India`;

  const serializedLd = structuredData ? JSON.stringify(structuredData) : '';

  if (metadata) Object.assign(metadata, {
    fullTitle, description, type, noIndex, structuredData,
    canonical: toAbsoluteUrl(path), image: toAbsoluteUrl(image || SITE_CONFIG.defaultOgImage),
    imageAlt, brand: SITE_CONFIG.brandName, verification: SITE_CONFIG.gscVerification,
  });

  useEffect(() => {
    document.documentElement.lang = 'en';
    document.title = fullTitle;

    const absoluteImage = toAbsoluteUrl(image || SITE_CONFIG.defaultOgImage);
    const canonicalUrl = toAbsoluteUrl(path);

    upsertMeta('meta[name="description"]', { name: 'description', content: description });
    upsertMeta('meta[name="robots"]', {
      name: 'robots',
      content: noIndex ? 'noindex, nofollow' : 'index, follow',
    });

    upsertMeta('meta[property="og:title"]', { property: 'og:title', content: fullTitle });
    upsertMeta('meta[property="og:description"]', {
      property: 'og:description',
      content: description,
    });
    upsertMeta('meta[property="og:type"]', { property: 'og:type', content: type });
    upsertMeta('meta[property="og:site_name"]', {
      property: 'og:site_name',
      content: SITE_CONFIG.brandName,
    });
    upsertMeta('meta[property="og:locale"]', { property: 'og:locale', content: 'en_IN' });
    upsertMeta('meta[property="og:image"]', { property: 'og:image', content: absoluteImage });
    upsertMeta('meta[property="og:image:alt"]', { property: 'og:image:alt', content: imageAlt });

    upsertMeta('meta[name="twitter:card"]', {
      name: 'twitter:card',
      content: 'summary_large_image',
    });
    upsertMeta('meta[name="twitter:title"]', { name: 'twitter:title', content: fullTitle });
    upsertMeta('meta[name="twitter:description"]', {
      name: 'twitter:description',
      content: description,
    });
    upsertMeta('meta[name="twitter:image"]', { name: 'twitter:image', content: absoluteImage });
    upsertMeta('meta[name="twitter:image:alt"]', { name: 'twitter:image:alt', content: imageAlt });

    // Canonical & Open Graph URL (omitted on noIndex error pages)
    const existingCanonical = document.head.querySelector('link[rel="canonical"]');
    if (!noIndex && SITE_CONFIG.siteUrl) {
      if (existingCanonical) {
        existingCanonical.setAttribute('href', canonicalUrl);
      } else {
        const link = document.createElement('link');
        link.setAttribute('rel', 'canonical');
        link.setAttribute('href', canonicalUrl);
        document.head.appendChild(link);
      }
      upsertMeta('meta[property="og:url"]', { property: 'og:url', content: canonicalUrl });
    } else {
      if (existingCanonical) existingCanonical.remove();
      const existingOgUrl = document.head.querySelector('meta[property="og:url"]');
      if (existingOgUrl) existingOgUrl.remove();
    }

    // Google Search Console verification tag (only when configured)
    if (SITE_CONFIG.gscVerification) {
      upsertMeta('meta[name="google-site-verification"]', {
        name: 'google-site-verification',
        content: SITE_CONFIG.gscVerification,
      });
    }

    if (!SITE_CONFIG.gscVerification)
      document.querySelector('meta[name="google-site-verification"]')?.remove();

    // Structured data JSON-LD
    const existingLd = document.getElementById('bb-jsonld');
    if (serializedLd) {
      const script = existingLd || document.createElement('script');
      script.id = 'bb-jsonld';
      script.type = 'application/ld+json';
      script.textContent = serializedLd;
      if (!existingLd) document.head.appendChild(script);
    } else if (existingLd) {
      existingLd.remove();
    }
  }, [fullTitle, description, path, type, image, imageAlt, noIndex, serializedLd, SITE_CONFIG]);

  return null;
}
