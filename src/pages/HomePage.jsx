import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';
import SeoHead from '../components/SeoHead';
import BrandLogo from '../components/BrandLogo';
import ArrowButton from '../components/ArrowButton';
import EditorialImage from '../components/EditorialImage';
import ProjectCard from '../components/ProjectCard';
import FinalCta from '../components/FinalCta';
import { SERVICES } from '../data/services';
import { PROJECTS } from '../data/projects';
import { PROCESS_STAGES } from '../data/process';
import { SITE_CONFIG } from '../config/site';

gsap.registerPlugin(ScrollTrigger);

export default function HomePage() {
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

  const organizationLd = {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    name: SITE_CONFIG.brandName,
    description:
      'Four-founder independent digital creative studio in India providing website development, digital marketing, SEO, and branding strategy.',
    email: SITE_CONFIG.email,
    areaServed: 'India',
  };

  return (
    <div ref={rootRef}>
      <SeoHead
        description="Brand Buddies is an independent four-founder digital creative studio in India crafting bespoke websites, digital marketing, SEO, and brand strategy."
        path="/"
        structuredData={organizationLd}
      />

      {/* 1. HERO SECTION */}
      <section className="border-b border-[#E5E5E5] bg-[#FFFFFF] pb-16 pt-10 sm:pb-24 sm:pt-14 lg:pb-28 lg:pt-16">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E5E5] pb-5">
            <p className="hero-reveal text-[11px] font-medium uppercase tracking-[0.22em] text-[#595959]">
              INDEPENDENT DIGITAL CREATIVE STUDIO
            </p>
            <p className="hero-reveal text-[11px] font-medium uppercase tracking-[0.22em] text-[#595959]">
              {SITE_CONFIG.tagline}
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-10 lg:mt-14 lg:grid-cols-12 lg:items-end lg:gap-12">
            <div className="lg:col-span-8">
              <h1 className="hero-reveal font-editorial text-[2.75rem] font-normal leading-[0.98] tracking-editorial text-[#080808] sm:text-6xl md:text-7xl lg:text-[5.25rem]">
                WE MAKE BRANDS
                <span className="mt-1 block italic">IMPOSSIBLE TO IGNORE.</span>
              </h1>
            </div>

            <div className="hero-reveal lg:col-span-4 lg:pb-2">
              <p className="text-base leading-relaxed text-[#595959] sm:text-[17px]">
                We build meaningful digital experiences, powerful websites and marketing strategies
                that help ambitious businesses grow.
              </p>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
                <ArrowButton to="/work" variant="primary" className="w-full sm:w-auto">
                  EXPLORE OUR WORK
                </ArrowButton>
                <ArrowButton to="/contact" variant="secondary" className="w-full sm:w-auto">
                  START A PROJECT
                </ArrowButton>
              </div>
            </div>
          </div>

          {/* Monochrome Architectural Hero Frame + Monogram Seal */}
          <div className="hero-reveal relative mt-12 grid grid-cols-1 gap-6 lg:mt-16 lg:grid-cols-12">
            <div className="editorial-image-frame relative aspect-[16/10] border border-[#E5E5E5] lg:col-span-9 lg:aspect-[16/9]">
              <EditorialImage
                basePath="/images/hero-studio"
                alt="Monochrome architectural view of the Brand Buddies creative studio environment"
                width={1400}
                height={788}
                sizes="(max-width: 1024px) 100vw, 75vw"
                priority
                className="h-full w-full object-cover grayscale"
              />
            </div>

            <div className="flex flex-col justify-between border border-[#E5E5E5] bg-[#F5F4F0] p-7 sm:p-8 lg:col-span-3">
              <div className="flex items-start justify-between">
                <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#595959]">
                  Studio Seal
                </span>
                <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#595959]">
                  India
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
                  Four Founders. One Studio.
                </p>
                <p className="mt-2 text-xs leading-relaxed text-[#595959]">
                  Web development, SEO, digital marketing, and creative direction built specifically
                  for growing SMBs.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. ABOUT INTRODUCTION */}
      <section className="border-b border-[#E5E5E5] bg-[#F5F4F0] py-20 sm:py-28 lg:py-32">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="scroll-reveal-block lg:col-span-6">
              <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#595959]">
                About Brand Buddies
              </p>
              <h2 className="mt-5 font-editorial text-3xl leading-[1.08] tracking-editorial text-[#080808] sm:text-5xl">
                GOOD DESIGN GETS ATTENTION. GREAT STRATEGY GETS RESULTS.
              </h2>
              <p className="mt-6 text-base leading-relaxed text-[#595959] sm:text-lg">
                Founded by four digital practitioners in India, Brand Buddies unites editorial
                design, modern web engineering, search visibility, and performance marketing under
                one roof. We help small and medium-sized businesses move past forgettable templates
                to build a digital presence that commands confidence.
              </p>
              <p className="mt-4 text-base leading-relaxed text-[#595959]">
                Every engagement starts with commercial clarity: who your buyers are, what sets
                your business apart, and how your website and marketing channels work together to
                create real momentum.
              </p>

              <div className="mt-8">
                <ArrowButton to="/about" variant="secondary">
                  Inside The Studio
                </ArrowButton>
              </div>
            </div>

            <div className="scroll-reveal-block lg:col-span-6">
              <div className="editorial-image-frame aspect-[4/5] border border-[#E5E5E5]">
                <EditorialImage
                  basePath="/images/about-editorial"
                  alt="Overhead monochrome photograph of design strategy layout sheets and architectural drafting tools"
                  width={1050}
                  height={1400}
                  sizes="(max-width: 1024px) 100vw, 45vw"
                  className="h-full w-full object-cover grayscale"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. SERVICES SECTION */}
      <section className="border-b border-[#E5E5E5] bg-[#FFFFFF] py-20 sm:py-28 lg:py-32">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
          <div className="flex flex-col justify-between gap-6 border-b border-[#E5E5E5] pb-8 md:flex-row md:items-end">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#595959]">
                Capabilities
              </p>
              <h2 className="mt-4 font-editorial text-3xl tracking-editorial text-[#080808] sm:text-5xl">
                Four Disciplines. One Cohesive System.
              </h2>
            </div>
            <Link
              to="/services"
              className="bb-link-underline inline-flex min-h-[44px] items-center gap-2 self-start text-xs font-medium uppercase tracking-[0.18em] text-[#080808] md:self-auto"
            >
              <span>All Services</span>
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
                  onMouseEnter={() => setActiveService(index)}
                >
                  <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
                    <div className="flex items-baseline gap-5 lg:col-span-5">
                      <span className="text-xs font-medium uppercase tracking-[0.2em] text-[#595959]">
                        {service.number}
                      </span>
                      <button
                        type="button"
                        onClick={() => setActiveService(isOpen ? -1 : index)}
                        aria-expanded={isOpen}
                        className="text-left font-editorial text-2xl tracking-tight text-[#080808] transition-opacity hover:opacity-75 sm:text-4xl"
                      >
                        {service.title}
                      </button>
                    </div>

                    <div className="lg:col-span-5">
                      <p className="text-base leading-relaxed text-[#595959]">
                        {service.summary}
                      </p>

                      {isOpen && (
                        <ul className="mt-5 grid grid-cols-1 gap-2 border-t border-[#E5E5E5] pt-4 text-xs text-[#080808] sm:grid-cols-2">
                          {service.deliverables.slice(0, 4).map((item) => (
                            <li key={item} className="flex items-start gap-2">
                              <span aria-hidden="true" className="mt-1.5 h-1 w-1 shrink-0 bg-[#080808]" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <div className="flex items-center gap-4 lg:col-span-2 lg:justify-end">
                      <Link
                        to={`/services/${service.slug}`}
                        aria-label={`Explore ${service.title}`}
                        className="group inline-flex min-h-[44px] items-center gap-2 border border-[#E5E5E5] px-4 py-2 text-xs font-medium uppercase tracking-[0.16em] text-[#080808] transition-colors hover:border-[#080808] hover:bg-[#080808] hover:text-[#FFFFFF]"
                      >
                        <span>Details</span>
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

      {/* 4. PORTFOLIO SECTION */}
      <section className="border-b border-[#E5E5E5] bg-[#FFFFFF] py-20 sm:py-28 lg:py-32">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
          <div className="flex flex-col justify-between gap-6 border-b border-[#E5E5E5] pb-8 md:flex-row md:items-end">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#595959]">
                Selected Concept Portfolio
              </p>
              <h2 className="mt-4 font-editorial text-3xl tracking-editorial text-[#080808] sm:text-5xl">
                Built Across Industries.
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#595959]">
                Demonstration concept studies illustrating our design and engineering standards
                across hospitality, salons, real estate, and advisory firms.
              </p>
            </div>
            <Link
              to="/work"
              className="bb-link-underline inline-flex min-h-[44px] items-center gap-2 self-start text-xs font-medium uppercase tracking-[0.18em] text-[#080808] md:self-auto"
            >
              <span>View Portfolio</span>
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

      {/* 5. OUR PROCESS */}
      <section className="dark-surface bg-[#080808] py-20 text-[#FFFFFF] sm:py-28 lg:py-32">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
          <div className="flex flex-col justify-between gap-6 border-b border-[#FFFFFF]/15 pb-8 md:flex-row md:items-end">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#FFFFFF]/60">
                Our Process
              </p>
              <h2 className="mt-4 font-editorial text-3xl tracking-editorial text-[#FFFFFF] sm:text-5xl">
                Structured From First Brief to Growth.
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-[#FFFFFF]/65">
              Four clear stages keep every founder, designer, developer, and strategist aligned on
              outcomes.
            </p>
          </div>

          <div className="process-grid-anim mt-12 grid grid-cols-1 gap-px bg-[#FFFFFF]/15 sm:grid-cols-2 lg:grid-cols-4">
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

      {/* 6. FINAL CTA */}
      <FinalCta />
    </div>
  );
}
