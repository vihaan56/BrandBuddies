import { Testimonials } from '../components/StudioSections';
import { usePublicContent } from '../PublicContent';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import SeoHead from '../components/SeoHead';
import Breadcrumbs from '../components/Breadcrumbs';
import EditorialImage, { imageSource } from '../components/EditorialImage';
import ArrowButton from '../components/ArrowButton';
import FinalCta from '../components/FinalCta';
import {
  buildBreadcrumbSchema,
  buildOrganizationSchema,
  buildTeamPersonSchemas,
  composeGraphSchema,
} from '../utils/seoSchema';

export default function AboutPage() {
  const { studio, identity, PROCESS_STAGES, TEAM_MEMBERS, PROJECTS, SITE_CONFIG, getServiceBySlug } =
    usePublicContent();
  const copy = studio.copyAbout;
  const breadcrumbItems = [
    { label: 'Home', to: '/' },
    { label: 'About', to: '/about' },
  ];

  const aboutStructuredData = composeGraphSchema(
    buildOrganizationSchema(SITE_CONFIG),
    buildBreadcrumbSchema(breadcrumbItems),
    ...buildTeamPersonSchemas(TEAM_MEMBERS)
  );

  return (
    <div>
      <SeoHead
        title={copy.metaTitle}
        rawTitle
        description={copy.metaDescription}
        path="/about"
        image={imageSource(identity.aboutImage)}
        imageAlt="Overhead monochrome photograph of Brand Buddies strategy and studio drafting materials"
        structuredData={aboutStructuredData}
      />

      {/* Editorial Header */}
      <section className="border-b border-[#E5E5E5] bg-[#FFFFFF] pb-9 pt-4 sm:pb-24 sm:pt-20">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
          <Breadcrumbs items={breadcrumbItems} />

          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#595959]">
            {copy.aboutTheStudio}
          </p>
          <h1 className="mt-5 max-w-5xl font-editorial text-4xl leading-[1.1] sm:leading-[1.02] tracking-editorial text-[#080808] sm:text-6xl lg:text-7xl">
            {copy.anIndependentDigitalGrowthStudio}
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#595959] sm:text-lg">
            {copy.brandBuddiesIsAnIndependent}
          </p>
        </div>
      </section>

      {/* Philosophy Split */}
      <section className="border-b border-[#E5E5E5] bg-[#F5F4F0] py-12 sm:py-28">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <div className="editorial-image-frame aspect-[4/5] border border-[#E5E5E5]">
                <EditorialImage
                  basePath={identity.aboutImage}
                  alt={identity.aboutAlt}
                  width={1400}
                  height={1867}
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="h-full w-full object-cover grayscale"
                />
              </div>
            </div>

            <div className="lg:col-span-7">
              <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#595959]">
                {copy.ourPhilosophy}
              </p>
              <h2 className="mt-4 font-editorial text-3xl leading-[1.1] tracking-editorial text-[#080808] sm:text-5xl">
                {copy.clarityIsTheHighestForm}
              </h2>
              <p className="mt-6 text-base leading-relaxed text-[#595959]">
                {copy.manyGrowingBusinessesStruggleWith}
              </p>
              <p className="mt-4 text-base leading-relaxed text-[#595959]">{copy.teamApproach}</p>
              <div className="mt-8 flex flex-wrap gap-4">
                <ArrowButton to="/services" variant="primary">
                  {copy.exploreCapabilities}
                </ArrowButton>
                <ArrowButton to="/work" variant="secondary">
                  {copy.viewConceptWork}
                </ArrowButton>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* What Makes Us Different */}
      <section className="border-b border-[#E5E5E5] bg-[#FFFFFF] py-12 sm:py-28">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#595959]">
            {copy.whatMakesUsDifferent}
          </p>
          <h2 className="mt-4 max-w-3xl font-editorial text-3xl tracking-editorial text-[#080808] sm:text-5xl">
            {copy.builtForBusinessesWhoValue}
          </h2>

          <div className="mt-12 grid grid-cols-1 gap-px border border-[#E5E5E5] bg-[#E5E5E5] md:grid-cols-2">
            {studio.principles.map((item, idx) => (
              <div key={item.title} className="bg-[#FFFFFF] p-8 sm:p-10">
                <span className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#595959]">
                  0{idx + 1}
                </span>
                <h3 className="mt-4 font-editorial text-2xl text-[#080808]">{item.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-[#595959] sm:text-base">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* OUR TEAM */}
      {TEAM_MEMBERS.length > 0 && (
        <section className="border-b border-[#E5E5E5] bg-[#F5F4F0] py-12 sm:py-28">
          <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
            <div className="flex flex-col justify-between gap-6 border-b border-[#E5E5E5] pb-8 md:flex-row md:items-end">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#595959]">
                  {copy.studioCollective}
                </p>
                <h2 className="mt-4 font-editorial text-3xl tracking-editorial text-[#080808] sm:text-5xl">
                  {copy.ourTeam}
                </h2>
              </div>
              <p className="max-w-md text-sm leading-relaxed text-[#595959] sm:text-base">
                {copy.weCollaborateAcrossBrandStrategy}
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {TEAM_MEMBERS.map((member) => (
                <article
                  key={member.index}
                  className="flex flex-col justify-between border border-[#E5E5E5] bg-[#FFFFFF] p-6"
                >
                  <div>
                    <div className="aspect-[4/5] w-full overflow-hidden border border-[#E5E5E5] bg-[#F5F4F0]">
                      {member.photo ? (
                        <img
                          src={member.photo}
                          alt={member.photoAlt || `${member.name} — ${member.role} at Brand Buddies`}
                          width={800}
                          height={1000}
                          loading="lazy"
                          className="h-full w-full object-cover grayscale"
                        />
                      ) : (
                        <div className="flex h-full w-full flex-col justify-between p-5">
                          <span className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#595959]">
                            Team {member.index}
                          </span>
                          <div className="my-auto flex flex-col items-center justify-center text-center">
                            <span className="font-editorial text-5xl italic text-[#080808]/20">
                              {member.index}
                            </span>
                            <span className="mt-3 text-[10px] font-medium uppercase tracking-[0.2em] text-[#595959]">
                              {member.name}
                            </span>
                          </div>
                          <span className="border-t border-[#E5E5E5] pt-3 text-[10px] uppercase tracking-[0.18em] text-[#595959]">
                            {SITE_CONFIG.brandName}
                          </span>
                        </div>
                      )}
                    </div>

                    <p className="mt-5 text-[11px] font-medium uppercase tracking-[0.18em] text-[#595959]">
                      {member.role}
                    </p>
                    <h3 className="mt-2 font-editorial text-2xl text-[#080808]">{member.name}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-[#595959]">{member.bio}</p>
                  </div>

                  {getServiceBySlug(member.serviceSlug) && (
                    <div className="mt-6 border-t border-[#E5E5E5] pt-4">
                      <Link
                        to={`/services/${member.serviceSlug}`}
                        className="bb-link-underline inline-flex min-h-[36px] items-center gap-1.5 text-xs font-medium uppercase tracking-[0.16em] text-[#080808]"
                      >
                        <span>{getServiceBySlug(member.serviceSlug).title}</span>
                        <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  )}
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Selected Projects Quick Links */}
      {PROJECTS.length > 0 && (
        <section className="border-b border-[#E5E5E5] bg-[#FFFFFF] py-12 sm:py-20">
          <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
            <div className="flex flex-col justify-between gap-4 border-b border-[#E5E5E5] pb-6 sm:flex-row sm:items-end">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#595959]">
                  {copy.selectedConceptStudies}
                </p>
                <h2 className="mt-3 font-editorial text-2xl tracking-editorial text-[#080808] sm:text-4xl">
                  {copy.exploreRecentWebsiteBrandConcepts}
                </h2>
              </div>
              <Link
                to="/work"
                className="bb-link-underline inline-flex min-h-[40px] items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-[#080808]"
              >
                <span>{copy.allConceptWork}</span>
                <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {PROJECTS.map((project) => (
                <Link
                  key={project.slug}
                  to={`/work/${project.slug}`}
                  className="group flex flex-col justify-between border border-[#E5E5E5] p-6 transition-colors hover:border-[#080808]"
                >
                  <div>
                    <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#595959]">
                      {project.category}
                    </span>
                    <h3 className="mt-2 font-editorial text-2xl text-[#080808]">{project.title}</h3>
                  </div>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.16em] text-[#080808]">
                    <span>{copy.viewCaseStudy}</span>
                    <ArrowUpRight
                      aria-hidden="true"
                      className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none"
                    />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Working Process */}
      <section className="dark-surface bg-[#080808] py-12 text-[#FFFFFF] sm:py-28">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#FFFFFF]/55">
            {copy.workingProcess}
          </p>
          <h2 className="mt-4 font-editorial text-3xl tracking-editorial text-[#FFFFFF] sm:text-5xl">
            {copy.howWeWorkTogether}
          </h2>

          <div className="mt-12 grid grid-cols-1 gap-8 border-t border-[#FFFFFF]/15 pt-10 md:grid-cols-2 lg:grid-cols-4">
            {PROCESS_STAGES.map((stage) => (
              <div key={stage.step}>
                <span className="text-xs font-medium uppercase tracking-[0.2em] text-[#FFFFFF]/50">
                  {stage.step}
                </span>
                <h3 className="mt-3 font-editorial text-2xl uppercase text-[#FFFFFF]">{stage.title}</h3>
                <p className="mt-2 text-sm text-[#FFFFFF]/85">{stage.subtitle}</p>
                <p className="mt-3 text-sm leading-relaxed text-[#FFFFFF]/60">{stage.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Testimonials />
      <FinalCta />
    </div>
  );
}
