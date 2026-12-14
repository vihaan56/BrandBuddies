import { ChevronDown } from 'lucide-react';

export default function CategoryFilter({ label, categories, value, onChange }) {
  if (categories.length < 2) return null;
  return (
    <>
      <label className="relative mt-6 block sm:hidden">
        <span className="sr-only">{label}</span>
        <select
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="min-h-12 w-full appearance-none rounded-none border border-neutral-400 bg-white pl-4 pr-10 text-base"
        >
          {categories.map((category) => (
            <option key={category} value={category}>
              {category === 'All' ? 'All categories' : category}
            </option>
          ))}
        </select>
        <ChevronDown
          aria-hidden="true"
          className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2"
        />
      </label>
      <div className="mt-10 hidden flex-wrap gap-2 sm:flex" role="group" aria-label={label}>
        {categories.map((category) => (
          <button
            key={category}
            type="button"
            onClick={() => onChange(category)}
            aria-pressed={value === category}
            className="min-h-11 border border-neutral-200 px-4 py-2 text-xs font-medium uppercase tracking-[0.16em] transition-colors hover:border-[#080808] aria-pressed:border-[#080808] aria-pressed:bg-[#080808] aria-pressed:text-white"
          >
            {category}
          </button>
        ))}
      </div>
    </>
  );
}
