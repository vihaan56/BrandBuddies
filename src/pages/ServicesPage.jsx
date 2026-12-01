import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, Check } from 'lucide-react';
import SeoHead from '../components/SeoHead';
import ArrowButton from '../components/ArrowButton';
import FinalCta from '../components/FinalCta';
import { SERVICES, getServiceBySlug } from '../data/services';

export default function ServicesPage() {
  const { slug } = useParams();
  const activeService = slug ? getServiceBySlug(slug) : null;

  if (slug && !activeService) {
    return (
      <section className="mx-auto max-w-[1380px] px-5 py-28 sm:px-8 lg:px-12">
        <SeoHead
          title="Service Not Found"
          description="The requested Brand Buddies service page could not be found."
          path={`/services/${slug}`}
        />
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#595959]">404</p>
        <h1 className="mt-4 font-editorial text-4xl text-[#080808] sm:text-6xl">
          Service Not Found
        </h1>
        <div className="mt-8">
          <ArrowButton to="/services" variant="primary">
            View All Services
          </ArrowButton>
        </div>
      </section>
    );
  }

  // Dedicated service route view (/services/:slug)
  if (activeService) {
    return (
      <div>
        <SeoHead
          title={activeService.title}
          description={`${activeService.summary} Explore deliverables, process, and business value from Brand Buddies.`}
          path={`/services/${activeService.slug}`}
        />

        <section className="border-b border-[#E5E5E5] bg-[#FFFFFF] pb-16 pt-12 sm:pb-24 sm:pt-16">
          <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
            <Link
              to="/services"
              className="inline-flex min-h-[44px] items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-[#595959] transition-colors hover:text-[#080808]"
            >
              <ArrowLeft aria-hidden="true" className="h-4 w-4" />
              <span>All Services</span>
            </Link>

            <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-8">
                <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#595959]">
                  Service {activeService.number}
                </p>
                <h1 className="mt-4 font-editorial text-4xl leading-[1.02] tracking-editorial text-[#080808] sm:text-6xl lg:text-7xl">
                  {activeService.title}
                </h1>
              </div>
              <div className="lg:col-span-4">
                <p className="text-base leading-relaxed text-[#595959]">{activeService.intro}</p>
              </div>
            </div>
          </div>
        </section>

        <section className="border-b border-[#E5E5E5] bg-[#F5F4F0] py-20 sm:py-24">
          <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <h2 className="font-editorial text-3xl text-[#080808]">Core Deliverables</h2>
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
                <h2 className="font-editorial text-3xl text-[#080808]">Execution Process</h2>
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
                  <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#595959]">
                    Intended Business Value
                  </p>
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
                to={`/contact?service=${encodeURIComponent(activeService.title)}`}
                variant="primary"
              >
                Enquire About This Service
              </ArrowButton>
            </div>
          </div>
        </section>

        <FinalCta />
      </div>
    );
  }

  // Overview page (/services)
  return (
    <div>
      <SeoHead
        title="Services"
        description="Explore Brand Buddies services: website development, digital marketing, search engine optimization (SEO), and branding & creative strategy."
        path="/services"
      />

      <section className="border-b border-[#E5E5E5] bg-[#FFFFFF] pb-16 pt-14 sm:pb-24 sm:pt-20">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#595959]">
            Services &amp; Capabilities
          </p>
          <h1 className="mt-5 max-w-4xl font-editorial text-4xl leading-[1.02] tracking-editorial text-[#080808] sm:text-6xl lg:text-7xl">
            Integrated Digital Craft for Growing Businesses.
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#595959] sm:text-lg">
            Each service is structured to eliminate fragmentation—combining thoughtful design,
            reliable engineering, and disciplined marketing without inflated promises.
          </p>

          {/* Quick Jump Anchors */}
          <nav aria-label="Services index" className="mt-10 flex flex-wrap gap-3">
            {SERVICES.map((service) => (
              <a
                key={service.slug}
                href={`#${service.slug}`}
                className="inline-flex min-h-[44px] items-center border border-[#E5E5E5] px-4 py-2 text-xs font-medium uppercase tracking-[0.16em] text-[#080808] transition-colors hover:border-[#080808] hover:bg-[#080808] hover:text-[#FFFFFF]"
              >
                {service.number} &mdash; {service.shortTitle}
              </a>
            ))}
          </nav>
        </div>
      </section>

      <div className="divide-y divide-[#E5E5E5]">
        {SERVICES.map((service, idx) => (
          <section
            key={service.slug}
            id={service.slug}
            className={`py-20 sm:py-24 ${idx % 2 === 1 ? 'bg-[#F5F4F0]' : 'bg-[#FFFFFF]'}`}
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
                      to={`/contact?service=${encodeURIComponent(service.title)}`}
                      variant="primary"
                    >
                      Enquire Now
                    </ArrowButton>
                    <Link
                      to={`/services/${service.slug}`}
                      className="inline-flex min-h-[48px] items-center gap-2 border border-[#080808] px-5 py-3 text-xs font-medium uppercase tracking-[0.16em] text-[#080808] transition-colors hover:bg-[#080808] hover:text-[#FFFFFF]"
                    >
                      <span>Dedicated Page</span>
                      <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
                    </Link>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:col-span-7">
                  <div className="border border-[#E5E5E5] bg-[#FFFFFF] p-7">
                    <h3 className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#595959]">
                      Deliverables
                    </h3>
                    <ul className="mt-5 space-y-3 text-sm text-[#080808]">
                      {service.deliverables.map((item) => (
                        <li key={item} className="flex items-start gap-2.5">
                          <span aria-hidden="true" className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-[#080808]" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex flex-col justify-between border border-[#E5E5E5] bg-[#FFFFFF] p-7">
                    <div>
                      <h3 className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#595959]">
                        Process &amp; Value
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
        ))}
      </div>

      <FinalCta />
    </div>
  );
}
