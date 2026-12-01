export const SERVICES = [
  {
    number: '01',
    slug: 'website-development',
    title: 'Website Development',
    shortTitle: 'Website Development',
    summary:
      'Custom business websites, landing pages, portfolio websites, e-commerce and responsive experiences.',
    intro:
      'We engineer fast, custom-designed websites tailored to your brand identity and customer journey — never cookie-cutter templates.',
    deliverables: [
      'Custom business & corporate websites',
      'High-conversion campaign landing pages',
      'Editorial portfolio & architectural showcases',
      'Modern e-commerce storefronts & checkout flows',
      'Responsive mobile-first UI & accessibility compliance',
      'Performance optimization & clean semantic markup',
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
  },
  {
    number: '02',
    slug: 'digital-marketing',
    title: 'Digital Marketing',
    shortTitle: 'Digital Marketing',
    summary:
      'Social media strategy, content management, campaigns and digital advertising.',
    intro:
      'Structured campaigns and editorial content systems designed to put your business consistently in front of the audience that matters.',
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
  },
  {
    number: '03',
    slug: 'seo',
    title: 'Search Engine Optimization',
    shortTitle: 'Search Engine Optimization',
    summary:
      'Technical SEO, on-page SEO, keyword research and local SEO.',
    intro:
      'Foundational search engineering that helps search engines understand your expertise and connects high-intent local and regional customers to your business.',
    deliverables: [
      'Technical site crawlability, speed & Core Web Vitals audit',
      'On-page semantic heading & metadata architecture',
      'Search intent & keyword opportunity mapping',
      'Local SEO & Google Business Profile optimization',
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
  },
  {
    number: '04',
    slug: 'branding-creative-strategy',
    title: 'Branding & Creative Strategy',
    shortTitle: 'Branding & Creative Strategy',
    summary:
      'Brand identity, creative design, visual communication and marketing strategy.',
    intro:
      'Cohesive brand systems that transform small and growing businesses into memorable, confident category contenders.',
    deliverables: [
      'Visual identity systems & typography hierarchy',
      'Colour palettes, art direction & layout rules',
      'Brand voice, tagline & positioning framework',
      'Digital & print-ready brand guidelines',
      'Social & pitch deck visual templates',
      'Go-to-market creative strategy',
    ],
    process: [
      'Founder discovery & market positioning workshop',
      'Creative territories & typographic exploration',
      'Identity system refinement & real-world stress testing',
      'Comprehensive brand kit & rollout guidance',
    ],
    businessValue:
      'Ensures every customer touchpoint — from your website to your Instagram feed and proposals — speaks with one unmistakable, trustworthy voice.',
    technologies: ['Figma', 'Brand Systems', 'Typography Direction', 'Editorial Art Direction'],
  },
];

export function getServiceBySlug(slug) {
  return SERVICES.find((s) => s.slug === slug);
}
