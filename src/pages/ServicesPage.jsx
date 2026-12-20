import { enquiryLink } from '../utils/enquiry';
import { Packages, Audit, Questions } from '../components/StudioSections';
import { usePublicContent } from '../PublicContent';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, Check } from 'lucide-react';
import SeoHead from '../components/SeoHead';
import Breadcrumbs from '../components/Breadcrumbs';
import ArrowButton from '../components/ArrowButton';
import FinalCta from '../components/FinalCta';
import {
  buildBreadcrumbSchema,
  buildOrganizationSchema,
  buildServiceSchema,
  composeGraphSchema,
} from '../utils/seoSchema';

export default function ServicesPage() {
  const {
    studio,
    identity,
    SERVICES,
    INSIGHTS,
    PROJECTS,
    getServiceBySlug,
    getProjectBySlug,
    getInsightBySlug,
    SITE_CONFIG,
  } = usePublicContent();
  const copy = studio.copyServices;
  const { slug } = useParams();
  const activeService = slug ? getServiceBySlug(slug) : null;

  if (slug && !activeService) {
    return (
      <section className="mx-auto max-w-[1380px] px-5 py-28 sm:px-8 lg:px-12">
        <SeoHead
          title="Service Not Found"
          description="The requested Brand Buddies service page could not be found."
          path={`/services/${slug}`}
          noIndex
        />
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#595959]">404</p>
        <h1 className="mt-4 font-editorial text-4xl text-[#080808] sm:text-6xl">
          {copy.serviceNotFound}
        </h1>
        <div className="mt-8">
          <ArrowButton to="/services" variant="primary">
            {copy.viewAllServices}
          </ArrowButton>
        </div>
      </section>
    );
  }

  // Dedicated service route view (/services/:slug)
  if (activeService) {
    const breadcrumbItems = [
      { label: 'Home', to: '/' },
      { label: 'Services', to: '/services' },
      { label: activeService.title, to: `/services/${activeService.slug}` },
    ];

    const relatedServices = SERVICES.filter((s) => s.slug !== activeService.slug);
    const relatedProjects = [...new Set([
      ...(activeService.relatedProjects || []).map(getProjectBySlug).filter(Boolean),
      ...PROJECTS.filter(project => project.serviceSlugs?.includes(slug)),
    ])];
    const relatedInsights = [...new Set([
      ...(activeService.relatedInsights || []).map(getInsightBySlug).filter(Boolean),
      ...INSIGHTS.filter(post => post.relatedServiceSlug === slug),
    ])];

    const serviceStructuredData = composeGraphSchema(
      buildOrganizationSchema(SITE_CONFIG),
      buildServiceSchema(activeService),
      buildBreadcrumbSchema(breadcrumbItems)
    );

    return (
      <div>
        <SeoHead
          title={activeService.seoTitle || activeService.title}
          description={activeService.seoDescription || activeService.summary}
          path={`/services/${activeService.slug}`}
          structuredData={serviceStructuredData}
        />

        <section className="border-b border-[#E5E5E5] bg-[#FFFFFF] pb-16 pt-12 sm:pb-24 sm:pt-16">
          <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
            <Breadcrumbs items={breadcrumbItems} />

            <Link
              to="/services"
              className="inline-flex min-h-[44px] items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-[#595959] transition-colors hover:text-[#080808]"
            >
              <ArrowLeft aria-hidden="true" className="h-4 w-4" />
              <span>{copy.allServices}</span>
            </Link>

            <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-8">
                <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#595959]">
                  Service {activeService.number} &middot; India
                </p>
                <h1 className="mt-4 font-editorial text-4xl leading-[1.1] sm:leading-[1.02] tracking-editorial text-[#080808] sm:text-6xl lg:text-7xl">
                  {activeService.title}
                </h1>
              </div>
              <div className="lg:col-span-4">
                <p className="text-base leading-relaxed text-[#595959]">{activeService.intro}</p>
              </div>
            </div>
          </div>
        </section>

        <section className="border-b border-[#E5E5E5] bg-[#F5F4F0] py-12 sm:py-24">
          <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <h2 className="font-editorial text-3xl text-[#080808]">{copy.coreDeliverables}</h2>
                <ul className="mt-6 space-y-4">
                  {activeService.deliverables.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-3 border-b border-[#E5E5E5] pb-4 text-sm text-[#080808] sm:text-base"
                    >
                      <Check aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-[#080808]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="lg:col-span-6">
                <h2 className="font-editorial text-3xl text-[#080808]">{copy.executionProcess}</h2>
                <ol className="mt-6 space-y-4">
                  {activeService.process.map((step, idx) => (
                    <li
                      key={step}
                      className="flex items-baseline gap-4 border border-[#E5E5E5] bg-[#FFFFFF] p-5"
                    >
                      <span className="text-xs font-medium uppercase tracking-[0.2em] text-[#595959]">
                        0{idx + 1}
                      </span>
                      <span className="text-sm font-medium text-[#080808] sm:text-base">{step}</span>
                    </li>
                  ))}
                </ol>

                <div className="mt-8 border border-[#E5E5E5] bg-[#FFFFFF] p-7">
                  <h3 className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#595959]">
                    {copy.intendedBusinessValue}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#080808] sm:text-base">
                    {activeService.businessValue}
                  </p>
                  <div className="mt-6 flex flex-wrap gap-2">
                    {activeService.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="border border-[#E5E5E5] px-3 py-1 text-[11px] uppercase tracking-[0.14em] text-[#595959]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-12 flex flex-wrap items-center justify-between gap-6 border-t border-[#E5E5E5] pt-10">
              <p className="font-editorial text-2xl text-[#080808]">
                Ready to discuss {activeService.title.toLowerCase()} for your business?
              </p>
              <ArrowButton
                to={enquiryLink(activeService.title)}
                variant="primary"
              >
                Enquire About {activeService.shortTitle}
              </ArrowButton>
            </div>
          </div>
        </section>

        {/* Related Portfolio Case Studies & Insights */}
        <section className="border-b border-[#E5E5E5] bg-[#FFFFFF] py-12 sm:py-20">
          <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#595959]">
                  {copy.selectedConceptCaseStudies}
                </p>
                <h2 className="mt-3 font-editorial text-3xl text-[#080808]">
                  {copy.appliedPortfolioWork}
                </h2>
                <div className="mt-6 space-y-4">
                  {relatedProjects.map((proj) => (
                    <Link
                      key={proj.slug}
                      to={`/work/${proj.slug}`}
                      className="group flex items-center justify-between border border-[#E5E5E5] p-5 transition-colors hover:border-[#080808]"
                    >
                      <div>
                        <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#595959]">
                          {proj.category}
                        </span>
                        <h3 className="mt-1 font-editorial text-2xl text-[#080808]">{proj.title}</h3>
                      </div>
                      <ArrowUpRight
                        aria-hidden="true"
                        className="h-4 w-4 text-[#080808] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none"
                      />
                    </Link>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-6">
                <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#595959]">
                  {copy.furtherReading}
                </p>
                <h2 className="mt-3 font-editorial text-3xl text-[#080808]">
                  {copy.relatedInsightsStrategyNotes}
                </h2>
                <div className="mt-6 space-y-4">
                  {relatedInsights.map((article) => (
                    <Link
                      key={article.slug}
                      to={`/insights/${article.slug}`}
                      className="group flex items-center justify-between gap-4 border border-[#E5E5E5] p-5 transition-colors hover:border-[#080808]"
                    >
                      <div>
                        <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#595959]">
                          {article.category} &middot; {article.readTime}
                        </span>
                        <h3 className="mt-1 font-editorial text-xl text-[#080808]">{article.title}</h3>
                      </div>
                      <ArrowUpRight
                        aria-hidden="true"
                        className="h-4 w-4 shrink-0 text-[#080808] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none"
                      />
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-14 border-t border-[#E5E5E5] pt-10">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 className="font-editorial text-2xl text-[#080808]">
                  {copy.exploreComplementaryServices}
                </h2>
                <Link
                  to="/services"
                  className="bb-link-underline text-xs font-medium uppercase tracking-[0.16em] text-[#080808]"
                >
                  View All Services Overview
                </Link>
              </div>
              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
                {relatedServices.map((rel) => (
                  <Link
                    key={rel.slug}
                    to={`/services/${rel.slug}`}
                    className="group flex flex-col justify-between border border-[#E5E5E5] p-5 transition-colors hover:border-[#080808]"
                  >
                    <div>
                      <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#595959]">
                        {rel.number}
                      </span>
                      <h3 className="mt-2 font-editorial text-xl text-[#080808]">{rel.title}</h3>
                    </div>
                    <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.16em] text-[#080808]">
                      <span>Explore {rel.shortTitle}</span>
                      <ArrowUpRight
                        aria-hidden="true"
                        className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none"
                      />
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>

        <FinalCta />
      </div>
    );
  }

  // Overview page (/services)
  const overviewBreadcrumbs = [
    { label: 'Home', to: '/' },
    { label: 'Services', to: '/services' },
  ];

  const servicesOverviewLd = composeGraphSchema(
    buildOrganizationSchema(SITE_CONFIG),
    buildBreadcrumbSchema(overviewBreadcrumbs)
  );

  return (
    <div>
      <SeoHead
        title={copy.metaTitle}
        rawTitle
        description={copy.metaDescription}
        path="/services"
        structuredData={servicesOverviewLd}
      />

      <section className="border-b border-[#E5E5E5] bg-[#FFFFFF] pb-9 pt-4 sm:pb-24 sm:pt-20">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
          <Breadcrumbs items={overviewBreadcrumbs} />

          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#595959]">
            {copy.servicesCapabilitiesIndia}
          </p>
          <h1 className="mt-5 max-w-4xl font-editorial text-4xl leading-[1.1] sm:leading-[1.02] tracking-editorial text-[#080808] sm:text-6xl lg:text-7xl">
            {copy.websiteDevelopmentSeoDigitalMarketing}
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#595959] sm:text-lg">
            {copy.eachServiceIsStructuredFor}
          </p>

          {/* Quick Jump Anchors */}
          <nav
            aria-label="Services index"
            className="mt-6 grid gap-2 sm:mt-10 sm:flex sm:flex-wrap sm:gap-3"
          >
            {SERVICES.map((service) => (
              <a
                key={service.slug}
                href={`#${service.slug}`}
                className="inline-flex min-h-12 items-center justify-between gap-2 border border-[#E5E5E5] px-4 py-2 text-[11px] font-medium uppercase tracking-[0.1em] sm:text-xs sm:tracking-[0.16em] text-[#080808] transition-colors hover:border-[#080808] hover:bg-[#080808] hover:text-[#FFFFFF]"
              >
                <span>
                  {service.number} &mdash; {service.shortTitle}
                </span>
                <ArrowUpRight aria-hidden="true" className="size-4 shrink-0 rotate-135 sm:hidden" />
              </a>
            ))}
          </nav>
        </div>
      </section>

      <div className="divide-y divide-[#E5E5E5]">
        {SERVICES.map((service, idx) => {
          const serviceProjects = (service.relatedProjects || []).map(getProjectBySlug).filter(Boolean);

          return (
            <section
              key={service.slug}
              id={service.slug}
              className={`scroll-mt-20 py-12 sm:py-24 ${idx % 2 === 1 ? 'bg-[#F5F4F0]' : 'bg-[#FFFFFF]'}`}
            >
              <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
                <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
                  <div className="lg:col-span-5">
                    <span className="text-xs font-medium uppercase tracking-[0.22em] text-[#595959]">
                      {service.number} &mdash; Discipline
                    </span>
                    <h2 className="mt-4 font-editorial text-3xl tracking-editorial text-[#080808] sm:text-5xl">
                      {service.title}
                    </h2>
                    <p className="mt-5 text-base leading-relaxed text-[#595959]">{service.intro}</p>

                    <div className="mt-8 flex flex-wrap gap-3">
                      <ArrowButton
                        to={enquiryLink(service.title)}
                        variant="primary"
                      >
                        Enquire About {service.shortTitle}
                      </ArrowButton>
                      <Link
                        to={`/services/${service.slug}`}
                        className="inline-flex min-h-[48px] items-center gap-2 border border-[#080808] px-5 py-3 text-xs font-medium uppercase tracking-[0.16em] text-[#080808] transition-colors hover:bg-[#080808] hover:text-[#FFFFFF]"
                      >
                        <span>Explore {service.shortTitle}</span>
                        <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
                      </Link>
                    </div>

                    {serviceProjects.length > 0 && (
                      <div className="mt-8 border-t border-[#E5E5E5] pt-5">
                        <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#595959]">
                          {copy.relevantCaseStudies}
                        </p>
                        <div className="mt-2.5 flex flex-wrap gap-x-5 gap-y-2">
                          {serviceProjects.map((proj) => (
                            <Link
                              key={proj.slug}
                              to={`/work/${proj.slug}`}
                              className="bb-link-underline inline-flex items-center gap-1 text-xs font-medium uppercase tracking-[0.14em] text-[#080808]"
                            >
                              <span>{proj.title}</span>
                              <ArrowUpRight aria-hidden="true" className="h-3 w-3" />
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:col-span-7">
                    <div className="border border-[#E5E5E5] bg-[#FFFFFF] p-7">
                      <h3 className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#595959]">
                        {copy.deliverables}
                      </h3>
                      <ul className="mt-5 space-y-3 text-sm text-[#080808]">
                        {service.deliverables.map((item) => (
                          <li key={item} className="flex items-start gap-2.5">
                            <span
                              aria-hidden="true"
                              className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-[#080808]"
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="flex flex-col justify-between border border-[#E5E5E5] bg-[#FFFFFF] p-7">
                      <div>
                        <h3 className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#595959]">
                          {copy.processValue}
                        </h3>
                        <ol className="mt-5 space-y-2.5 text-sm text-[#080808]">
                          {service.process.map((step, i) => (
                            <li key={step}>
                              <span className="mr-2 font-medium text-[#595959]">0{i + 1}.</span>
                              {step}
                            </li>
                          ))}
                        </ol>
                      </div>
                      <p className="mt-6 border-t border-[#E5E5E5] pt-4 text-xs leading-relaxed text-[#595959]">
                        {service.businessValue}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          );
        })}
      </div>

      <Packages />
      <Audit />
      <Questions />
      <FinalCta />
    </div>
  );
}
