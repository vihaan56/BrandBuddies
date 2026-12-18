import { usePublicContent } from '../PublicContent';
import { useEffect, useState } from 'react';
import BrandLogo from './BrandLogo';

const SESSION_KEY = 'bb_preloader_shown';

export default function Preloader({ pending = false }) {
  const content = usePublicContent();
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return false;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return false;
    try {
      return !sessionStorage.getItem(SESSION_KEY);
    } catch {
      return true;
    }
  });
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    if (pending) {
      // Real network loading already displayed the logo. Avoid a second timed intro.
      try { sessionStorage.setItem(SESSION_KEY, '1'); } catch { /* Storage disabled */ }
      return;
    }
    if (!visible) return;
    try {
      sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      // Ignore storage failures in restricted contexts
    }

    const exitTimer = window.setTimeout(() => setExiting(true), 240);
    const doneTimer = window.setTimeout(() => setVisible(false), 490);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
    };
  }, [pending, visible]);

  if (!pending && !visible) return null;

  return (
    <div
      role="status" aria-label="Loading Brand Buddies"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#080808] text-[#FFFFFF] transition-all duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        exiting ? 'pointer-events-none opacity-0 -translate-y-3' : 'opacity-100 translate-y-0'
      }`}
    >
      <div className="flex flex-col items-center gap-6 px-6">
        <BrandLogo variant="light" decorative className="h-12 w-auto sm:h-16" />
        <div className="h-px w-28 overflow-hidden bg-[#FFFFFF]/20">
          <div
            className={`h-full bg-[#FFFFFF] transition-transform duration-700 ease-out ${
              exiting ? 'translate-x-0' : 'motion-safe:animate-[preloaderBar_0.45s_ease-out_forwards]'
            }`}
          />
        </div>
        {!pending && <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-[#FFFFFF]/70">
          {content?.SITE_CONFIG.tagline}
        </p>}
      </div>
      <style>{`
        @keyframes preloaderBar {
          from { transform: translateX(-100%); }
          to { transform: translateX(0%); }
        }
      `}</style>
    </div>
  );
}
