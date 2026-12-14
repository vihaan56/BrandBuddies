import { Audit, Packages, Testimonials, Questions, enquiryLink } from '../components/StudioSections';
import { offers } from '../../shared/studio';
import { usePublicContent } from '../PublicContent';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import SeoHead from '../components/SeoHead';
import BrandLogo from '../components/BrandLogo';
import ArrowButton from '../components/ArrowButton';
import EditorialImage from '../components/EditorialImage';
import ProjectCard from '../components/ProjectCard';
import FinalCta from '../components/FinalCta';
import { buildOrganizationSchema, buildWebSiteSchema, composeGraphSchema } from '../utils/seoSchema';

gsap.registerPlugin(ScrollTrigger);

export default function HomePage() {
  const { studio, identity, PROCESS_STAGES, SERVICES, PROJECTS, INSIGHTS, SITE_CONFIG, seo } =
    usePublicContent();
  const copy = studio.copyHome;
  const rootRef = useRef(null);
  const [activeService, setActiveService] = useState(0);

  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        // Hero stagger reveal
        gsap.from('.hero-reveal', {
          y: 28,
          opacity: 0,
          duration: 0.9,
          stagger: 0.1,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        });

        // Subtle image scale reveal on scroll
        gsap.utils.toArray('.scroll-reveal-block').forEach((el) => {
          gsap.from(el, {
            y: 30,
            opacity: 0,
            duration: 0.85,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: el,
              start: 'top 84%',
              once: true,
            },
          });
        });

        // Staggered service rows
        if (rootRef.current.querySelector('.service-row-anim'))
          gsap.from('.service-row-anim', {
            y: 22,
            opacity: 0,
            duration: 0.7,
            stagger: 0.12,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: '.services-list-anim',
              start: 'top 82%',
              once: true,
            },
          });

        // Staggered process steps
        if (rootRef.current.querySelector('.process-card-anim'))
          gsap.from('.process-card-anim', {
            y: 24,
            opacity: 0,
            duration: 0.75,
            stagger: 0.12,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: '.process-grid-anim',
              start: 'top 82%',
              once: true,
            },
          });
      }, rootRef);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  const homeStructuredData = composeGraphSchema(
    buildOrganizationSchema(SITE_CONFIG),
    buildWebSiteSchema(SITE_CONFIG)
  );

  return (
    <div ref={rootRef}>
      <SeoHead
        title={
          seo?.defaultTitle || 'Brand Buddies — Digital Marketing & Website Development Agency India'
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
            <p className="hero-reveal text-balance text-[10px] font-medium uppercase tracking-[0.13em] text-[#595959] sm:text-[11px] sm:tracking-[0.22em]">
              {copy.agencyLabel}{' '}
              <span className="whitespace-nowrap">&middot; {SITE_CONFIG.location}</span>
            </p>
            <p className="hero-reveal hidden text-[11px] font-medium uppercase tracking-[0.22em] text-[#595959] sm:block">
              {SITE_CONFIG.tagline}
            </p>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 sm:mt-10 sm:gap-8 lg:mt-14 lg:grid-cols-12 lg:items-end lg:gap-12">
            <div className="lg:col-span-8">
              <h1 className="hero-reveal font-editorial text-[clamp(2rem,10.4vw,3.5rem)] font-normal leading-[1.05] sm:leading-[0.98] tracking-editorial text-[#080808] sm:text-6xl md:text-7xl lg:text-[clamp(3.8rem,6.1vw,5.25rem)]">
                {SITE_CONFIG.headline.split(/(?=&)/).map((part, index) => (
                  <span key={index} className={index ? 'italic sm:mt-1 sm:block' : ''}>
                    {part}
                  </span>
                ))}
              </h1>
            </div>

            <div className="hero-reveal lg:col-span-4 lg:pb-2">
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
          <div className="hero-reveal relative mt-7 grid sm:mt-12 grid-cols-1 gap-6 lg:mt-16 lg:grid-cols-12">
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
        <section className="border-b border-[#E5E5E5] bg-[#F5F4F0] py-12 sm:py-28 lg:py-32">
          <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
            <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
              <div className="scroll-reveal-block lg:col-span-6">
                <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#595959]">
                  About {SITE_CONFIG.brandName}
                </p>
                <h2 className="mt-5 font-editorial text-3xl leading-[1.08] tracking-editorial text-[#080808] sm:text-5xl">
                  {copy.goodDesignGetsAttentionGreat}
                </h2>
                <p className="mt-6 text-base leading-relaxed text-[#595959] sm:text-lg">
                  {copy.studioIntroduction}
                </p>
                <p className="mt-4 text-base leading-relaxed text-[#595959]">
                  {copy.weThenPlanHowCustomers}
                </p>

                <div className="mt-8">
                  <ArrowButton to="/about" variant="secondary">
                    {copy.ourStory}
                  </ArrowButton>
                </div>
              </div>

              <div className="scroll-reveal-block lg:col-span-6">
                <div className="editorial-image-frame aspect-[4/5] border border-[#E5E5E5]">
                  <EditorialImage
                    basePath={identity.aboutImage}
                    alt={identity.aboutAlt}
                    width={1400}
                    height={1867}
                    sizes="(max-width: 1024px) 100vw, 45vw"
                    className="h-full w-full object-cover grayscale"
                  />
                </div>
              </div>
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
