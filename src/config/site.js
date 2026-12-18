import { siteOrigin } from '../../shared/siteOrigin.js';

export const SITE_CONFIG = {
  brandName: 'Brand Buddies',
  tagline: 'Build. Grow. Get Noticed.',
  headline: 'We Build Websites & Marketing Campaigns That Grow Your Business.',
  location: 'India',
  teamStructure: 'Independent Digital Marketing & Website Development Studio',
  email: 'hello.brandbuddies@gmail.com',
  // Production canonical domain (override via VITE_SITE_URL when custom domain is connected)
  siteUrl: siteOrigin(import.meta.env.VITE_SITE_URL),
  defaultOgImage: '/images/hero-studio-1400.jpg',
  contactEndpoint: import.meta.env.VITE_CONTACT_ENDPOINT || '/api/contact',
  whatsappNumber: (import.meta.env.VITE_WHATSAPP_NUMBER || '').replace(/[^\d]/g, ''),
  phoneDisplay: import.meta.env.VITE_PHONE_DISPLAY || '',
  instagramUrl: (import.meta.env.VITE_INSTAGRAM_URL || 'https://www.instagram.com/brandbuddies.co/').trim(),
  linkedinUrl: (import.meta.env.VITE_LINKEDIN_URL || 'https://www.linkedin.com/in/brandbuddies-solutions-233585453/').trim(),
  facebookUrl: 'https://www.facebook.com/profile.php?id=61597221099963',
  gaMeasurementId: import.meta.env.VITE_GA_MEASUREMENT_ID || '',
  gscVerification: import.meta.env.VITE_GSC_VERIFICATION || '',
};

export function getWhatsAppHref(message, site = SITE_CONFIG) {
  if (!site.whatsappNumber) return null;
  return `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(message || `Hello ${site.brandName}, I would like to discuss a new project.`)}`;
}
