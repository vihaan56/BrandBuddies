import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../api';
import { useAuth } from '../AuthContext';
import { sections, templates, privateTemplates, stages } from '../../../shared/studio';

const root = '/api/admin/studio/';
const input =
  'mt-1 block w-full min-w-0 border border-neutral-300 bg-white px-3 py-2.5 text-sm font-normal';
const button = 'border border-neutral-300 px-4 py-2.5 text-sm hover:bg-neutral-100 disabled:opacity-40';
const primary = 'bg-black px-5 py-3 text-sm text-white disabled:opacity-50';
const labels = {
  budgetRanges: 'Budget choices (one per line)',
  identity: 'Homepage & branding',
  faq: 'FAQs',
  results: 'Case study results',
  process: 'Work process',
  principles: 'About principles',
  availability: 'Consultation calendar',
  assignments: 'Client projects',
  start: 'Start time (your local time)',
  projectSlug: 'Published client project',
  approved: 'I have permission and verified this content',
  published: 'Publish on website',
  inclusions: 'Included services (one per line)',
  startingPrice: 'Starting price with currency (blank for quote)',
  clientId: 'Client',
  showWhatsApp: 'Show floating WhatsApp link',
  audit: 'Offer free website audits',
  consultation: 'Offer free 20-minute consultations',
  privacy: 'Enquiry privacy notice',
  fee: 'Agreed fee with currency',
  copyNotFound: '404 page',
  copyProjectDetail: 'Project detail page',
};
const label = (key) =>
  labels[key] ||
  key
    .replace(/^copy/, '')
    .replace(/([A-Z])/g, ' $1')
    .trim()
    .replace(/^./, (c) => c.toUpperCase());
const hints = {
  identity:
    'Edit images, links, offers and section visibility. Change the main headline, location and contact details in Website Settings.',
  packages:
    'Publish a short summary with a starting price and a link to the enquiry form. Inclusions and exclusions stay private. Recommended adds a label next to the price.',
  results: 'Choose a published project. Demonstration concepts cannot display client results.',
  testimonials: 'Add genuine testimonials only after the client approves how they will appear.',
  availability:
    'Add 20-minute appointment times in your local time zone. Reserved times appear in Enquiries. Removing a time does not contact the customer.',
  enquiries:
    'Private requests and appointments. Follow up directly to share meeting details. Releasing a time makes it available again.',
  clients: 'Private client directory. Add clients here before assigning work.',
  assignments: 'Manage delivery and fees privately. Publish case studies separately in Projects.',
  analytics: 'Last 30 calendar days in UTC. Views count visits to pages, including repeat views.',
};

function Field({ name, value, change, options, media, disabled }) {
  const attrs = {
    'aria-label': label(name),
    className: input,
    value: value ?? '',
    disabled,
    onChange: (e) => change(e.target.value),
  };
  const [long] = useState(
    () =>
      /^(budgetRanges|notes|intro|inclusions|exclusions|quote|answer|explanation|body|detail|footer|privacy|auditCopy|metaDescription)$/.test(
        name
      ) ||
      (typeof value === 'string' && value.length > 75)
  );
  const isToggle = typeof value === 'boolean';
  if (isToggle)
    return (
      <label className="flex items-center gap-3 py-2 text-sm">
        <input
          type="checkbox"
          className="size-4 accent-black"
          checked={value}
          onChange={(e) => change(e.target.checked)}
        />
        {label(name)}
      </label>
    );
  const datetime = name === 'start';
  const image = /^(heroImage|aboutImage|darkLogo|lightLogo|photo)$/.test(name);

  if (datetime && value && value.endsWith('Z')) {
    const date = new Date(value);
    attrs.value = new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  }
  return (
    <div className={long ? 'sm:col-span-2' : 'min-w-0'}>
      <label className="block text-sm font-medium">
        {label(name)}
        {options ? (
          <select {...attrs}>
            <option value="">Select {label(name)}</option>
            {options.map((o) => (
              <option key={o.id || o} value={o.id || o}>
                {o.name || o}
              </option>
            ))}
          </select>
        ) : long ? (
          <textarea {...attrs} rows={3} />
        ) : (
          <input
            {...attrs}
            type={
              datetime
                ? 'datetime-local'
                : name === 'dueDate'
                  ? 'date'
                  : name === 'email'
                    ? 'email'
                    : 'text'
            }
          />
        )}
      </label>
      {image && media.length > 0 && (
        <select
          aria-label={'Choose asset for ' + label(name)}
          className={input}
          value=""
          onChange={(e) => change(e.target.value)}
        >
          <option value="">Select from Media Library</option>
          {media.map((m) => (
            <option key={m.id} value={m.url}>
              {m.title}
            </option>
          ))}
        </select>
      )}
    </div>
  );
}

function Analytics({ data }) {
  const views = data.pages.reduce((sum, p) => sum + Number(p.total), 0);
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-3">
        {Object.entries({
          'Page views': views,
          Enquiries: data.total,
          'Reserved calls': data.appointments,
        }).map(([title, total]) => (
          <div key={title} className="border border-neutral-200 bg-white p-6 text-sm">
            <span>{title}</span>
            <p className="mt-4 font-editorial text-4xl">{total}</p>
          </div>
        ))}
      </div>
      <section className="space-y-6 bg-white p-6">
        <h2 className="font-editorial text-2xl">Views by page</h2>
        {!views && <p>No recorded views yet.</p>}
        {data.pages.map((p) => (
          <div key={p.page}>
            <div className="mb-2 flex justify-between gap-4 break-all text-sm">
              <span>{p.page}</span>
              <strong>{p.total}</strong>
            </div>
            <div className="h-1.5 bg-neutral-100">
              <div
                className="h-full bg-neutral-800"
                style={{ width: (100 * p.total) / data.pages[0].total + '%' }}
              />
            </div>
          </div>
        ))}
      </section>
    </>
  );
}

function Editor({ name, onDirty }) {
  const { can } = useAuth();
  const section = Object.hasOwn(sections, name);
  const analytics = name === 'analytics';
  const records = !analytics && !section;
  const url = root + (analytics ? name : (section ? 'sections/' : 'records/') + name);
  const [snapshot, setSnapshot] = useState(null);
  const [form, setForm] = useState(null);
  const [filter, setFilter] = useState('');
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const [options, setOptions] = useState({
    clientId: [],
    projectSlug: [],
    stage: stages,
    phase: ['Planned', 'In progress', 'In review', 'On hold', 'Delivered'],
  });
  const [media, setMedia] = useState([]);
  const [dirty, setDirty] = useState(false);
  useEffect(() => {
    let live = true;
    apiRequest(url)
      .then((result) => {
        if (!live) return;
        setSnapshot(result);
        if (section) setForm(result.data);
      })
      .catch((e) => setStatus(e.message));
    if (name === 'assignments')
      apiRequest(root + 'records/clients')
        .then((d) => setOptions((o) => ({ ...o, clientId: d.items })))
        .catch((e) => setStatus(e.message));
    if (name === 'results')
      apiRequest('/api/public/content')
        .then((d) =>
          setOptions((o) => ({
            ...o,
            projectSlug: d.projects
              .filter((p) => !/concept/i.test(p.statusLabel))
              .map((p) => ({ id: p.slug, name: p.title })),
          }))
        )
        .catch((e) => setStatus(e.message));
    if (['identity', 'testimonials'].includes(name) && can('media.view'))
      apiRequest('/api/admin/media')
        .then((d) => setMedia(d.media))
        .catch((e) => setStatus(e.message));
    return () => {
      live = false;
    };
  }, [url, name, section, can]);

  useEffect(() => {
    onDirty(dirty);
    if (!dirty) return;
    const warn = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty, onDirty]);
  function edit(value) {
    setDirty(true);
    setForm(value);
    setStatus('');
  }
  async function save(method = 'PUT', item = form) {
    if (
      method === 'DELETE' &&
      !window.confirm(
        item?.slot
          ? 'Delete this enquiry and release its appointment? Notify the customer separately.'
          : 'Permanently delete this private record?'
      )
    )
      return;
    if (
      item?.release &&
      method !== 'DELETE' &&
      !window.confirm('Release this appointment? Notify the customer separately.')
    )
      return;
    setBusy(true);
    try {
      if (name === 'availability' && form.some((item) => !item.start))
        throw new Error('Choose a date and time for every entry.');
      const body = section
        ? {
            revision: snapshot.revision,
            data:
              name === 'availability'
                ? form.map((r) => ({ start: r.start ? new Date(r.start).toISOString() : '' }))
                : form,
          }
        : item;
      const result = await apiRequest(url + (records && item.id ? '/' + item.id : ''), { method, body });
      setSnapshot({ ...snapshot, ...result });
      setForm(section ? result.data : null);
      setDirty(false);
      setStatus(method === 'DELETE' ? 'Deleted.' : 'Saved.');
    } catch (e) {
      setStatus(e.message);
    } finally {
      setBusy(false);
    }
  }
  const renderFields = (row, keys, update, disabled = false) => (
    <div className="grid gap-4 sm:grid-cols-2">
      {keys.map((k) => (
        <Field
          key={k}
          name={k}
          value={row[k] ?? templates[name]?.[k]}
          options={options[k]}
          media={media}
          disabled={disabled}
          change={(value) => update({ ...row, [k]: value })}
        />
      ))}
    </div>
  );
  const rows = snapshot?.items?.filter((r) =>
    Object.values(r).join(' ').toLowerCase().includes(filter.toLowerCase())
  );
  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-editorial text-4xl">{label(name)}</h1>
        <p className="mt-2 max-w-3xl text-sm text-neutral-600">
          {hints[name] || 'Changes appear on the public site after you save.'}
        </p>
        {name === 'identity' && (
          <Link to="/admin/settings" className="mt-2 inline-block text-sm underline">
            Edit headline and contact details
          </Link>
        )}
      </header>
      {status && (
        <p role="status" className="border bg-white p-3 text-sm">
          {status}
        </p>
      )}
      {!snapshot && !status && <p>Loading…</p>}
      {snapshot && analytics && <Analytics data={snapshot} />}
      {form && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            save();
          }}
          className="space-y-4"
        >
          <fieldset disabled={busy} className="min-w-0 space-y-4">
            {records && name === 'enquiries' && (
              <div className="space-y-2 break-words bg-white p-5 text-sm">
                <h2 className="font-editorial text-2xl">{form.fullName}</h2>
                <p>{[form.businessName, form.service, form.budget].filter(Boolean).join(' · ')}</p>
                <p>
                  <a className="underline" href={'mailto:' + form.email}>
                    {form.email}
                  </a>{' '}
                  {form.phone}
                </p>
                <p className="whitespace-pre-line">{form.description}</p>
                {form.slot && (
                  <label className="flex gap-2">
                    <input
                      type="checkbox"
                      checked={!!form.release}
                      onChange={(e) => edit({ ...form, release: e.target.checked })}
                    />
                    Release appointment on save
                  </label>
                )}
              </div>
            )}
            {Array.isArray(form) ? (
              <>
                {name === 'packages' && (
                  <label className="block text-sm">
                    Find a package
                    <input
                      type="search"
                      className={input}
                      placeholder="Search by plan name or category"
                      value={filter}
                      onChange={(e) => setFilter(e.target.value)}
                    />
                    <span className="mt-2 block">
                      {form.filter((row) => !row.published).length} drafts ·{' '}
                      {form.filter((row) => row.published).length} published
                    </span>
                  </label>
                )}
                {form.map((row, i) => {
                  if (
                    name === 'packages' &&
                    filter &&
                    !row.name.toLowerCase().includes(filter.toLowerCase())
                  )
                    return null;
                  const booked = snapshot.booked?.includes(row.start);
                  return (
                    <article key={i} className="space-y-5 border border-neutral-200 bg-white p-5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h2 className="font-editorial text-xl">
                          {row.name || row.title || label(name) + ' ' + (i + 1)}
                        </h2>
                        <div className="flex gap-1">
                          {'published' in row && (
                            <span className="self-center px-2 text-xs uppercase">
                              {row.published ? 'Published' : 'Draft'}
                            </span>
                          )}
                          {name !== 'availability' &&
                            !filter &&
                            [-1, 1].map((n) => (
                              <button
                                type="button"
                                className={button}
                                key={n}
                                disabled={!form[i + n]}
                                aria-label={n === 1 ? 'Move down' : 'Move up'}
                                onClick={() => {
                                  const moved = [...form];
                                  [moved[i], moved[i + n]] = [moved[i + n], moved[i]];
                                  edit(moved);
                                }}
                              >
                                {n === 1 ? '↓' : '↑'}
                              </button>
                            ))}
                          {booked ? (
                            <span>Booked</span>
                          ) : (
                            <button
                              type="button"
                              className={button}
                              onClick={() => edit(form.filter((_, j) => j !== i))}
                            >
                              Remove
                            </button>
                          )}
                        </div>
                      </div>
                      {renderFields(
                        row,
                        Object.keys(templates[name]),
                        (next) => edit(form.map((v, j) => (j === i ? next : v))),
                        booked
                      )}
                    </article>
                  );
                })}
                <button
                  type="button"
                  className={button}
                  onClick={() => {
                    setFilter('');
                    edit([...form, { ...templates[name] }]);
                  }}
                >
                  + Add entry
                </button>
              </>
            ) : (
              <div className="bg-white p-5">
                {renderFields(
                  form,
                  section
                    ? Object.keys(form)
                    : name === 'enquiries'
                      ? ['stage', 'notes']
                      : Object.keys(privateTemplates[name]),
                  edit
                )}
              </div>
            )}
          </fieldset>
          <div className="sticky bottom-0 flex flex-wrap items-center gap-3 border-t border-neutral-300 bg-white p-3">
            <button className={primary} disabled={busy}>
              {busy ? 'Saving…' : 'Save changes'}
            </button>
            <button
              type="button"
              disabled={busy}
              className={button}
              onClick={() => {
                setForm(section ? snapshot.data : null);
                setDirty(false);
                setStatus('');
              }}
            >
              {records ? 'Close' : 'Discard edits'}
            </button>
            <span className="text-sm">{status || (dirty ? 'Unsaved changes' : '')}</span>
          </div>
        </form>
      )}
      {records && rows && !form && (
        <>
          <div className="flex flex-wrap items-center gap-4">
            <input
              aria-label="Search records"
              placeholder="Search records"
              className={input + ' max-w-sm'}
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            />
            {name !== 'enquiries' && (
              <button className={primary} onClick={() => edit({ ...privateTemplates[name] })}>
                + Add {name === 'clients' ? 'client' : 'project'}
              </button>
            )}
            <button
              className={button}
              onClick={() =>
                apiRequest(url)
                  .then(setSnapshot)
                  .catch((e) => setStatus(e.message))
              }
            >
              Refresh
            </button>
          </div>
          {!rows.length && <p>No matching records.</p>}
          {rows.map((row) => (
            <article
              key={row.id}
              className="flex flex-wrap items-center justify-between gap-5 border border-neutral-200 bg-white p-5"
            >
              <div className="min-w-0 break-words">
                <p className="text-xs text-neutral-600">
                  {new Date(row.created).toLocaleDateString()} · {row.stage || row.phase || row.company}
                </p>
                <h2 className="mt-1 font-editorial text-2xl">{row.fullName || row.name}</h2>
                <p className="text-sm">
                  {[
                    row.service,
                    row.email,
                    options.clientId?.find((c) => c.id === row.clientId)?.name,
                    row.dueDate,
                    row.fee,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
                {row.slot && (
                  <p className="mt-2 text-sm font-medium">
                    Call · {new Date(row.slot).toLocaleString()}
                  </p>
                )}
              </div>
              <div className="flex gap-2">
                <button
                  className={button}
                  onClick={() => {
                    setForm(row);
                    setStatus('');
                  }}
                >
                  Open
                </button>
                <button className={button} disabled={busy} onClick={() => save('DELETE', row)}>
                  Delete
                </button>
              </div>
            </article>
          ))}
        </>
      )}
    </div>
  );
}

export default function StudioPage({ group }) {
  const tabs =
    group === 'pages'
      ? [
          'identity',
          ...Object.keys(sections).filter((k) => k.startsWith('copy')),
          'principles',
          'process',
          'faq',
        ]
      : group === 'proof'
        ? ['testimonials', 'results']
        : group === 'crm'
          ? ['enquiries', 'availability', 'clients', 'assignments']
          : [group];
  const [unsaved, setUnsaved] = useState(false);
  const [tab, setTab] = useState(tabs[0]);
  return (
    <div className="space-y-7">
      {tabs.length > 1 && (
        <nav className="flex flex-wrap gap-2">
          {tabs.map((k) => (
            <button
              key={k}
              className={tab === k ? primary : button}
              aria-pressed={tab === k}
              onClick={() => {
                if (tab !== k && (!unsaved || window.confirm('Discard unsaved changes?'))) setTab(k);
              }}
            >
              {label(k)}
            </button>
          ))}
        </nav>
      )}
      <Editor key={tab} name={tab} onDirty={setUnsaved} />
    </div>
  );
}
