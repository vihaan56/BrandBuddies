export const SERVICES = [
  {
    number: '01',
    slug: 'website-development',
    title: 'Website Development',
    shortTitle: 'Website Development',
    seoTitle: 'Website Development Company India | Custom Web Design',
    seoDescription:
      'Custom business website development and professional website design in India for startups, small businesses, and growing companies by Brand Buddies.',
    summary:
      'Custom business websites, landing pages, portfolio websites, e-commerce and responsive experiences built for speed and conversion.',
    intro:
      'As a dedicated website development company in India, we engineer fast, custom-designed websites tailored to your brand identity and customer journey — never cookie-cutter templates.',
    deliverables: [
      'Custom business & corporate websites',
      'Website development for startups & growing companies',
      'High-conversion campaign landing pages',
      'Editorial portfolio & architectural showcases',
      'Modern e-commerce storefronts & checkout flows',
      'Responsive mobile-first UI, Core Web Vitals & semantic HTML5',
    ],
    process: [
      'Information architecture & wireframe mapping',
      'Bespoke monochrome or brand-calibrated UI design',
      'Component-driven React / modern frontend engineering',
      'Cross-device QA, speed tuning, and deployment',
    ],
    businessValue:
      'Gives prospective clients an immediate, credible impression of your business quality while guiding visitors smoothly toward enquiries, bookings, or purchases.',
    technologies: ['React', 'Vite', 'Tailwind CSS', 'GSAP', 'Semantic HTML5', 'Vercel'],
    relatedProjects: ['kora-dining', 'aranya-estates', 'verve-advisory'],
    relatedInsights: [
      'why-minimalist-web-architecture-converts',
      'aligning-campaigns-with-landing-page-strategy',
    ],
  },
  {
    number: '02',
    slug: 'digital-marketing',
    title: 'Digital Marketing',
    shortTitle: 'Digital Marketing',
    seoTitle: 'Digital Marketing & Social Media Marketing Agency India',
    seoDescription:
      'Targeted digital marketing services and social media marketing agency support in India for startups and growing businesses seeking measurable online brand growth.',
    summary:
      'Social media marketing, content management, performance campaigns and digital advertising aligned with your website.',
    intro:
      'Our digital marketing services and social media marketing agency workflows pair structured campaigns with editorial content systems to put your business consistently in front of high-intent buyers in India.',
    deliverables: [
      'Social media channel positioning & content pillars',
      'Monthly content calendars & creative direction',
      'Performance campaign setup & audience targeting',
      'Ad creative copywriting & visual system templates',
      'Landing page alignment for paid traffic',
      'Clear monthly reporting & iterative refinement',
    ],
    process: [
      'Audience, competitor & channel audit',
      'Campaign messaging & creative direction',
      'Controlled launch, creative testing & pacing',
      'Transparent metrics review & continuous optimization',
    ],
    businessValue:
      'Eliminates guesswork from your digital outreach by pairing disciplined creative storytelling with measurable campaign execution — without empty vanity promises.',
    technologies: ['Meta Ads Manager', 'Google Ads', 'GA4 Events', 'Editorial Systems'],
    relatedProjects: ['maison-velour', 'kora-dining'],
    relatedInsights: [
      'aligning-campaigns-with-landing-page-strategy',
      'technical-seo-foundations-before-scaling-ads',
    ],
  },
  {
    number: '03',
    slug: 'seo',
    title: 'Search Engine Optimization',
    shortTitle: 'Search Engine Optimization',
    seoTitle: 'SEO Services India | SEO Agency for Small Businesses',
    seoDescription:
      'Technical SEO, on-page optimization, and local SEO services in India by Brand Buddies — helping small businesses and startups strengthen organic search visibility.',
    summary:
      'Technical SEO, on-page SEO, keyword research and local SEO services for durable search discoverability.',
    intro:
      'Our SEO services in India provide foundational search engineering that helps Google understand your expertise and connects high-intent local and national customers to your business.',
    deliverables: [
      'Technical site crawlability, speed & Core Web Vitals audit',
      'On-page semantic heading & metadata architecture',
      'Search intent & keyword opportunity mapping',
      'Local SEO services & Google Business Profile optimization',
      'Structured data (Schema.org JSON-LD) implementation',
      'XML sitemaps, canonical hygiene & Search Console setup',
    ],
    process: [
      'Technical crawl & indexation baseline audit',
      'Keyword & local intent prioritization',
      'On-page content, schema & speed implementation',
      'Search Console monitoring & iterative content expansion',
    ],
    businessValue:
      'Builds durable organic discoverability over time by fixing technical bottlenecks and aligning your pages with what real customers search for. Note: ethical SEO improves visibility foundations and never guarantees specific Google rankings.',
    technologies: ['Schema.org JSON-LD', 'Google Search Console', 'GA4', 'Core Web Vitals'],
    relatedProjects: ['kora-dining', 'maison-velour', 'verve-advisory'],
    relatedInsights: [
      'technical-seo-foundations-before-scaling-ads',
      'why-minimalist-web-architecture-converts',
    ],
  },
  {
    number: '04',
    slug: 'branding-creative-strategy',
    title: 'Branding & Creative Strategy',
    shortTitle: 'Branding & Creative Strategy',
    seoTitle: 'Branding & Creative Strategy for Online Brand Growth',
    seoDescription:
      'Visual identity systems, editorial website design services, and creative strategy for startups and small businesses pursuing sustainable online brand growth.',
    summary:
      'Brand identity, creative design, visual communication and marketing strategy for online brand growth.',
    intro:
      'Cohesive brand systems and strategic positioning that transform small businesses and startups into memorable, confident category contenders.',
    deliverables: [
      'Visual identity systems & typography hierarchy',
      'Colour palettes, art direction & layout rules',
      'Brand voice, tagline & positioning framework',
      'Digital & print-ready brand guidelines',
      'Social & pitch deck visual templates',
      'Go-to-market creative strategy',
    ],
    process: [
      'Brand discovery & market positioning workshop',
      'Creative territories & typographic exploration',
      'Identity system refinement & real-world stress testing',
      'Comprehensive brand kit & rollout guidance',
    ],
    businessValue:
      'Ensures every customer touchpoint — from your website to your Instagram feed and proposals — speaks with one unmistakable, trustworthy voice.',
    technologies: ['Figma', 'Brand Systems', 'Typography Direction', 'Editorial Art Direction'],
    relatedProjects: ['maison-velour', 'aranya-estates'],
    relatedInsights: [
      'cohesive-visual-identity-for-growing-brands',
      'why-minimalist-web-architecture-converts',
    ],
  },
];

export function getServiceBySlug(slug) {
  return SERVICES.find((s) => s.slug === slug);
}
