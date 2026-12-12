export const INSIGHTS = [
  {
    slug: 'why-minimalist-web-architecture-converts',
    category: 'Website Development',
    readTime: '4 min read',
    publishedLabel: 'Studio Essay 01',
    title: 'Why Minimalist Web Architecture Outperforms Cluttered Templates',
    seoTitle: 'Why Minimalist Web Architecture Converts Better',
    seoDescription:
      'Learn how clean website design, typography hierarchy, and fast page load speeds earn trust and improve conversions for small businesses and startups.',
    relatedServiceSlug: 'website-development',
    relatedProjectSlugs: ['kora-dining', 'verve-advisory'],
    excerpt:
      'How generous whitespace, clear typographic hierarchy, and purposeful page speed earn trust faster for small and growing businesses.',
    body: [
      'Most small and medium-sized businesses assume a website needs more badges, sliders, and popups to look established. In practice, visual noise creates hesitation—especially on mobile screens where attention is scarce.',
      'An editorial layout strips away everything that does not serve the visitor’s decision. When your headline states what you do clearly, your imagery reflects genuine quality, and your navigation presents four or five unmistakable paths, prospective clients spend their energy evaluating your offer rather than decoding your interface.',
      'Beyond aesthetics, minimalist architecture directly improves technical performance. Fewer third-party scripts, crisp semantic HTML, and properly sized images lead to faster first paints, lower bounce rates, and cleaner indexing for search engines.',
    ],
  },
  {
    slug: 'technical-seo-foundations-before-scaling-ads',
    category: 'SEO',
    readTime: '5 min read',
    publishedLabel: 'Studio Essay 02',
    title: 'Technical SEO Foundations Every Growing Business Needs Before Scaling Ads',
    seoTitle: 'Technical SEO Foundations Before Scaling Paid Ads',
    seoDescription:
      'Why fixing technical SEO, heading structure, local search signals, and Core Web Vitals before launching digital ads protects your marketing budget.',
    relatedServiceSlug: 'seo',
    relatedProjectSlugs: ['maison-velour', 'kora-dining'],
    excerpt:
      'Paid traffic amplifies whatever landing experience you send it to. Fixing site structure, local signals, and Core Web Vitals first protects your budget.',
    body: [
      'Running digital advertising into a slow, poorly structured website is like inviting guests into a storefront with unmarked doors. Even strong ad creative underperforms when the destination page takes seconds to render or lacks clear local context.',
      'Before scaling ad spend, ensure your site has unique page titles and meta descriptions, a single logical H1 per route, clean canonical URLs, descriptive alt text, and structured Schema.org data describing your business and services.',
      'Ethical SEO is never about overnight ranking guarantees. It is the disciplined engineering of speed, clarity, and search-intent relevance so both users and search engines understand exactly who you serve.',
    ],
  },
  {
    slug: 'cohesive-visual-identity-for-growing-brands',
    category: 'Branding',
    readTime: '4 min read',
    publishedLabel: 'Studio Essay 03',
    title: 'Building a Cohesive Visual Identity Without Overcomplicating Your Brand',
    seoTitle: 'Cohesive Visual Identity for Startups & Growing Brands',
    seoDescription:
      'How disciplined typography, a restrained colour palette, and consistent art direction help startups and small businesses build online brand authority.',
    relatedServiceSlug: 'branding-creative-strategy',
    relatedProjectSlugs: ['maison-velour', 'aranya-estates'],
    excerpt:
      'Why disciplined typography, a restrained colour system, and consistent art direction beat complex brand manuals for agile teams.',
    body: [
      'Early and growth-stage businesses often equate branding with an expensive logo swap. Yet customers rarely remember a mark in isolation—they remember the consistency of how a business looks, writes, and behaves across every touchpoint.',
      'Starting with a sharp typographic pairing—such as an expressive editorial serif alongside a clean geometric sans—and a disciplined monochrome or tightly edited palette instantly creates visual authority across websites, proposals, and social channels.',
      'When your visual rules are simple enough for your entire team to apply consistently, your brand becomes recognizable long before your marketing budget rivals larger incumbents.',
    ],
  },
  {
    slug: 'aligning-campaigns-with-landing-page-strategy',
    category: 'Digital Marketing',
    readTime: '5 min read',
    publishedLabel: 'Studio Essay 04',
    title: 'Aligning Social Campaigns With Purpose-Built Landing Pages',
    seoTitle: 'Aligning Social Media Campaigns With Landing Pages',
    seoDescription:
      'Bridge the gap between social media advertising and website enquiry forms with purpose-built landing pages that turn clicks into real conversations.',
    relatedServiceSlug: 'digital-marketing',
    relatedProjectSlugs: ['aranya-estates', 'verve-advisory'],
    excerpt:
      'Bridging the gap between ad creative and your website enquiry form so interested prospects do not drop off mid-journey.',
    body: [
      'A common disconnect in digital marketing happens when an engaging social ad drops visitors onto a generic homepage that never echoes the campaign’s promise. Every extra click required to find relevant details costs attention.',
      'Effective campaigns pair specific ad angles with dedicated landing sections that mirror the same vocabulary, showcase relevant proof or process, and present a friction-free enquiry form or direct WhatsApp option.',
      'When creative strategy, website development, and campaign management sit inside one collaborative team, messaging stays intact from first impression to conversation.',
    ],
  },
];

export function getInsightBySlug(slug) {
  return INSIGHTS.find((item) => item.slug === slug);
}
