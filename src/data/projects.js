export const PROJECT_CATEGORIES = [
  'All',
  'Restaurant Websites',
  'Beauty & Salon Websites',
  'Real Estate Websites',
  'Business Websites',
];

export const PROJECTS = [
  {
    slug: 'richa-makeovers',
    title: 'Richa Makeovers',
    category: 'Beauty & Salon Websites',
    statusLabel: 'Live website',
    location: 'Agra, India',
    year: '',
    seoTitle: 'Richa Makeovers | Bridal Makeup Website in Agra',
    seoDescription: 'Explore the Richa Makeovers website for an Agra makeup artist, from the bridal look gallery and pricing to mobile booking enquiries.',
    imageBase: '/images/richa-makeovers.jpg',
    imageAlt: 'Bridal makeup and traditional jewellery featured on the Richa Makeovers homepage',
    summary: 'Brides in Agra can browse makeup looks, compare packages and ask about their wedding date from one mobile-friendly website.',
    serviceSlugs: ['website-development'],
    objectives: [
      'Help brides find a look by browsing real examples of the artist’s work.',
      'Make prices and services easy to compare on a phone.',
      'Give visitors a clear next step when they are ready to ask about availability.',
    ],
    servicesDelivered: ['Responsive website design', 'Makeup portfolio and pricing pages', 'Booking enquiry flow'],
    technologies: ['React', 'Vite', 'Responsive images'],
    mockup: {
      liveUrl: 'https://www.richamakeovers.com/',
      brandMark: 'Richa Makeovers',
      navItems: ['Bridal', 'Portfolio', 'Prices', 'Contact'],
      heroEyebrow: 'BRIDAL MAKEUP · AGRA',
      heroTitle: 'Find your wedding look.',
      heroCta: 'Check availability',
      highlights: [{ label: 'Portfolio', value: 'Bridal looks' }, { label: 'Bookings', value: 'Enquire by date' }],
    },
  },
  {
    slug: 'kora-dining',
    title: 'Kora Dining',
    seoTitle: 'Kora Dining — Restaurant Website Design & Local SEO Concept',
    seoDescription:
      'Concept case study for Kora Dining: custom restaurant website design, mobile tasting menu UX, and local SEO architecture by Brand Buddies India.',
    category: 'Restaurant Websites',
    statusLabel: 'Concept Showcase',
    year: 'Concept Study',
    location: 'Hospitality Concept — India',
    imageBase: '/images/portfolio-restaurant',
    imageAlt:
      'Monochrome editorial photograph of an intimate contemporary dining room with minimalist seating and pendant lighting',
    summary:
      'An atmospheric digital flagship and reservation showcase designed for an ingredient-driven contemporary dining concept.',
    serviceSlugs: ['website-development', 'seo', 'branding-creative-strategy'],
    objectives: [
      'Translate the quiet, tactile atmosphere of an intimate dining room into a distraction-free web experience.',
      'Make seasonal tasting menus readable on mobile without relying on slow PDF downloads.',
      'Provide a clear path to table enquiries, private dining requests, and local map discovery.',
    ],
    servicesDelivered: [
      'Editorial UI/UX & Art Direction',
      'Custom Responsive Web Development',
      'Local SEO & Restaurant Schema Architecture',
      'Menu Typography & Digital Brand Guidelines',
    ],
    technologies: ['React', 'Tailwind CSS', 'GSAP', 'Schema.org Restaurant', 'Responsive WebP'],
    mockup: {
      brandMark: 'KORA',
      navItems: ['Menus', 'Philosophy', 'Private Dining', 'Reserve'],
      heroEyebrow: 'SEASONAL TASTING ROOM',
      heroTitle: 'Fire, grain, and quiet hospitality.',
      heroCta: 'Request a Table',
      highlights: [
        { label: 'Course Format', value: '7-Course Evening Tasting' },
        { label: 'Accessibility', value: 'HTML Menu + Local Schema' },
      ],
    },
  },
  {
    slug: 'maison-velour',
    title: 'Maison Velour',
    seoTitle: 'Maison Velour — Salon Website Design & Local SEO Concept',
    seoDescription:
      'Concept case study for Maison Velour: beauty salon website design, service tier UX, and local SEO optimization by Brand Buddies India.',
    category: 'Beauty & Salon Websites',
    statusLabel: 'Concept Showcase',
    year: 'Concept Study',
    location: 'Atelier Concept — India',
    imageBase: '/images/portfolio-salon',
    imageAlt:
      'Monochrome architectural photograph of a serene luxury hair and beauty salon with stone counters and arched mirrors',
    summary:
      'A refined service menu and appointment journey crafted for a modern botanical hair studio and skin care atelier.',
    serviceSlugs: ['branding-creative-strategy', 'website-development', 'seo', 'digital-marketing'],
    objectives: [
      'Elevate perceived brand value above cluttered directory listings through calm editorial restraint.',
      'Structure complex hair, colour, and ritual treatments into scannable tiers with transparent durations.',
      'Reduce friction for first-time appointment enquiries on mobile devices.',
    ],
    servicesDelivered: [
      'Brand Positioning & Visual Identity System',
      'Website Design & Custom Frontend Build',
      'On-Page & Local Search Optimization',
      'Instagram Aesthetic Launch Framework',
    ],
    technologies: ['React', 'Vite', 'Motion', 'Tailwind CSS', 'LocalBusiness Schema'],
    mockup: {
      brandMark: 'MAISON VELOUR',
      navItems: ['Rituals', 'Stylists', 'Journal', 'Book'],
      heroEyebrow: 'HAIR & BOTANICAL ATELIER',
      heroTitle: 'Considered care for hair and skin.',
      heroCta: 'Book Consultation',
      highlights: [
        { label: 'Service Index', value: 'Curated Treatment Menu' },
        { label: 'Mobile Flow', value: 'Two-Tap Booking Enquiry' },
      ],
    },
  },
  {
    slug: 'aranya-estates',
    title: 'Aranya Estates',
    seoTitle: 'Aranya Estates — Real Estate Website Design Concept',
    seoDescription:
      'Concept case study for Aranya Estates: bespoke real estate website development, architectural property showcase, and lead capture by Brand Buddies.',
    category: 'Real Estate Websites',
    statusLabel: 'Concept Showcase',
    year: 'Concept Study',
    location: 'Residential Architecture Concept — India',
    imageBase: '/images/portfolio-realestate',
    imageAlt:
      'Black and white architectural photograph of a modern cantilevered concrete villa with glass walls and reflecting pool',
    summary:
      'An architectural property showcase and private viewing portal built for boutique luxury residences.',
    serviceSlugs: ['website-development', 'branding-creative-strategy', 'digital-marketing'],
    objectives: [
      'Present architectural floor plans, spatial photography, and material specifications with gallery-grade clarity.',
      'Replace generic property portal templates with a high-trust private viewing enquiry flow.',
      'Support fast image loading on cellular networks without compromising visual sharpness.',
    ],
    servicesDelivered: [
      'Digital Brand Direction & Copywriting',
      'Custom Property Showcase Architecture',
      'Interactive Residence & Floor-Plan Layout',
      'Lead-Capture Integration & Analytics Tagging',
    ],
    technologies: ['React', 'GSAP ScrollTrigger', 'Tailwind CSS', 'Lazy Responsive Media'],
    mockup: {
      brandMark: 'ARANYA',
      navItems: ['Residences', 'Architecture', 'Location', 'Private Viewing'],
      heroEyebrow: 'LIMITED COLLECTION — 12 VILLAS',
      heroTitle: 'Architecture shaped by light and stone.',
      heroCta: 'Schedule Viewing',
      highlights: [
        { label: 'Dossier', value: 'Interactive Spec Sheet' },
        { label: 'Enquiries', value: 'Private Concierge Form' },
      ],
    },
  },
  {
    slug: 'verve-advisory',
    title: 'Verve Advisory',
    seoTitle: 'Verve Advisory — Business Website Development Concept',
    seoDescription:
      'Concept case study for Verve Advisory: corporate B2B business website development, editorial insights architecture, and technical SEO by Brand Buddies.',
    category: 'Business Websites',
    statusLabel: 'Concept Showcase',
    year: 'Concept Study',
    location: 'B2B Advisory Concept — India',
    imageBase: '/images/portfolio-business',
    imageAlt:
      'High-contrast monochrome architectural photograph of a modern corporate atrium with a geometric staircase',
    summary:
      'A crisp, authoritative corporate web platform and editorial insights hub for an independent SMB advisory practice.',
    serviceSlugs: ['website-development', 'seo', 'digital-marketing', 'branding-creative-strategy'],
    objectives: [
      'Establish instant executive credibility for an emerging B2B consultancy competing against legacy firms.',
      'Organize practice areas, founder viewpoints, and downloadable briefs with Swiss typographic precision.',
      'Build an SEO-ready insights architecture for long-term organic authority.',
    ],
    servicesDelivered: [
      'Corporate Identity & Typographic System',
      'Multi-Page Web Engineering',
      'Technical SEO & Insights Publishing Structure',
      'LinkedIn Creative & Content Strategy',
    ],
    technologies: ['React', 'React Router', 'Tailwind CSS', 'Semantic HTML', 'Vercel'],
    mockup: {
      brandMark: 'VERVE',
      navItems: ['Practice', 'Approach', 'Briefings', 'Contact'],
      heroEyebrow: 'INDEPENDENT BUSINESS ADVISORY',
      heroTitle: 'Clarity for complex growth decisions.',
      heroCta: 'Request Briefing',
      highlights: [
        { label: 'Authority', value: 'Editorial Briefing Library' },
        { label: 'Structure', value: 'Clean Practice Matrix' },
      ],
    },
  },
];

export function getProjectBySlug(slug) {
  return PROJECTS.find((p) => p.slug === slug);
}
