import { Fragment } from 'react';
import { Link } from 'react-router-dom';

/**
 * Editorial breadcrumb trail matching the Brand Buddies hairline typography system.
 */
export default function Breadcrumbs({ items = [] }) {
  if (!items || items.length === 0) return null;

  return (
    <nav aria-label="Breadcrumb" className="mb-3 sm:mb-6">
      <ol className="flex flex-wrap items-center gap-2 text-[11px] font-medium uppercase tracking-[0.18em] text-[#595959]">
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <Fragment key={item.to || item.label}>
              {idx > 0 && (
                <li aria-hidden="true" className="text-[#595959]/60">
                  /
                </li>
              )}
              <li>
                {isLast ? (
                  <span aria-current="page" className="text-[#080808]">
                    {item.label}
                  </span>
                ) : (
                  <Link
                    to={item.to}
                    className="bb-link-underline inline-flex min-h-11 items-center transition-colors hover:text-[#080808]"
                  >
                    {item.label}
                  </Link>
                )}
              </li>
            </Fragment>
          );
        })}
      </ol>
    </nav>
  );
}
