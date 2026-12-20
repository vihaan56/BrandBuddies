import { sections } from '../shared/studio';
import { createContext, useContext, useEffect, useState } from 'react';
import { CONTENT_SYNC_CHANNEL, CONTENT_SYNC_STORAGE_KEY } from './admin/api';
import { SITE_CONFIG as defaults, getWhatsAppHref } from './config/site';
import { PROJECTS } from './data/projects';
import { SERVICES } from './data/services';
import { INSIGHTS } from './data/insights';
import { TEAM_MEMBERS } from './data/team';

const Context = createContext(null);
const fallback = { studio: { ...sections, packages: [
  {
    "name": "Business website / Starter",
    "billing": "One-time",
    "startingPrice": "₹5,999",
    "audience": "A mobile-friendly site with up to three pages, WhatsApp and a contact form.",
    "recommended": false,
    "published": true
  },
  {
    "name": "Social media / Essential",
    "billing": "Monthly",
    "startingPrice": "₹7,999",
    "audience": "Monthly content planning and publishing for two social platforms.",
    "recommended": false,
    "published": true
  },
  {
    "name": "Business Growth",
    "billing": "Website + first month",
    "startingPrice": "₹29,999",
    "audience": "A 5-7 page website and your first month of social content, SEO and ads.",
    "recommended": true,
    "published": true
  }
] }, projects: PROJECTS, services: SERVICES, blogs: INSIGHTS, team: TEAM_MEMBERS };
const categories = (items) => [
  ...new Set(['All', ...items.map((item) => item.category).filter(Boolean)]),
];
const lookup = (items) => (slug) => items.find((item) => item.slug === slug);

export function publicContent({ projects, services, blogs, team, settings, seo, studio = sections }) {
  if (![projects, services, blogs, team].every(Array.isArray)) throw new Error('Invalid site content');
  const site = { ...defaults, ...settings, siteUrl: defaults.siteUrl, defaultOgImage: seo?.ogImage || defaults.defaultOgImage };
  if (site.headline === 'WEB DEVELOPMENT, SEO & DIGITAL BRAND GROWTH.')
    site.headline = defaults.headline;
  site.whatsappNumber = (site.whatsappNumber || '').replace(/\D/g, '');
  for (const key of ['instagramUrl', 'linkedinUrl', 'facebookUrl']) {
    if (!/^https?:\/\//i.test(site[key])) site[key] = defaults[key];
  }
  if (!/^G-[A-Z0-9]+$/i.test(site.gaMeasurementId)) site.gaMeasurementId = '';
  return {
    studio,
    identity: studio.identity,
    PROCESS_STAGES: studio.process,
    SITE_CONFIG: site,
    seo,
    SERVICES: services,
    PROJECTS: projects,
    INSIGHTS: blogs,
    TEAM_MEMBERS: team.filter((member) => !member.isPlaceholder),
    PROJECT_CATEGORIES: categories(projects),
    CATEGORIES: categories(blogs),
    getServiceBySlug: lookup(services),
    getProjectBySlug: lookup(projects),
    getInsightBySlug: lookup(blogs),
    getWhatsAppHref: (message) => getWhatsAppHref(message, site),
  };
}

export function usePublicContent() {
  return useContext(Context);
}

const snapshotKey = 'bb-public-v1';
function cachedContent() {
  try {
    const cached = JSON.parse(sessionStorage.getItem(snapshotKey));
    const lastEdit = Number(localStorage.getItem(CONTENT_SYNC_STORAGE_KEY) || 0);
    if (cached && cached.time > lastEdit && Date.now() - cached.time < 60000) {
      return publicContent(cached.data);
    }
  } catch { /* Storage may be unavailable. */ }
  return null;
}

export function PublicContentProvider({ children, loading, initial, metadata }) {
  const [value, setValue] = useState(() => initial ? { ...publicContent(initial), metadata } : cachedContent());
  useEffect(() => {
    let request, timer, channel, previous;
    async function refresh(initial) {
      request?.abort();
      const current = (request = new AbortController());
      const timeout = setTimeout(() => current.abort(), 8000);
      try {
        let payload = initial && await initial;
        if (current.signal.aborted || (initial && !payload)) throw new Error('Initial content unavailable');
        if (!payload) {
          const response = await fetch('/api/public/content', { cache: 'no-store', signal: current.signal });
          if (!response.ok) throw new Error('Content unavailable');
          payload = await response.json();
        }
        const { syncedAt, ...data } = payload;
        const signature = JSON.stringify(data);
        if (!current.signal.aborted && signature !== previous) {
          setValue(publicContent(data));
          previous = signature;
          try {
            sessionStorage.setItem(snapshotKey, JSON.stringify({ time: Date.now(), data }));
          } catch { /* Optional public snapshot only. */ }
        }
      } catch {
        // Keep the last successful snapshot, including intentionally empty lists.
        if (request === current) setValue((old) => old ?? publicContent(fallback));
      } finally {
        clearTimeout(timeout);
      }
    }
    function schedule() {
      clearTimeout(timer);
      timer = setTimeout(refresh, 100);
    }
    function storage(event) {
      if (event.key === CONTENT_SYNC_STORAGE_KEY) schedule();
    }
    try {
      channel = new BroadcastChannel(CONTENT_SYNC_CHANNEL);
      channel.onmessage = schedule;
    } catch {
      /* Storage and focus events remain available. */
    }
    window.addEventListener('storage', storage);
    window.addEventListener('focus', schedule);
    window.addEventListener('bb:content-sync', schedule);
    const poll = setInterval(() => {
      if (!document.hidden) schedule();
    }, 60000);
    const pending = window.bbInitialContent;
    if (!initial) refresh(pending);
    queueMicrotask(() => { if (window.bbInitialContent === pending) delete window.bbInitialContent; });
    return () => {
      clearTimeout(timer);
      clearInterval(poll);
      request?.abort();
      request = null;
      channel?.close();
      window.removeEventListener('storage', storage);
      window.removeEventListener('focus', schedule);
      window.removeEventListener('bb:content-sync', schedule);
    };
  }, []);
  return value ? <Context.Provider value={value}>{children}</Context.Provider> : loading;
}
