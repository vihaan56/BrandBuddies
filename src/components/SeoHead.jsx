import { useEffect } from 'react';
import { SITE_CONFIG } from '../config/site';

function upsertMeta(selector, attrs) {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement('meta');
    document.head.appendChild(el);
  }
  Object.entries(attrs).forEach(([k, v]) => {
    if (v) el.setAttribute(k, v);
  });
}

export default function SeoHead({
  title,
  description,
  path = '/',
  type = 'website',
  structuredData = null,
}) {
  const fullTitle = title
    ? `${title} | ${SITE_CONFIG.brandName}`
    : `${SITE_CONFIG.brandName} — Independent Digital Creative Studio`;

  useEffect(() => {
    document.title = fullTitle;

    upsertMeta('meta[name="description"]', { name: 'description', content: description });
    upsertMeta('meta[property="og:title"]', { property: 'og:title', content: fullTitle });
    upsertMeta('meta[property="og:description"]', { property: 'og:description', content: description });
    upsertMeta('meta[property="og:type"]', { property: 'og:type', content: type });

    // Canonical & Open Graph URL when production domain is configured
    const existingCanonical = document.head.querySelector('link[rel="canonical"]');
    if (SITE_CONFIG.siteUrl) {
      const canonicalUrl = `${SITE_CONFIG.siteUrl}${path === '/' ? '' : path}`;
      if (existingCanonical) {
        existingCanonical.setAttribute('href', canonicalUrl);
      } else {
        const link = document.createElement('link');
        link.setAttribute('rel', 'canonical');
        link.setAttribute('href', canonicalUrl);
        document.head.appendChild(link);
      }
      upsertMeta('meta[property="og:url"]', { property: 'og:url', content: canonicalUrl });
    } else if (existingCanonical) {
      existingCanonical.remove();
    }

    // Google Search Console verification tag (only when configured)
    if (SITE_CONFIG.gscVerification) {
      upsertMeta('meta[name="google-site-verification"]', {
        name: 'google-site-verification',
        content: SITE_CONFIG.gscVerification,
      });
    }

    // Google Analytics 4 script injection (only when configured)
    if (SITE_CONFIG.gaMeasurementId && !document.getElementById('bb-ga4-script')) {
      const script = document.createElement('script');
      script.id = 'bb-ga4-script';
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(SITE_CONFIG.gaMeasurementId)}`;
      document.head.appendChild(script);

      const inline = document.createElement('script');
      inline.id = 'bb-ga4-init';
      inline.textContent = `window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${SITE_CONFIG.gaMeasurementId}');`;
      document.head.appendChild(inline);
    }

    // Structured data JSON-LD
    const existingLd = document.getElementById('bb-jsonld');
    if (structuredData) {
      const script = existingLd || document.createElement('script');
      script.id = 'bb-jsonld';
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify(structuredData);
      if (!existingLd) document.head.appendChild(script);
    } else if (existingLd) {
      existingLd.remove();
    }
  }, [fullTitle, description, path, type, structuredData]);

  return null;
}
