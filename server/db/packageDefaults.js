// Server-only starting catalogue. Saving a section replaces these defaults.
function plan(category, tier, price, billing, audience, lines, exclusions, recommended = false) {
  return {
    name: category ? category + ' / ' + tier : tier,
    startingPrice: '₹' + price.toLocaleString('en-IN'),
    billing,
    audience,
    inclusions: lines.join('\n'),
    exclusions,
    recommended,
    published: false,
  };
}

const siteTerms =
  'You supply the logo, copy, images and business details. Extra revisions and ongoing maintenance are quoted separately.';
const socialTerms =
  'Monthly totals cover all selected platforms together. You supply footage. Shoots cost extra.';
const adTerms =
  'Pay ad spend directly to Meta or Google. Advertising budgets are separate from management fees.';

function website(tier, price, pages, design, revisions, days, audience) {
  return plan(
    'Business website',
    tier,
    price,
    'One-time',
    audience,
    [
      pages + ' mobile-friendly pages',
      design + ' design',
      'WhatsApp, contact form and basic SEO',
      revisions === 1 ? 'No blog or admin panel' : 'Blog and admin panel',
      revisions + (revisions === 1 ? ' revision round' : ' revision rounds'),
      'Estimated delivery in ' + days + ' days',
    ],
    siteTerms,
    tier === 'Growth'
  );
}

function store(tier, price, products, days) {
  return plan(
    'Online store',
    tier,
    price,
    'One-time',
    'For sellers launching a catalogue of up to ' + products + ' products.',
    [
      'Upload of up to ' + products + ' products',
      'Shopping cart and payment gateway setup',
      'Inventory management',
      days + ' days of bug support',
    ],
    'You supply product details and images. We quote revisions, ongoing maintenance and platform fees separately.',
    tier === 'Business'
  );
}

function social(tier, price, platforms, posts, reels, stories, calls) {
  return plan(
    'Social media',
    tier,
    price,
    'Monthly',
    'For businesses publishing on ' + platforms + ' platforms.',
    [
      'Planning, captions and publishing on ' + platforms + ' platforms',
      posts + ' graphic posts',
      reels + ' reels',
      stories + ' stories',
      calls + (calls === 1 ? ' strategy call' : ' strategy calls'),
    ],
    socialTerms,
    tier === 'Growth'
  );
}

function seo(tier, price, keywords, articles) {
  return plan(
    'SEO',
    tier,
    price,
    'Monthly',
    'For businesses building visibility in organic search.',
    [keywords + ' target keywords', articles + (articles === 1 ? ' blog article' : ' blog articles')],
    'We confirm content scope and revision limits in writing before booking.',
    tier === 'Growth'
  );
}

function ads(tier, price, channels, campaigns, creatives) {
  return plan(
    'Paid ads',
    tier,
    price,
    'Monthly',
    'For businesses running campaigns on ' + channels + '.',
    [channels + ' ad management', campaigns + ' active campaigns', creatives + ' ad creatives'],
    adTerms,
    tier === 'Growth'
  );
}

function marketing(tier, price, posts, reels, stories, search, meta, google, hours) {
  return plan(
    'Combined marketing',
    tier,
    price,
    'Monthly',
    'For businesses combining social media, search and ads.',
    [
      posts + ' posts, ' + reels + ' reels and ' + stories + ' stories',
      search,
      meta + (meta === 1 ? ' Meta campaign' : ' Meta campaigns'),
      google
        ? google + (google === 1 ? ' Google campaign' : ' Google campaigns')
        : 'No Google campaigns',
      hours
        ? hours + (hours === 1 ? ' hour' : ' hours') + ' of site maintenance'
        : 'No site maintenance included',
    ],
    socialTerms + ' ' + adTerms + ' Extra maintenance is quoted separately.',
    tier === 'Accelerate'
  );
}

function bundle(name, price, site, service) {
  const renewal = service.startingPrice + ' per month';
  return plan(
    '',
    name,
    price,
    'Website + first month',
    'For businesses launching a website and marketing together.',
    [
      site.name +
        (name === 'Startup Launch' ? ' (3 pages)' : ' (' + site.inclusions.split('\n')[0] + ')'),
      'First month of ' + service.name,
      site.inclusions.split('\n')[4],
      'Optional marketing renewal from month two at ' + renewal,
    ],
    'You supply copy, images and footage. Domain, hosting, paid tools, ad spend and shoots cost extra. Maintenance beyond plan hours is quoted separately.',
    name === 'Business Growth'
  );
}

const sites = [
  website('Starter', 5999, '1-3', 'Template', 1, '3-5', 'For a simple introduction to your business.'),
  website(
    'Growth',
    14999,
    '5-7',
    'Semi-custom',
    3,
    '7-12',
    'For businesses that need service pages and a blog.'
  ),
  website(
    'Premium',
    29999,
    '10-15',
    'Custom',
    5,
    '15-25',
    'For larger websites with custom page designs.'
  ),
];
const essential = social('Essential', 7999, 2, 8, 2, 8, 1);
const accelerate = marketing('Accelerate', 19999, 12, 4, 12, '10 SEO keywords', 2, 1, 1);
const dominate = marketing('Dominate', 34999, 16, 8, 20, '20 SEO keywords', 4, 3, 3);

const catalogue = [
  ...sites,
  store('Launch', 14999, 20, 15),
  store('Business', 29999, 75, 30),
  store('Scale', 49999, 200, 60),
  essential,
  social('Growth', 9999, 2, 12, 4, 12, 2),
  social('Premium', 17999, 3, 16, 8, 20, 4),
  seo('Starter', 6999, 5, 1),
  seo('Growth', 9999, 15, 3),
  seo('Premium', 17999, 30, 6),
  ads('Starter', 4999, 'Meta', 2, 3),
  ads('Growth', 8999, 'Meta and Google', 4, 6),
  ads('Scale', 14999, 'Meta and Google', 8, 10),
  marketing('Launch', 9999, 8, 2, 8, 'Local SEO setup', 1, 0, 0),
  accelerate,
  dominate,
  bundle('Startup Launch', 10999, sites[0], essential),
  bundle('Business Growth', 29999, sites[1], accelerate),
  bundle('Brand Booster', 54999, sites[2], dominate),
];

// Only these summaries are visible until the owner changes publication in Packages.
const introductions = new Map([
  ['Business website / Starter', 'A mobile-friendly site with up to three pages, WhatsApp and a contact form.'],
  ['Social media / Essential', 'Monthly content planning and publishing for two social platforms.'],
  ['Business Growth', 'A 5-7 page website and your first month of social content, SEO and ads.'],
]);

export const initialPackages = catalogue.map(plan => introductions.has(plan.name)
  ? { ...plan, published: true, audience: introductions.get(plan.name) }
  : plan);
