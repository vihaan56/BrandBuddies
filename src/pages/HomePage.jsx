import FounderPortrait, { getFounders } from '../components/FounderPortrait';
import { enquiryLink } from '../utils/enquiry';
import { Audit, Packages, Testimonials, Questions } from '../components/StudioSections';
import { offers } from '../../shared/studio';
import { usePublicContent } from '../PublicContent';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import SeoHead from '../components/SeoHead';
import BrandLogo from '../components/BrandLogo';
import ArrowButton from '../components/ArrowButton';
import EditorialImage from '../components/EditorialImage';
import ProjectCard from '../components/ProjectCard';
import FinalCta from '../components/FinalCta';
import { buildOrganizationSchema, buildWebSiteSchema, composeGraphSchema } from '../utils/seoSchema';

export default function HomePage() {
  const { studio, identity, PROCESS_STAGES, SERVICES, PROJECTS, INSIGHTS, SITE_CONFIG, seo } =
    usePublicContent();
  const copy = studio.copyHome;
  const rootRef = useRef(null);
  const [activeService, setActiveService] = useState(0);

  useEffect(() => {
    if (!window.IntersectionObserver || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('bb-reveal');
        observer.unobserve(entry.target);
      }
    }, { rootMargin: '0px 0px 40px' });
    rootRef.current.querySelectorAll('.scroll-reveal-block, .service-row-anim, .process-card-anim')
      .forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const homeStructuredData = composeGraphSchema(
    buildOrganizationSchema(SITE_CONFIG),
    buildWebSiteSchema(SITE_CONFIG)
  );

  return (
    <div ref={rootRef}>
      <SeoHead
        title={
          seo?.defaultTitle && seo.defaultTitle !== 'Brand Buddies — Digital Marketing & Website Development Agency India'
            ? seo.defaultTitle
            : 'Brand Buddies | Web Development & Digital Marketing'
        }
        rawTitle
        description={
          seo?.defaultDescription ||
          'Brand Buddies is a digital marketing agency and website development company in India helping startups and small businesses grow with custom web design and SEO.'
        }
        path="/"
        imageAlt="Monochrome architectural view of the Brand Buddies digital studio in India"
        structuredData={homeStructuredData}
      />

      {/* 1. HERO SECTION */}
      <section className="border-b border-[#E5E5E5] bg-[#FFFFFF] pb-10 pt-5 sm:pb-24 sm:pt-14 lg:pb-28 lg:pt-16">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E5E5] pb-4 sm:pb-5">
            <p className="text-balance text-[10px] font-medium uppercase tracking-[0.13em] text-[#595959] sm:text-[11px] sm:tracking-[0.22em]">
              {copy.agencyLabel}{' '}
              <span className="whitespace-nowrap">&middot; {SITE_CONFIG.location}</span>
            </p>
            <p className="hidden text-[11px] font-medium uppercase tracking-[0.22em] text-[#595959] sm:block">
              {SITE_CONFIG.tagline}
            </p>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 sm:mt-10 sm:gap-8 lg:mt-14 lg:grid-cols-12 lg:items-end lg:gap-12">
            <div className="lg:col-span-8">
              <h1 className="font-editorial text-[clamp(2rem,10.4vw,3.5rem)] font-normal leading-[1.05] sm:leading-[0.98] tracking-editorial text-[#080808] sm:text-6xl md:text-7xl lg:text-[clamp(3.8rem,6.1vw,5.25rem)]">
                {SITE_CONFIG.headline.split(/(?=&)/).map((part, index) => (
                  <span key={index} className={index ? 'italic sm:mt-1 sm:block' : ''}>
                    {part}
                  </span>
                ))}
              </h1>
            </div>

            <div className="lg:col-span-4 lg:pb-2">
              <p className="text-base leading-relaxed text-[#595959] sm:text-[17px]">{identity.intro}</p>

              <div className="mt-5 flex flex-col gap-2.5 sm:mt-7 sm:flex-row sm:gap-3 lg:flex-col 2xl:flex-row">
                <ArrowButton
                  to={identity.consultation ? enquiryLink(offers.consultation) : '/contact'}
                  className="w-full sm:w-auto"
                >
                  {identity.consultation ? identity.consultationLabel : identity.contactLink}
                </ArrowButton>
                <ArrowButton to="/work" variant="secondary" className="w-full sm:w-auto">
                  {identity.workLabel}
                </ArrowButton>
              </div>
            </div>
          </div>

          {/* Monochrome Architectural Hero Frame + Monogram Seal */}
          <div className="relative mt-7 grid sm:mt-12 grid-cols-1 gap-6 lg:mt-16 lg:grid-cols-12">
            <div className="editorial-image-frame relative aspect-[16/10] border border-[#E5E5E5] lg:col-span-9 lg:aspect-[16/9]">
              <EditorialImage
                basePath={identity.heroImage}
                alt={identity.heroAlt}
                width={1400}
                height={788}
                sizes="(max-width: 1024px) 100vw, 75vw"
                priority
                className="h-full w-full object-cover grayscale"
              />
            </div>

            <div className="hidden flex-col justify-between border border-[#E5E5E5] bg-[#F5F4F0] p-7 sm:p-8 lg:col-span-3 lg:flex">
              <div className="flex items-start justify-between">
                <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#595959]">
                  {copy.studioSeal}
                </span>
                <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#595959]">
                  {SITE_CONFIG.location}
                </span>
              </div>

              <div className="my-8 flex items-center justify-center py-4">
                <BrandLogo
                  variant="dark"
                  className="h-16 w-auto sm:h-20"
                  alt="Official Brand Buddies BB monogram"
                />
              </div>

              <div className="border-t border-[#E5E5E5] pt-5">
                <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#080808]">
                  {copy.ourServices}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-[#595959]">
                  {SERVICES.map((service, index) => (
                    <span key={service.slug}>
                      {index > 0 && ' · '}
                      <Link to={`/services/${service.slug}`} className="underline underline-offset-4">
                        {service.shortTitle || service.title}
                      </Link>
                    </span>
                  ))}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. ABOUT INTRODUCTION */}
      {identity.showAbout && (
        <section aria-labelledby="home-founders" className="border-b border-[#E5E5E5] bg-[#F5F4F0] py-12 sm:py-20 lg:py-24">
          <div className="mx-auto max-w-3xl px-5 text-center sm:px-8 lg:max-w-[1380px] lg:px-12">
            <h2 id="home-founders" className="scroll-mt-28 font-editorial text-[clamp(1.9rem,8vw,4.5rem)] leading-[1.12] tracking-editorial">
              {studio.copyAbout.founderHeading}.
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-balance text-base leading-relaxed text-[#595959] sm:text-lg">
              {studio.copyAbout.founderIntro}
            </p>
            <div className="mx-auto mt-8 grid max-w-[480px] grid-cols-1 gap-10 sm:mt-12 lg:max-w-none lg:grid-cols-2 lg:gap-8">
              {getFounders(studio.copyAbout).map(({ name, role, photo }) => (
                <figure key={role}>
                  <div className="relative isolate aspect-[4/5] overflow-hidden bg-stone-200 grayscale lg:aspect-[1/1] lg:[&>img]:object-[50%_33%]">
                    <FounderPortrait name={name} photo={photo} loading="lazy" />
                  </div>
                  <figcaption className="mt-5 lg:flex lg:items-center lg:justify-between lg:gap-4 lg:border-b lg:border-black/20 lg:pb-5 lg:text-left">
                    <h3 className="font-editorial text-3xl leading-tight tracking-editorial sm:text-4xl">{name}</h3>
                    <p className="mt-2 text-[11px] font-medium uppercase tracking-[0.22em] text-[#595959] lg:mt-0">{role}</p>
                  </figcaption>
                </figure>
              ))}
            </div>
            <div className="mt-9 sm:mt-12">
              <ArrowButton to="/about" variant="secondary" className="w-full sm:w-auto">
                {copy.ourStory}
              </ArrowButton>
            </div>
          </div>
        </section>
      )}

      {/* 3. SERVICES SECTION */}
      {identity.showServices && SERVICES.length > 0 && (
        <section className="border-b border-[#E5E5E5] bg-[#FFFFFF] py-12 sm:py-28 lg:py-32">
          <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
            <div className="flex flex-col justify-between gap-6 border-b border-[#E5E5E5] pb-8 md:flex-row md:items-end">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#595959]">
                  {copy.capabilities}
                </p>
                <h2 className="mt-4 font-editorial text-3xl tracking-editorial text-[#080808] sm:text-5xl">
                  {copy.howWeHelpYourBusiness}
                </h2>
              </div>
              <Link
                to="/services"
                className="bb-link-underline inline-flex min-h-[44px] items-center gap-2 self-start text-xs font-medium uppercase tracking-[0.18em] text-[#080808] md:self-auto"
              >
                <span>{copy.viewAllServices}</span>
                <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
              </Link>
            </div>

            <div className="services-list-anim divide-y divide-[#E5E5E5]">
              {SERVICES.map((service, index) => {
                const isOpen = activeService === index;
                return (
                  <div
                    key={service.slug}
                    className="service-row-anim py-7 transition-colors sm:py-10"
                    onPointerEnter={(event) => {
                      if (event.pointerType === 'mouse') setActiveService(index);
                    }}
                  >
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
                      <div className="flex items-baseline gap-3 sm:gap-5 lg:col-span-5">
                        <span className="text-xs font-medium uppercase tracking-[0.2em] text-[#595959]">
                          {service.number}
                        </span>
                        <h3 className="min-w-0 flex-1 font-editorial text-2xl tracking-tight text-[#080808] sm:text-4xl">
                          <button
                            type="button"
                            onClick={() => setActiveService(isOpen ? -1 : index)}
                            aria-expanded={isOpen}
                            className="flex min-h-11 w-full items-center justify-between gap-3 text-left transition-opacity hover:opacity-75"
                          >
                            {service.title}
                            <ChevronDown
                              aria-hidden="true"
                              className={`h-5 w-5 shrink-0 transition-transform lg:hidden ${isOpen ? 'rotate-180' : ''}`}
                            />
                          </button>
                        </h3>
                      </div>

                      <div className="lg:col-span-4">
                        <p className="text-base leading-relaxed text-[#595959]">{service.summary}</p>

                        {isOpen && (
                          <ul className="mt-5 grid grid-cols-1 gap-2 border-t border-[#E5E5E5] pt-4 text-xs text-[#080808] sm:grid-cols-2">
                            {service.deliverables.slice(0, 4).map((item) => (
                              <li key={item} className="flex items-start gap-2">
                                <span
                                  aria-hidden="true"
                                  className="mt-1.5 h-1 w-1 shrink-0 bg-[#080808]"
                                />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>

                      <div className="flex items-center gap-4 lg:col-span-3 lg:justify-end">
                        <Link
                          to={`/services/${service.slug}`}
                          className="group inline-flex min-h-[44px] items-center gap-2 border border-[#E5E5E5] px-4 py-2 text-xs font-medium uppercase tracking-[0.16em] text-[#080808] transition-colors hover:border-[#080808] hover:bg-[#080808] hover:text-[#FFFFFF]"
                        >
                          <span>{`Explore ${service.shortTitle || service.title}`}</span>
                          <ArrowUpRight
                            aria-hidden="true"
                            className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none"
                          />
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      <Packages />
      {/* 4. PORTFOLIO SECTION */}
      {identity.showWork && PROJECTS.length > 0 && (
        <section className="border-b border-[#E5E5E5] bg-[#FFFFFF] py-12 sm:py-28 lg:py-32">
          <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
            <div className="flex flex-col justify-between gap-6 border-b border-[#E5E5E5] pb-8 md:flex-row md:items-end">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#595959]">
                  {copy.selectedWork}
                </p>
                <h2 className="mt-4 font-editorial text-3xl tracking-editorial text-[#080808] sm:text-5xl">
                  {copy.builtAcrossIndustries}
                </h2>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#595959]">
                  {copy.seeHowWeDesignWebsites}
                </p>
              </div>
              <Link
                to="/work"
                className="bb-link-underline inline-flex min-h-[44px] items-center gap-2 self-start text-xs font-medium uppercase tracking-[0.18em] text-[#080808] md:self-auto"
              >
                <span>{copy.viewPortfolio}</span>
                <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-x-8 gap-y-14 md:grid-cols-2 lg:gap-x-12 lg:gap-y-16">
              {PROJECTS.map((project, idx) => (
                <div key={project.slug} className="scroll-reveal-block">
                  <ProjectCard project={project} index={idx} />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <Testimonials />
      {/* 5. OUR PROCESS */}
      {identity.showProcess && PROCESS_STAGES.length > 0 && (
        <section className="dark-surface bg-[#080808] py-12 text-[#FFFFFF] sm:py-28 lg:py-32">
          <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
            <div className="flex flex-col justify-between gap-6 border-b border-[#FFFFFF]/15 pb-8 md:flex-row md:items-end">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#FFFFFF]/60">
                  {copy.ourProcess}
                </p>
                <h2 className="mt-4 font-editorial text-3xl tracking-editorial text-[#FFFFFF] sm:text-5xl">
                  {copy.structuredFromFirstBriefTo}
                </h2>
              </div>
              <p className="max-w-sm text-sm leading-relaxed text-[#FFFFFF]/65">
                {copy.clearStagesKeepEveryDesigner}
              </p>
            </div>

            <div className="process-grid-anim mt-12 grid grid-cols-1 gap-px bg-[#FFFFFF]/15 sm:grid-cols-2 xl:grid-cols-4">
              {PROCESS_STAGES.map((stage) => (
                <article
                  key={stage.step}
                  className="process-card-anim flex flex-col justify-between bg-[#080808] p-7 sm:p-8"
                >
                  <div>
                    <span className="text-xs font-medium uppercase tracking-[0.22em] text-[#FFFFFF]/50">
                      {stage.step}
                    </span>
                    <h3 className="mt-5 font-editorial text-3xl uppercase tracking-tight text-[#FFFFFF]">
                      {stage.title}
                    </h3>
                    <p className="mt-4 text-sm font-medium leading-relaxed text-[#FFFFFF]/90">
                      {stage.subtitle}
                    </p>
                  </div>
                  <p className="mt-6 border-t border-[#FFFFFF]/10 pt-5 text-sm leading-relaxed text-[#FFFFFF]/65">
                    {stage.detail}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 6. STUDIO INSIGHTS */}
      {identity.showInsights && INSIGHTS.length > 0 && (
        <section className="bg-[#FFFFFF] py-12 sm:py-24">
          <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
            <div className="flex flex-col justify-between gap-6 border-b border-[#E5E5E5] pb-8 md:flex-row md:items-end">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#595959]">
                  {copy.insightsPerspectives}
                </p>
                <h2 className="mt-4 font-editorial text-3xl tracking-editorial text-[#080808] sm:text-5xl">
                  {copy.notesOnWebCraftSeo}
                </h2>
              </div>
              <Link
                to="/insights"
                className="bb-link-underline inline-flex min-h-[44px] items-center gap-2 self-start text-xs font-medium uppercase tracking-[0.18em] text-[#080808] md:self-auto"
              >
                <span>{copy.readAllInsights}</span>
                <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
              {INSIGHTS.slice(0, 2).map((article) => (
                <article
                  key={article.slug}
                  className="group flex flex-col justify-between border border-[#E5E5E5] bg-[#FFFFFF] p-7 transition-colors hover:border-[#080808]"
                >
                  <div>
                    <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#595959]">
                      {article.category} &middot; {article.readTime}
                    </p>
                    <h3 className="mt-3 font-editorial text-2xl leading-snug tracking-tight text-[#080808]">
                      <Link
                        to={`/insights/${article.slug}`}
                        className="underline-offset-4 hover:underline"
                      >
                        {article.title}
                      </Link>
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-[#595959]">{article.excerpt}</p>
                  </div>

                  <div className="mt-6 border-t border-[#E5E5E5] pt-4">
                    <Link
                      to={`/insights/${article.slug}`}
                      aria-label={`${copy.readArticle} — ${article.title}`}
                      className="inline-flex min-h-[36px] items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-[#080808]"
                    >
                      <span>{copy.readArticle}</span>
                      <ArrowUpRight
                        aria-hidden="true"
                        className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none"
                      />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 7. FINAL CTA */}
      <Audit />
      <Questions />
      <FinalCta />
    </div>
  );
}
