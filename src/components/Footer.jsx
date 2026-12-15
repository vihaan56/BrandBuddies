import { whatsappClick } from '../utils/analytics';
import { usePublicContent } from '../PublicContent';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import BrandLogo from './BrandLogo';

const links = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/services', label: 'Services' },
  { to: '/work', label: 'Work' },
  { to: '/insights', label: 'Insights' },
  { to: '/contact', label: 'Contact' },
];

export default function Footer() {
  const { identity, SITE_CONFIG, getWhatsAppHref, SERVICES } = usePublicContent();
  const PAGE_LINKS = links.map((item) => ({
    ...item,
    label: identity[item.label.toLowerCase() + 'Link'],
  }));
  const whatsappHref = getWhatsAppHref();

  return (
    <footer className="dark-surface border-t border-[#1F1F1F] bg-[#080808] text-[#FFFFFF]">
      <div className="mx-auto max-w-[1380px] px-5 pb-10 pt-16 sm:px-8 sm:pt-20 lg:px-12 lg:pt-24">
        <div className="grid grid-cols-2 gap-x-5 gap-y-8 sm:gap-10 border-b border-[#FFFFFF]/15 pb-14 md:grid-cols-12 lg:gap-10">
          {/* Brand Column */}
          <div className="col-span-2 md:col-span-5 xl:col-span-4">
            <Link to="/" className="inline-flex items-center gap-4" aria-label="Brand Buddies — Home">
              <BrandLogo variant="light" className="h-9 w-auto" alt="Brand Buddies BB monogram" />
              <div>
                <p className="font-editorial text-xl tracking-tight text-[#FFFFFF]">
                  {SITE_CONFIG.brandName}
                </p>
                <p className="text-[10px] uppercase tracking-[0.22em] text-[#FFFFFF]/60">
                  {SITE_CONFIG.tagline}
                </p>
              </div>
            </Link>

            <p className="mt-6 max-w-sm text-sm leading-relaxed text-[#FFFFFF]/70">{identity.footer}</p>
          </div>

          {/* Navigation Column */}
          <div className="md:col-span-3 xl:col-span-2">
            <h2 className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#FFFFFF]/50">
              Navigation
            </h2>
            <ul className="mt-2 sm:mt-5">
              {PAGE_LINKS.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="inline-flex min-h-11 items-center text-sm text-[#FFFFFF]/80 transition-colors hover:text-[#FFFFFF]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services Column */}
          <div className="md:col-span-4 xl:col-span-3">
            <h2 className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#FFFFFF]/50">
              Services
            </h2>
            <ul className="mt-2 sm:mt-5">
              {SERVICES.map((service) => (
                <li key={service.slug}>
                  <Link
                    to={`/services/${service.slug}`}
                    className="inline-flex min-h-11 items-center text-sm text-[#FFFFFF]/80 transition-colors hover:text-[#FFFFFF]"
                  >
                    {service.shortTitle}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Channels Column */}
          <div className="col-span-2 md:col-span-12 xl:col-span-3">
            <h2 className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#FFFFFF]/50">
              Studio Contact
            </h2>
            <ul className="mt-5 space-y-3.5 text-sm">
              <li>
                <span className="block text-[10px] uppercase tracking-[0.18em] text-[#FFFFFF]/45">
                  Email
                </span>
                <a
                  href={`mailto:${SITE_CONFIG.email}`}
                  className="mt-0.5 inline-flex max-w-full min-h-11 items-center gap-1.5 text-[#FFFFFF] underline-offset-4 hover:underline"
                >
                  <span>{SITE_CONFIG.email}</span>
                  <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
                </a>
              </li>

              {(whatsappHref || SITE_CONFIG.phoneDisplay) && (
                <li>
                  <span className="block text-[10px] uppercase tracking-[0.18em] text-[#FFFFFF]/45">
                    Phone / WhatsApp
                  </span>
                  {whatsappHref ? (
                    <a
                      href={whatsappHref}
                      onClick={() => whatsappClick('footer')}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-0.5 inline-flex max-w-full min-h-11 items-center gap-1.5 text-[#FFFFFF] underline-offset-4 hover:underline"
                    >
                      <span>{SITE_CONFIG.phoneDisplay || '+' + SITE_CONFIG.whatsappNumber}</span>
                      <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
                    </a>
                  ) : (
                    <span className="mt-0.5 block text-[#FFFFFF]/65">{SITE_CONFIG.phoneDisplay}</span>
                  )}
                </li>
              )}

              {(SITE_CONFIG.instagramUrl || SITE_CONFIG.linkedinUrl) && (
                <li className="pt-1">
                  <span className="block text-[10px] uppercase tracking-[0.18em] text-[#FFFFFF]/45">
                    Social Channels
                  </span>
                  <div className="mt-1.5 flex flex-wrap gap-4">
                    {SITE_CONFIG.instagramUrl ? (
                      <a
                        href={SITE_CONFIG.instagramUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[#FFFFFF]/85 underline-offset-4 hover:text-[#FFFFFF] hover:underline"
                      >
                        <span>Instagram</span>
                        <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
                      </a>
                    ) : null}

                    {SITE_CONFIG.linkedinUrl ? (
                      <a
                        href={SITE_CONFIG.linkedinUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[#FFFFFF]/85 underline-offset-4 hover:text-[#FFFFFF] hover:underline"
                      >
                        <span>LinkedIn</span>
                        <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
                      </a>
                    ) : null}
                  </div>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-4 pt-8 text-xs text-[#FFFFFF]/55 sm:flex-row sm:items-center">
          <p>
            &copy; {new Date().getFullYear()} {SITE_CONFIG.brandName}. All rights reserved.
          </p>
          <nav aria-label="Policies" className="flex gap-5 text-white/80">
            <Link className="py-3 hover:underline" to="/privacy">Privacy policy</Link>
            <Link className="py-3 hover:underline" to="/terms">Terms of use</Link>
          </nav>
          <p className="uppercase tracking-[0.16em]">
            Independent Creative Studio &middot; {SITE_CONFIG.location}
          </p>
        </div>
      </div>
    </footer>
  );
}
