import { pageCopy, principles } from './pageCopy.js';
import { PROCESS_STAGES } from '../src/data/process.js';

export const offers = {
  consultation: 'Free consultation',
  audit: 'Free website audit',
};

export const sections = {
  ...pageCopy,
  principles,
  identity: {
    heroImage: '/images/hero-studio',
    heroAlt: 'Architectural studio interior',
    aboutImage: '/images/about-editorial',
    aboutAlt: 'Design planning and drafting materials',
    darkLogo: '',
    lightLogo: '',
    showPreloader: false,
    showWhatsApp: true,
    consultation: true,
    audit: true,
    budgetRanges: 'Under ₹15,000\n₹15,000 – ₹30,000\n₹30,000 – ₹75,000\n₹75,000+\nTo be discussed',
    combinedOffer: 'Website and marketing package',
    auditLabel: 'Request a free audit',
    ctaEyebrow: 'New collaborations',
    intro:
      'We help startups and small businesses attract customers through custom websites, SEO and digital marketing.',
    consultationLabel: 'Get a Free Consultation',
    workLabel: 'Explore Our Work',
    auditTitle: 'What’s holding your website back?',
    auditCopy:
      'Share your website for a free review of mobile usability, search visibility and the steps visitors take to contact you.',
    ctaTitle: 'Ready to grow your business?',
    ctaCopy: 'Tell us about your goals and the customers you want to reach.',
    ctaLabel: 'Start your project',
    footer:
      'An independent digital marketing and website development studio for startups and small businesses.',
    homeLink: 'Home',
    aboutLink: 'About',
    servicesLink: 'Services',
    workLink: 'Work',
    insightsLink: 'Insights',
    contactLink: 'Contact',
    showAbout: true,
    showServices: true,
    showWork: true,
    showProcess: true,
    showInsights: true,
    packagesTitle: 'Choose a starting point',
    reviewsTitle: 'In our clients’ words',
    faqTitle: 'Frequently asked questions',
    packageNote: 'Advertising spend, hosting and third-party fees are quoted separately.',
    privacy:
      'We use these details to respond to your enquiry and manage your project. Email us to request correction or deletion.',
  },
  process: PROCESS_STAGES,
  faq: [
    {
      question: 'What do I need to start a website project?',
      answer:
        'Tell us what your business does, who you want to reach and what visitors should do next. Share any existing website, logo and examples you like.',
      published: true,
    },
    {
      question: 'Can you improve my existing website?',
      answer:
        'Yes. Share the current address and your goals. We can review where visitors get stuck and recommend focused changes or a rebuild.',
      published: true,
    },
    {
      question: 'How will we measure progress?',
      answer:
        'We agree on a goal before work begins. Depending on your business, we can track enquiries, bookings, purchases or search visits.',
      published: true,
    },
  ],
  packages: [],
  testimonials: [],
  results: [],
  availability: [],
};

export const templates = {
  principles: { title: '', body: '' },
  packages: {
    name: '',
    startingPrice: '',
    billing: 'One-time',
    audience: '',
    inclusions: '',
    exclusions: '',
    recommended: false,
    published: false,
  },
  testimonials: { name: '', company: '', quote: '', photo: '', approved: false, published: false },
  results: {
    projectSlug: '',
    metric: '',
    timeframe: '',
    explanation: '',
    approved: false,
    published: false,
  },
  faq: { question: '', answer: '', published: false },
  process: { step: '', title: '', subtitle: '', detail: '' },
  availability: { start: '' },
};

export const stages = ['New', 'Contacted', 'Proposal sent', 'Won', 'Lost', 'Archived'];
export const privateTemplates = {
  clients: { name: '', company: '', email: '', phone: '', notes: '' },
  assignments: { name: '', clientId: '', phase: 'Planned', dueDate: '', fee: '', notes: '' },
};
