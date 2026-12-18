import { useEffect, useRef, useState } from 'react';

// Older posts have no heading markup. Match the copy so edits and reordering
// never attach a section title to an unrelated paragraph.
const legacySections = [
  ['Try a headline like', 'Writing the headline'],
  ['Keep details that help', 'Which details to keep'],
  ['Now repeat the five-second', 'The five-second test'],
  ['Planning a redesign?', 'Planning a redesign'],
  ['Start with one page of brand', 'Brand guidelines'],
  ['Choose a heading style', 'Typography'],
  ['Set one repeatable photography', 'Photography'],
  ['Finally, give the guide', 'Testing your guidelines'],
  ['Repeat the offer in the headline', 'Matching the offer'],
  ['Choose one next step', 'Choosing a call to action'],
  ['Open the ad preview', 'Testing on mobile'],
  ['Track enquiries separately', 'Measuring enquiries'],
];

export function guideBlocks(body) {
  const explicit = body.some(text => /^#{2,3}\s+/.test(text.trim()));
  const structured = explicit || body.some(text => text === 'What will the website cost in year one?' || text === 'What should you ask for in writing?');
  const used = new Set();
  return body.map((text, index) => {
    const heading = text.trim().match(/^(#{2,3})\s+(.+)$/);
    const question = !explicit && ['What will the website cost in year one?', 'What should you ask for in writing?'].includes(text);
    const level = heading?.[1].length || (question ? 2 : 0);
    let label = heading?.[2] || (question ? text : '');
    if (!explicit && !label) {
      label = text.match(/^\d+\. ([^.]+)\./)?.[1] ||
        legacySections.find(([prefix]) => text.startsWith(prefix))?.[1];
    }
    if (!label && !index) label = 'Introduction';
    if (!label && !structured && body.length > 1) {
      const words = text.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').split(/\s+/);
      label = words.slice(0, 7).join(' ') + (words.length > 7 ? '…' : '');
    }
    if (!label) return { text };
    const base = 'guide-' + (label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'section');
    let id = base;
    for (let n = 2; used.has(id); n++) id = base + '-' + n;
    used.add(id);
    return { text, level, label, id };
  });
}

export default function InsightGuide({ sections }) {
  const [current, setCurrent] = useState(sections[0]?.id);
  const nav = useRef(null);
  const restored = useRef(false);

  useEffect(() => {
    const targets = sections.map(s => document.getElementById(s.id)).filter(Boolean);
    let frame;
    function update() {
      const line = window.innerWidth >= 1024 ? 125 : 174;
      let active = targets[0];
      for (const target of targets) {
        if (target.getBoundingClientRect().top > line) break;
        active = target;
      }
      setCurrent(active?.id);
    }
    function schedule() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    }
    const initial = requestAnimationFrame(() => {
      const target = targets.find(t => '#' + t.id === window.location.hash);
      if (!restored.current && target) target.scrollIntoView({ behavior: 'instant' });
      if (target || !window.location.hash) restored.current = true;
      update();
    });
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(initial);
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [sections]);

  useEffect(() => {
    const panel = nav.current;
    const link = panel?.querySelector('[aria-current]');
    if (!link || !panel.clientHeight) return;
    const bounds = panel.getBoundingClientRect();
    const item = link.getBoundingClientRect();
    if (item.top < bounds.top || item.bottom > bounds.bottom)
      panel.scrollTop += item.top - bounds.top - panel.clientHeight / 3;
  }, [current]);

  return (
    <aside className="sticky top-[69px] z-20 self-start bg-white sm:top-[81px] lg:col-start-2 lg:row-start-1 lg:top-28">
      <nav ref={nav} aria-label="In this guide" className="hidden max-h-[calc(100dvh-9rem)] overflow-y-auto border border-[#E5E5E5] bg-[#F5F4F0] p-6 lg:block">
        <h2 className="text-[11px] font-semibold uppercase tracking-[0.2em]">In this guide</h2>
        <ul className="mt-5 space-y-2 text-sm">
          {sections.map(({ id, label, level }) => (
            <li key={id} className={level === 3 ? 'pl-4' : ''}>
              <a href={'#' + id} aria-current={current === id ? 'location' : undefined}
                className="block border-l-2 border-transparent py-1.5 pl-3 text-[#595959] hover:border-neutral-400 hover:text-black aria-[current=location]:border-black aria-[current=location]:font-semibold aria-[current=location]:text-black">
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <label className="flex items-center gap-3 border-y border-neutral-200 py-2 lg:hidden">
        <span className="shrink-0 text-[10px] font-semibold uppercase tracking-widest">In this guide</span>
        <select className="min-h-11 min-w-0 flex-1 truncate bg-[#F5F4F0] px-2 text-base"
          value={current} onChange={e => {
            window.location.hash = e.target.value;
            document.getElementById(e.target.value)?.scrollIntoView();
          }}>
          {sections.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
        </select>
      </label>
    </aside>
  );
}
