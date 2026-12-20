import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { usePublicContent } from '../PublicContent';
import { trackPage } from '../utils/analytics';

const key = 'bb-analytics-choice';
export default function AnalyticsChoice() {
  const { SITE_CONFIG: site } = usePublicContent();
  const { pathname, search } = useLocation();
  const [choice, setChoice] = useState(undefined);
  useEffect(() => {
    try { setChoice(localStorage.getItem(key)); } catch { setChoice(null); }
  }, []);
  const [editing, setEditing] = useState(false);
  const id = site.gaMeasurementId;
  useEffect(() => {
    if (choice !== undefined) trackPage(choice === 'yes' ? id : '');
  }, [choice, id, pathname, search]);
  useEffect(() => () => trackPage(''), []);
  function choose(value) {
    try { localStorage.setItem(key, value); } catch { /* Session only */ }
    setChoice(value);
    setEditing(false);
  }
  if (!id || choice === undefined) return null;
  if (choice && !editing) return (
    <button className="block w-full bg-black py-3 text-xs text-white" onClick={() => setEditing(true)}>
      Analytics preferences
    </button>
  );
  return (
    <aside aria-label="Analytics preferences" className="fixed bottom-3 left-3 z-[95] max-w-sm border border-neutral-300 bg-white p-5 text-sm text-black shadow-lg max-sm:right-3">
      <p>May we use Google Analytics cookies to measure visits, traffic sources, WhatsApp clicks and successful enquiries?</p>
      <div className="mt-4 flex gap-3">
        <button className="min-h-11 flex-1 border border-black" onClick={() => choose('no')}>Decline</button>
        <button className="min-h-11 flex-1 bg-black text-white" onClick={() => choose('yes')}>Allow analytics</button>
      </div>
    </aside>
  );
}
