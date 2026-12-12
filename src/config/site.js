export const SITE_CONFIG = {
  brandName: 'Brand Buddies',
  tagline: 'Build. Grow. Get Noticed.',
  headline: 'WEB DEVELOPMENT, SEO & DIGITAL BRAND GROWTH.',
  location: 'India',
  teamStructure: 'Independent Digital Marketing & Website Development Studio',
  email: 'hello.brandbuddies@gmail.com',
  // Production canonical domain (override via VITE_SITE_URL when custom domain is connected)
  siteUrl: (import.meta.env.VITE_SITE_URL || 'https://brand-buddies-six.vercel.app').replace(/\/$/, ''),
  defaultOgImage: '/images/hero-studio-1400.jpg',
  contactEndpoint: import.meta.env.VITE_CONTACT_ENDPOINT || '/api/contact',
  whatsappNumber: (import.meta.env.VITE_WHATSAPP_NUMBER || '').replace(/[^\d]/g, ''),
  phoneDisplay: import.meta.env.VITE_PHONE_DISPLAY || 'Phone / WhatsApp Pending Configuration',
  instagramUrl: (import.meta.env.VITE_INSTAGRAM_URL || '').trim(),
  linkedinUrl: (import.meta.env.VITE_LINKEDIN_URL || '').trim(),
  gaMeasurementId: import.meta.env.VITE_GA_MEASUREMENT_ID || '',
  gscVerification: import.meta.env.VITE_GSC_VERIFICATION || '',
};

export function getWhatsAppHref(message = 'Hello Brand Buddies, I would like to discuss a new project.') {
  if (!SITE_CONFIG.whatsappNumber) return null;
  return `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
