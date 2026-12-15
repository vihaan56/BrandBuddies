import { whatsappClick } from '../utils/analytics';
import { usePublicContent } from '../PublicContent';
import { MessageCircle } from 'lucide-react';
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Navbar from './Navbar';
import AnalyticsChoice from './AnalyticsChoice';
import Footer from './Footer';
import Preloader from './Preloader';

export default function Layout({ children }) {
  const { identity, getWhatsAppHref } = usePublicContent();
  const { pathname } = useLocation();

  useEffect(() => {
    const timer = setTimeout(() => {
      fetch('/api/public/view', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ page: pathname }),
      }).catch(() => {});
    }, 100);
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    return () => clearTimeout(timer);
  }, [pathname]);

  return (
    <div className="bb-public flex min-h-screen flex-col bg-[#FFFFFF] text-[#080808]">
      {identity.showPreloader && <Preloader />}
      <Navbar />
      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        {children}
      </main>
      <Footer />
      <AnalyticsChoice />
      {identity.showWhatsApp && pathname !== '/contact' && getWhatsAppHref() && (
        <a
          href={getWhatsAppHref()}
          onClick={() => whatsappClick('floating')}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat on WhatsApp"
          className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-30 inline-flex items-center gap-2 rounded-full bg-[#116343] p-4 text-sm text-white shadow-lg"
        >
          <MessageCircle size={21} />
          <span className="hidden sm:inline">WhatsApp</span>
        </a>
      )}
    </div>
  );
}
