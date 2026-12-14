import { useEffect, useState } from 'react';
import { apiRequest } from '../api';

export function RelatedContent({ form, setForm, groups }) {
  const [catalog, setCatalog] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    apiRequest('/api/public/content')
      .then(setCatalog)
      .catch((e) => setError(e.message));
  }, []);
  if (!catalog) return <p className="text-xs">{error || 'Loading related content…'}</p>;
  return (
    <fieldset className="grid gap-4 border border-neutral-200 p-4 sm:grid-cols-2">
      <legend className="px-2 text-sm font-medium">Related content</legend>
      {Object.entries(groups).map(([field, collection]) => {
        const single = field.endsWith('Slug');
        const selected = form[field] || (single ? '' : []);
        const update = (value) => setForm((prev) => ({ ...prev, [field]: value }));
        return (
          <div key={field} className="space-y-2 text-sm">
            <p className="font-medium capitalize">{collection === 'blogs' ? 'Insights' : collection}</p>
            {single ? (
              <select
                className="w-full border p-2"
                aria-label={collection}
                value={selected}
                onChange={(e) => update(e.target.value)}
              >
                <option value="">No link</option>
                {catalog[collection].map((row) => (
                  <option key={row.slug} value={row.slug}>
                    {row.title}
                  </option>
                ))}
              </select>
            ) : (
              catalog[collection].map((row) => (
                <label key={row.slug} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={selected.includes(row.slug)}
                    onChange={(e) =>
                      update(
                        e.target.checked
                          ? [...selected, row.slug]
                          : selected.filter((slug) => slug !== row.slug)
                      )
                    }
                  />
                  {row.title}
                </label>
              ))
            )}
          </div>
        );
      })}
    </fieldset>
  );
}

export function PreviewFields({ form, setForm }) {
  const preview = form.mockup || {};
  function update(key, value) {
    setForm((f) => ({ ...f, mockup: { navItems: [], highlights: [], ...f.mockup, [key]: value } }));
  }
  const control = 'block mt-1 w-full border border-neutral-300 p-2';
  return (
    <details className="border border-neutral-200 p-4 text-sm">
      <summary className="cursor-pointer font-medium">Desktop and mobile preview</summary>
      <label className="my-4 flex gap-2">
        <input
          type="checkbox"
          checked={!preview.hidden}
          onChange={(e) => update('hidden', !e.target.checked)}
        />
        Show project preview
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        {Object.entries({
          brandMark: 'Brand mark',
          heroEyebrow: 'Caption',
          heroTitle: 'Headline',
          heroCta: 'Button label',
        }).map(([key, label]) => (
          <label key={key}>
            {label}
            <input
              className={control}
              value={preview[key] || ''}
              onChange={(e) => update(key, e.target.value)}
            />
          </label>
        ))}
        <label className="sm:col-span-2">
          Navigation labels, one per line
          <textarea
            className={control}
            value={(preview.navItems || []).join('\n')}
            onChange={(e) => update('navItems', e.target.value.split('\n'))}
          />
        </label>
        {(preview.highlights || []).map((row, i) => (
          <div key={i}>
            {['label', 'value'].map((key) => (
              <label key={key}>
                Highlight {key}
                <input
                  className={control}
                  value={row[key]}
                  onChange={(e) =>
                    update(
                      'highlights',
                      preview.highlights.map((h, j) => (i === j ? { ...row, [key]: e.target.value } : h))
                    )
                  }
                />
              </label>
            ))}
            <button
              type="button"
              className="mt-2 underline"
              onClick={() =>
                update(
                  'highlights',
                  preview.highlights.filter((_, j) => j !== i)
                )
              }
            >
              Remove highlight
            </button>
          </div>
        ))}
      </div>
      <button
        type="button"
        className="mt-4 underline"
        onClick={() => update('highlights', [...(preview.highlights || []), { label: '', value: '' }])}
      >
        Add highlight
      </button>
    </details>
  );
}
