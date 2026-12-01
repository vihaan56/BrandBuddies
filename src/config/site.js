export const SITE_CONFIG = {
  brandName: 'Brand Buddies',
  tagline: 'Build. Grow. Get Noticed.',
  headline: 'WE MAKE BRANDS IMPOSSIBLE TO IGNORE.',
  location: 'India',
  teamStructure: 'Four-Founder Independent Digital Creative Agency',
  email: 'hello.brandbuddies@gmail.com',
  // Configurable via environment variables for production deployment
  siteUrl: (import.meta.env.VITE_SITE_URL || '').replace(/\/$/, ''),
  contactEndpoint: import.meta.env.VITE_CONTACT_ENDPOINT || '/api/contact',
  whatsappNumber: (import.meta.env.VITE_WHATSAPP_NUMBER || '').replace(/[^\d]/g, ''),
  phoneDisplay: import.meta.env.VITE_PHONE_DISPLAY || 'Phone / WhatsApp Pending Configuration',
  instagramUrl: import.meta.env.VITE_INSTAGRAM_URL || '',
  linkedinUrl: import.meta.env.VITE_LINKEDIN_URL || '',
  gaMeasurementId: import.meta.env.VITE_GA_MEASUREMENT_ID || '',
  gscVerification: import.meta.env.VITE_GSC_VERIFICATION || '',
};

export function getWhatsAppHref(message = 'Hello Brand Buddies, I would like to discuss a new project.') {
  if (!SITE_CONFIG.whatsappNumber) return null;
  return `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
