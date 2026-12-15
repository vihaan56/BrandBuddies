import { usePublicContent } from '../PublicContent';
import SeoHead from '../components/SeoHead';

export default function PolicyPage({ terms = false }) {
  const { SITE_CONFIG: site } = usePublicContent();
  const title = terms ? 'Terms of use' : 'Privacy policy';
  const sections = terms ? [
    ['Using this website', 'Browse our services and work to plan your project. Please ask before copying or republishing designs, photographs or writing. Client work and third-party materials belong to their respective owners.'],
    ['Prices and proposals', 'The prices shown are starting points. We confirm the scope, timeline, payment schedule and any separate costs such as hosting or advertising in a written proposal. Sending an enquiry does not place an order.'],
    ['Our portfolio', 'Projects labelled as concepts illustrate design ideas. Live website links open third-party sites whose content may change.'],
    ['Marketing outcomes', 'Search rankings, enquiries and sales depend on many factors. Portfolio examples do not guarantee results for your business.'],
  ] : [
    ['When you contact us', 'We collect the details you submit, such as your name, business, email, phone number, budget, project brief and preferred consultation time. We use them to answer your enquiry, arrange a call and prepare a proposal. Please keep passwords and payment details out of your message.'],
    ['Website activity', 'We count page visits to understand which services visitors explore. Hosting services may process IP addresses and browser information to operate and protect the site. Our admin area uses cookies to keep authorised staff signed in.' + (site.gaMeasurementId ? ' With your permission, Google Analytics uses cookies to measure page visits, traffic sources, WhatsApp clicks and successful enquiry submissions. You can change your choice under Analytics preferences at the bottom of the page.' : '')],
    ['Storage and sharing', 'Our site runs on Vercel and stores enquiries in Neon. Email providers may process your message for delivery. If you open WhatsApp or a linked website, its own privacy policy applies.'],
    ['Your choices', 'You can ask what information we hold about you, request a correction or ask us to delete an enquiry. Contact us from the email address you used for the enquiry so we can verify your request.'],
  ];
  return (
    <article className="mx-auto max-w-3xl px-5 pb-24 pt-32 sm:px-8 sm:pt-40">
      <SeoHead title={title} path={terms ? '/terms' : '/privacy'} description={terms
        ? 'How to use the Brand Buddies website, interpret starting prices and understand project proposals.'
        : 'How Brand Buddies handles enquiries, consultation requests and website activity.'} />
      <p className="text-xs uppercase tracking-widest">{site.brandName}</p>
      <h1 className="mt-4 font-editorial text-5xl sm:text-7xl">{title}</h1>
      {sections.map(([heading, body]) => (
        <section key={heading} className="mt-10 border-t border-black/15 pt-6">
          <h2 className="font-editorial text-3xl">{heading}</h2>
          <p className="mt-3 leading-7 text-neutral-700">{body}</p>
        </section>
      ))}
      <p className="mt-10 break-words">Questions? Email <a className="underline" href={'mailto:' + site.email}>{site.email}</a>.</p>
    </article>
  );
}
