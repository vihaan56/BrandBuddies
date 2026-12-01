import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import BrandLogo from './BrandLogo';
import { SITE_CONFIG } from '../config/site';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/services', label: 'Services' },
  { to: '/work', label: 'Work' },
  { to: '/insights', label: 'Insights' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const location = useLocation();
  const dialogRef = useRef(null);
  const triggerRef = useRef(null);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close mobile drawer on route change
  useEffect(() => {
    if (drawerOpen) {
      setDrawerOpen(false);
      dialogRef.current?.close();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname]);

  const openDrawer = () => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!dialog.open) {
      dialog.showModal();
    }
    setDrawerOpen(true);
  };

  const closeDrawer = () => {
    setDrawerOpen(false);
    const dialog = dialogRef.current;
    if (dialog?.open) {
      dialog.close();
    }
    triggerRef.current?.focus();
  };

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-300 ${
        scrolled
          ? 'border-b border-[#E5E5E5] bg-[#FFFFFF]/95 backdrop-blur-md'
          : 'border-b border-transparent bg-[#FFFFFF]/80 backdrop-blur-sm'
      }`}
    >
      <a
        href="#main-content"
        className="visually-hidden focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:bg-[#080808] focus:px-4 focus:py-2.5 focus:text-xs focus:font-medium focus:uppercase focus:tracking-[0.16em] focus:text-[#FFFFFF]"
      >
        Skip to main content
      </a>

      <div className="mx-auto flex h-20 max-w-[1380px] items-center justify-between px-5 sm:px-8 lg:px-12">
        {/* Official BB Monogram on the left */}
        <Link
          to="/"
          aria-label="Brand Buddies — Home"
          className="inline-flex min-h-[44px] items-center gap-3 py-1"
        >
          <BrandLogo variant="dark" className="h-7 w-auto sm:h-8" alt="Brand Buddies BB monogram" />
          <span className="hidden text-[11px] font-medium uppercase tracking-[0.22em] text-[#080808] sm:inline-block">
            {SITE_CONFIG.brandName}
          </span>
        </Link>

        {/* Desktop inline navigation */}
        <nav aria-label="Primary" className="hidden items-center gap-8 md:flex lg:gap-10">
          <ul className="flex items-center gap-7 lg:gap-9">
            {NAV_LINKS.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `bb-link-underline inline-flex min-h-[44px] items-center text-xs font-medium uppercase tracking-[0.16em] transition-colors ${
                      isActive ? 'text-[#080808]' : 'text-[#595959] hover:text-[#080808]'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>

          <Link
            to="/contact"
            className="group inline-flex min-h-[44px] items-center gap-2 border border-[#080808] bg-[#080808] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.16em] text-[#FFFFFF] transition-colors duration-300 hover:bg-[#FFFFFF] hover:text-[#080808]"
          >
            <span>Contact</span>
            <ArrowUpRight
              aria-hidden="true"
              className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none"
            />
          </Link>
        </nav>

        {/* Mobile menu button */}
        <button
          ref={triggerRef}
          type="button"
          onClick={openDrawer}
          aria-expanded={drawerOpen}
          aria-controls="mobile-nav-dialog"
          aria-label="Open navigation menu"
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 border border-[#E5E5E5] bg-[#FFFFFF] px-3 text-xs font-medium uppercase tracking-[0.16em] text-[#080808] transition-colors hover:border-[#080808] md:hidden"
        >
          <span>Menu</span>
          <Menu aria-hidden="true" className="h-4 w-4" />
        </button>
      </div>

      {/* Native top-layer modal <dialog> for accessible mobile navigation */}
      <dialog
        id="mobile-nav-dialog"
        ref={dialogRef}
        aria-label="Mobile navigation"
        onCancel={(e) => {
          e.preventDefault();
          closeDrawer();
        }}
        onClick={(e) => {
          if (e.target === dialogRef.current) closeDrawer();
        }}
        className="m-0 h-dvh max-h-dvh w-full max-w-full border-0 bg-[#080808] p-0 text-[#FFFFFF] backdrop:bg-[#080808]/60 md:hidden"
      >
        <div className="flex h-full flex-col justify-between px-6 py-6 sm:px-10">
          <div className="flex items-center justify-between border-b border-[#FFFFFF]/15 pb-5">
            <Link
              to="/"
              onClick={closeDrawer}
              className="inline-flex items-center gap-3"
              aria-label="Brand Buddies — Home"
            >
              <BrandLogo variant="light" className="h-7 w-auto" decorative />
              <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#FFFFFF]">
                {SITE_CONFIG.brandName}
              </span>
            </Link>

            <button
              type="button"
              onClick={closeDrawer}
              aria-label="Close navigation menu"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center border border-[#FFFFFF]/25 text-[#FFFFFF] transition-colors hover:border-[#FFFFFF]"
            >
              <X aria-hidden="true" className="h-5 w-5" />
            </button>
          </div>

          <nav aria-label="Mobile primary" className="my-auto py-8">
            <ul className="space-y-4">
              {NAV_LINKS.map((item, idx) => (
                <li key={item.to} className="border-b border-[#FFFFFF]/10 pb-3">
                  <NavLink
                    to={item.to}
                    end={item.to === '/'}
                    onClick={closeDrawer}
                    className={({ isActive }) =>
                      `flex items-baseline justify-between py-1 font-editorial text-3xl tracking-tight transition-colors ${
                        isActive ? 'text-[#FFFFFF]' : 'text-[#FFFFFF]/65 hover:text-[#FFFFFF]'
                      }`
                    }
                  >
                    <span>{item.label}</span>
                    <span className="font-sans text-[11px] uppercase tracking-[0.2em] text-[#FFFFFF]/45">
                      0{idx + 1}
                    </span>
                  </NavLink>
                </li>
              ))}
              <li className="pt-4">
                <Link
                  to="/contact"
                  onClick={closeDrawer}
                  className="inline-flex min-h-[52px] w-full items-center justify-between bg-[#FFFFFF] px-6 py-4 text-xs font-medium uppercase tracking-[0.18em] text-[#080808]"
                >
                  <span>Start a Project</span>
                  <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
                </Link>
              </li>
            </ul>
          </nav>

          <div className="border-t border-[#FFFFFF]/15 pt-5 text-xs text-[#FFFFFF]/65">
            <p className="uppercase tracking-[0.18em] text-[#FFFFFF]/45">{SITE_CONFIG.tagline}</p>
            <a
              href={`mailto:${SITE_CONFIG.email}`}
              className="mt-2 inline-block text-sm text-[#FFFFFF] underline-offset-4 hover:underline"
            >
              {SITE_CONFIG.email}
            </a>
          </div>
        </div>
      </dialog>
    </header>
  );
}
