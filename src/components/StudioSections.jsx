import { usePublicContent } from '../PublicContent';
import { offers } from '../../shared/studio';
import ArrowButton from './ArrowButton';

export const enquiryLink = (service) => '/contact?service=' + encodeURIComponent(service);

function Block({ id, title, children }) {
  return (
    <section id={id} className="scroll-mt-24 border-t border-neutral-200 py-12 sm:py-24">
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
        <h2 className="font-editorial text-4xl tracking-tight sm:text-5xl">{title}</h2>
        <div className="mt-6 sm:mt-10">{children}</div>
      </div>
    </section>
  );
}

export function Packages() {
  const { studio, identity } = usePublicContent();
  if (!studio.packages.length) return null;
  return (
    <Block id="packages" title={identity.packagesTitle}>
      <div className="grid gap-4 sm:gap-5 lg:grid-cols-3">
        {studio.packages.map((item) => {
          const [category, ...tiers] = item.name.split(' / ');
          const tier = tiers.join(' / ');
          return (
            <article
              className="flex min-w-0 flex-col border border-neutral-300 p-5 sm:p-7 lg:p-5 xl:p-8"
              key={item.name}
            >
              <p className="text-[11px] font-medium tracking-[0.14em] uppercase text-neutral-600">
                {tier && <>{tier} · </>}
                {item.billing}
              </p>
              <h3 className="mt-3 font-editorial text-[1.75rem] leading-tight tracking-tight sm:text-3xl">
                {tier ? category : item.name}
              </h3>
              <p className="mt-2 flex-1 text-[15px] leading-relaxed text-neutral-600 sm:text-base">
                {item.audience}
              </p>
              <div className="my-5 flex flex-wrap items-center justify-between gap-2 sm:my-7">
                <p className="font-editorial text-3xl">
                  {item.startingPrice ? (
                    <>
                      <span className="font-sans text-sm text-neutral-600">From </span>
                      {item.startingPrice}
                    </>
                  ) : (
                    'Request a quote'
                  )}
                </p>
                {item.recommended && (
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[#196450]">
                    Recommended
                  </span>
                )}
              </div>
              <ArrowButton
                to={enquiryLink(item.name) + '#enquiry'}
                variant="secondary"
                className="w-full active:bg-[#080808] active:text-white focus-visible:bg-[#080808] focus-visible:text-white"
              >
                Get more info<span className="sr-only"> about {item.name}</span>
              </ArrowButton>
            </article>
          );
        })}
      </div>
      <p className="mt-5 text-sm leading-relaxed text-neutral-600">{identity.packageNote}</p>
    </Block>
  );
}

export function Testimonials() {
  const { studio, identity } = usePublicContent();
  if (!studio.testimonials.length) return null;
  return (
    <Block id="reviews" title={identity.reviewsTitle}>
      <div className="grid gap-6 md:grid-cols-2">
        {studio.testimonials.map((t, i) => (
          <figure key={i} className="bg-[#F5F4F0] p-8">
            <blockquote className="font-editorial text-2xl">“{t.quote}”</blockquote>
            <figcaption className="mt-6 flex items-center gap-4 text-sm">
              {t.photo && (
                <img
                  src={t.photo}
                  loading="lazy"
                  alt=""
                  className="h-12 w-12 rounded-full object-cover"
                />
              )}
              {[t.name, t.company].filter(Boolean).join(' · ')}
            </figcaption>
          </figure>
        ))}
      </div>
    </Block>
  );
}

export function Results({ project }) {
  const { studio } = usePublicContent();
  const entries = studio.results.filter((r) => r.projectSlug === project.slug);
  if (!entries.length || /concept/i.test(project.statusLabel)) return null;
  return (
    <Block id="results" title="Project results">
      <div className="grid gap-8 md:grid-cols-2">
        {entries.map((r, i) => (
          <article key={i}>
            <h3 className="font-editorial text-4xl">{r.metric}</h3>
            <p className="my-2 text-sm text-neutral-600">{r.timeframe}</p>
            <p>{r.explanation}</p>
          </article>
        ))}
      </div>
    </Block>
  );
}

export function Questions() {
  const { studio, identity } = usePublicContent();
  if (!studio.faq.length) return null;
  return (
    <Block id="faq" title={identity.faqTitle}>
      {studio.faq.map((item, i) => (
        <details key={i} className="group border-t border-neutral-300 py-5">
          <summary className="flex cursor-pointer list-none justify-between gap-5 text-lg">
            {item.question}
            <span className="group-open:rotate-45" aria-hidden="true">
              +
            </span>
          </summary>
          <p className="mt-4 max-w-3xl whitespace-pre-line leading-relaxed text-neutral-600">
            {item.answer}
          </p>
        </details>
      ))}
    </Block>
  );
}

export function Audit() {
  const { identity } = usePublicContent();
  return (
    identity.audit && (
      <section className="dark-surface bg-[#080808] text-white">
        <div className="mx-auto flex max-w-[1380px] flex-col justify-between gap-8 px-5 py-16 sm:px-8 lg:flex-row lg:items-center lg:px-12">
          <div className="max-w-2xl">
            <h2 className="font-editorial text-4xl">{identity.auditTitle}</h2>
            <p className="mt-4 leading-relaxed text-white/75">{identity.auditCopy}</p>
          </div>
          <ArrowButton to={enquiryLink(offers.audit)} variant="light">
            {identity.auditLabel}
          </ArrowButton>
        </div>
      </section>
    )
  );
}
