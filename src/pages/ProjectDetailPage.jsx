import { Results } from '../components/StudioSections';
import { usePublicContent } from '../PublicContent';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, Monitor, Smartphone } from 'lucide-react';
import SeoHead from '../components/SeoHead';
import Breadcrumbs from '../components/Breadcrumbs';
import ArrowButton from '../components/ArrowButton';
import EditorialImage, { imageSource } from '../components/EditorialImage';
import FinalCta from '../components/FinalCta';
import { buildBreadcrumbSchema, buildOrganizationSchema, composeGraphSchema } from '../utils/seoSchema';

export default function ProjectDetailPage() {
  const { studio, identity, PROJECTS, INSIGHTS, getProjectBySlug, getServiceBySlug, SITE_CONFIG } =
    usePublicContent();
  const copy = studio.copyProjectDetail;
  const { slug } = useParams();
  const [deviceView, setDeviceView] = useState('desktop');
  const project = getProjectBySlug(slug);

  if (!project) {
    return (
      <section className="mx-auto max-w-[1380px] px-5 py-28 sm:px-8 lg:px-12">
        <SeoHead
          title="Project Not Found"
          description="The requested Brand Buddies portfolio project could not be found."
          path={`/work/${slug}`}
          noIndex
        />
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#595959]">404</p>
        <h1 className="mt-4 font-editorial text-4xl text-[#080808] sm:text-6xl">
          {copy.projectNotFound}
        </h1>
        <div className="mt-8">
          <ArrowButton to="/work" variant="primary">
            {copy.backToPortfolio}
          </ArrowButton>
        </div>
      </section>
    );
  }

  const portrait = project.imageBase === '/images/richa-makeovers.jpg';
  const frameRatio = portrait ? 'aspect-[1179/1494]' : 'aspect-[4/3]';
  const currentIdx = PROJECTS.findIndex((p) => p.slug === project.slug);
  const nextProject = PROJECTS[(currentIdx + 1) % PROJECTS.length];
  const reading = INSIGHTS.filter(post => post.relatedProjectSlugs?.includes(slug)
    || project.serviceSlugs?.includes(post.relatedServiceSlug)).slice(0, 3);
  const relatedProjects = PROJECTS.filter((p) => p.slug !== project.slug);
  const usedServices = (project.serviceSlugs || []).map(getServiceBySlug).filter(Boolean);

  const breadcrumbItems = [
    { label: 'Home', to: '/' },
    { label: 'Work', to: '/work' },
    { label: project.title, to: `/work/${project.slug}` },
  ];

  const projectStructuredData = composeGraphSchema(
    buildOrganizationSchema(SITE_CONFIG),
    buildBreadcrumbSchema(breadcrumbItems)
  );

  return (
    <div>
      <SeoHead
        title={project.seoTitle || project.title}
        description={project.seoDescription || project.summary}
        path={`/work/${project.slug}`}
        image={imageSource(project.imageBase)}
        imageAlt={project.imageAlt}
        structuredData={projectStructuredData}
      />

      {/* Project Hero */}
      <section className="border-b border-[#E5E5E5] bg-[#FFFFFF] pb-14 pt-12 sm:pb-20 sm:pt-16">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
          <Breadcrumbs items={breadcrumbItems} />

          <Link
            to="/work"
            className="inline-flex min-h-[44px] items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-[#595959] transition-colors hover:text-[#080808]"
          >
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            <span>{copy.allWork}</span>
          </Link>

          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <div className="flex flex-wrap items-center gap-3">
                <span className="border border-[#080808] px-3 py-1 text-[10px] font-medium uppercase tracking-[0.2em] text-[#080808]">
                  {project.statusLabel}
                </span>
                <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#595959]">
                  {project.category}
                </span>
              </div>

              <h1 className="mt-5 font-editorial text-4xl leading-[1.1] sm:leading-[1.02] tracking-editorial text-[#080808] sm:text-6xl lg:text-7xl">
                {project.title}
              </h1>
            </div>

            <div className="lg:col-span-4">
              <p className="text-base leading-relaxed text-[#595959]">{project.summary}</p>
              {/^https:\/\//i.test(project.mockup?.liveUrl || '') && (
                <a href={project.mockup.liveUrl} target="_blank" rel="noopener noreferrer"
                  className="mt-5 inline-flex min-h-11 items-center gap-2 border-b border-black text-sm">
                  Visit live website <ArrowUpRight aria-hidden="true" size={16} />
                </a>
              )}
            </div>
          </div>

          {/* Lead Image */}
          <div className={`editorial-image-frame mt-12 border border-[#E5E5E5] ${portrait
            ? 'mx-auto w-full max-w-[min(42rem,63svh)] aspect-[1179/1494]'
            : 'aspect-[16/9]'}`}>
            <EditorialImage
              basePath={project.imageBase}
              alt={project.imageAlt}
              width={1400}
              height={1050}
              sizes="100vw"
              priority
              className={portrait ? 'h-full w-full object-contain grayscale' : 'h-full w-full object-cover grayscale'}
            />
          </div>
        </div>
      </section>

      {/* Objectives, Deliverables & Tech Stack */}
      <section className="border-b border-[#E5E5E5] bg-[#F5F4F0] py-12 sm:py-24">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#595959]">
                {copy.projectObjectives}
              </p>
              <h2 className="mt-3 font-editorial text-3xl text-[#080808]">
                {copy.strategicIntentUxGoals}
              </h2>
              {/concept/i.test(project.statusLabel) && (
                <p className="mt-4 text-xs uppercase tracking-[0.16em] text-[#595959]">
                  {copy.noteThisIsADemonstration}
                </p>
              )}
            </div>

            <div className="space-y-4 lg:col-span-7">
              {project.objectives.map((obj, idx) => (
                <div
                  key={obj}
                  className="flex items-start gap-4 border border-[#E5E5E5] bg-[#FFFFFF] p-6"
                >
                  <span className="text-xs font-medium uppercase tracking-[0.2em] text-[#595959]">
                    0{idx + 1}
                  </span>
                  <p className="text-sm leading-relaxed text-[#080808] sm:text-base">{obj}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-16 grid grid-cols-1 gap-8 border-t border-[#E5E5E5] pt-14 md:grid-cols-2">
            <div className="border border-[#E5E5E5] bg-[#FFFFFF] p-8">
              <h3 className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#595959]">
                {copy.servicesDelivered}
              </h3>
              <ul className="mt-5 space-y-3 text-sm text-[#080808] sm:text-base">
                {project.servicesDelivered.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 bg-[#080808]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              {usedServices.length > 0 && (
                <div className="mt-6 border-t border-[#E5E5E5] pt-5">
                  <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#595959]">
                    {copy.exploreServiceCapabilities}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {usedServices.map((srv) => (
                      <Link
                        key={srv.slug}
                        to={`/services/${srv.slug}`}
                        className="inline-flex min-h-[36px] items-center gap-1.5 border border-[#E5E5E5] px-3 py-1.5 text-xs font-medium uppercase tracking-[0.14em] text-[#080808] transition-colors hover:border-[#080808] hover:bg-[#080808] hover:text-[#FFFFFF]"
                      >
                        <span>{srv.shortTitle}</span>
                        <ArrowUpRight aria-hidden="true" className="h-3 w-3" />
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="border border-[#E5E5E5] bg-[#FFFFFF] p-8">
              <h3 className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#595959]">
                {copy.technologiesStandards}
              </h3>
              <div className="mt-5 flex flex-wrap gap-2.5">
                {project.technologies.map((tech) => (
                  <span
                    key={tech}
                    className="border border-[#E5E5E5] bg-[#F5F4F0] px-3.5 py-2 text-xs font-medium uppercase tracking-[0.14em] text-[#080808]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Desktop & Mobile Mockups */}
      <Results project={project} />
      {!project.mockup?.hidden &&
        Array.isArray(project.mockup?.navItems) &&
        Array.isArray(project.mockup?.highlights) && (
          <section className="border-b border-[#E5E5E5] bg-[#FFFFFF] py-12 sm:py-28">
            <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
              <div className="flex flex-col justify-between gap-6 border-b border-[#E5E5E5] pb-8 sm:flex-row sm:items-end">
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#595959]">
                    {copy.responsivePresentation}
                  </p>
                  <h2 className="mt-3 font-editorial text-3xl tracking-editorial text-[#080808] sm:text-5xl">
                    {copy.desktopMobileMockups}
                  </h2>
                </div>

                <div
                  className="inline-flex border border-[#E5E5E5]"
                  role="group"
                  aria-label="Switch mockup viewport"
                >
                  <button
                    type="button"
                    onClick={() => setDeviceView('desktop')}
                    aria-pressed={deviceView === 'desktop'}
                    className={`inline-flex min-h-[44px] items-center gap-2 px-4 py-2 text-xs font-medium uppercase tracking-[0.16em] transition-colors ${
                      deviceView === 'desktop'
                        ? 'bg-[#080808] text-[#FFFFFF]'
                        : 'bg-[#FFFFFF] text-[#080808] hover:bg-[#F5F4F0]'
                    }`}
                  >
                    <Monitor aria-hidden="true" className="h-4 w-4" />
                    <span>{copy.desktop}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeviceView('mobile')}
                    aria-pressed={deviceView === 'mobile'}
                    className={`inline-flex min-h-[44px] items-center gap-2 border-l border-[#E5E5E5] px-4 py-2 text-xs font-medium uppercase tracking-[0.16em] transition-colors ${
                      deviceView === 'mobile'
                        ? 'bg-[#080808] text-[#FFFFFF]'
                        : 'bg-[#FFFFFF] text-[#080808] hover:bg-[#F5F4F0]'
                    }`}
                  >
                    <Smartphone aria-hidden="true" className="h-4 w-4" />
                    <span>{copy.mobile}</span>
                  </button>
                </div>
              </div>

              <div className="project-preview mt-12 flex justify-center border border-[#E5E5E5] bg-[#F5F4F0] p-3 sm:p-12 lg:p-16">
                {deviceView === 'desktop' ? (
                  /* Desktop Browser Frame */
                  <div className="w-full max-w-4xl border border-[#080808]/20 bg-[#FFFFFF]">
                    <div className="flex items-center justify-between border-b border-[#E5E5E5] px-4 py-3">
                      <div className="flex items-center gap-1.5" aria-hidden="true">
                        <span className="h-2.5 w-2.5 rounded-full bg-[#E5E5E5]" />
                        <span className="h-2.5 w-2.5 rounded-full bg-[#E5E5E5]" />
                        <span className="h-2.5 w-2.5 rounded-full bg-[#E5E5E5]" />
                      </div>
                      <span className="text-[10px] uppercase tracking-[0.18em] text-[#595959]">
                        preview / {project.slug}
                      </span>
                      <span className="w-8" />
                    </div>

                    <div className="p-6 sm:p-10">
                      <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-4">
                        <span className="font-editorial text-lg tracking-wider text-[#080808]">
                          {project.mockup.brandMark}
                        </span>
                        <div className="hidden gap-4 text-[10px] uppercase tracking-[0.18em] text-[#595959] lg:flex">
                          {project.mockup.navItems.map((nav) => (
                            <span key={nav}>{nav}</span>
                          ))}
                        </div>
                      </div>

                      <div className="mt-8 grid grid-cols-1 items-center gap-8 md:grid-cols-12">
                        <div className="md:col-span-6">
                          <p className="text-[10px] uppercase tracking-[0.2em] text-[#595959]">
                            {project.mockup.heroEyebrow}
                          </p>
                          <h3 className="mt-3 font-editorial text-3xl leading-tight text-[#080808] sm:text-4xl">
                            {project.mockup.heroTitle}
                          </h3>
                          <span className="mt-6 inline-block border border-[#080808] bg-[#080808] px-4 py-2 text-[10px] uppercase tracking-[0.18em] text-[#FFFFFF]">
                            {project.mockup.heroCta}
                          </span>
                        </div>
                        <div className={`${frameRatio} overflow-hidden border border-[#E5E5E5] md:col-span-6`}>
                          <EditorialImage
                            basePath={project.imageBase}
                            alt={`${project.title} responsive desktop website design preview`}
                            width={800}
                            height={600}
                            sizes="400px"
                            className={portrait ? 'h-full w-full object-contain grayscale' : 'h-full w-full object-cover grayscale'}
                          />
                        </div>
                      </div>

                      <div className="mt-8 grid grid-cols-1 min-[460px]:grid-cols-2 gap-4 border-t border-[#E5E5E5] pt-5">
                        {project.mockup.highlights.map((h) => (
                          <div key={h.label}>
                            <p className="text-[10px] uppercase tracking-[0.16em] text-[#595959]">
                              {h.label}
                            </p>
                            <p className="mt-1 text-xs font-medium text-[#080808]">{h.value}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Mobile Device Frame */
                  <div className="w-full max-w-[330px] border-2 border-[#080808] bg-[#FFFFFF] p-4">
                    <div className="mx-auto mb-4 h-1 w-14 bg-[#E5E5E5]" aria-hidden="true" />
                    <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-3">
                      <span className="font-editorial text-sm tracking-wider text-[#080808]">
                        {project.mockup.brandMark}
                      </span>
                      <span className="text-[9px] uppercase tracking-[0.18em] text-[#595959]">
                        {copy.menu}
                      </span>
                    </div>
                    <div className="mt-5">
                      <p className="text-[9px] uppercase tracking-[0.2em] text-[#595959]">
                        {project.mockup.heroEyebrow}
                      </p>
                      <h3 className="mt-2 font-editorial text-2xl leading-tight text-[#080808]">
                        {project.mockup.heroTitle}
                      </h3>
                      <div className={`mt-4 ${frameRatio} overflow-hidden border border-[#E5E5E5]`}>
                        <EditorialImage
                          basePath={project.imageBase}
                          alt={`${project.title} responsive mobile website design preview`}
                          width={800}
                          height={600}
                          sizes="300px"
                          className={portrait ? 'h-full w-full object-contain grayscale' : 'h-full w-full object-cover grayscale'}
                        />
                      </div>
                      <div className="mt-4 bg-[#080808] py-3 text-center text-[10px] uppercase tracking-[0.18em] text-[#FFFFFF]">
                        {project.mockup.heroCta}
                      </div>
                      <div className="mt-4 space-y-2 border-t border-[#E5E5E5] pt-3">
                        {project.mockup.highlights.map((h) => (
                          <div key={h.label} className="flex justify-between text-[11px]">
                            <span className="text-[#595959]">{h.label}</span>
                            <span className="font-medium text-[#080808]">{h.value}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

      {/* Related Concept Projects & Next Project */}
      {relatedProjects.length > 0 && (
        <section className="bg-[#FFFFFF] py-12 sm:py-20">
          <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
            <div className="flex flex-col items-start justify-between gap-6 border-b border-[#E5E5E5] pb-10 sm:flex-row sm:items-center">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#595959]">
                  {/concept/i.test(nextProject.statusLabel) ? copy.nextConceptShowcase : 'Next project'}
                </p>
                <h2 className="mt-2 font-editorial text-3xl text-[#080808]">{nextProject.title}</h2>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link
                  to="/work"
                  className="inline-flex min-h-[48px] items-center gap-2 border border-[#E5E5E5] px-5 py-3 text-xs font-medium uppercase tracking-[0.16em] text-[#080808] transition-colors hover:border-[#080808]"
                >
                  <span>{copy.backToAllWork}</span>
                </Link>
                <Link
                  to={`/work/${nextProject.slug}`}
                  className="inline-flex min-h-[48px] items-center gap-2 border border-[#080808] px-6 py-3 text-xs font-medium uppercase tracking-[0.16em] text-[#080808] transition-colors hover:bg-[#080808] hover:text-[#FFFFFF]"
                >
                  <span>View {nextProject.title}</span>
                  <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
              {relatedProjects.map((rel) => (
                <Link
                  key={rel.slug}
                  to={`/work/${rel.slug}`}
                  className="group flex flex-col justify-between border border-[#E5E5E5] p-5 transition-colors hover:border-[#080808]"
                >
                  <div>
                    <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#595959]">
                      {rel.category}
                    </span>
                    <h3 className="mt-2 font-editorial text-xl text-[#080808]">{rel.title}</h3>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.16em] text-[#080808]">
                    <span>View {rel.title}</span>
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

      {reading.length > 0 && (
        <section className="mx-auto max-w-[1380px] px-5 py-12 sm:px-8 lg:px-12">
          <h2 className="font-editorial text-3xl">Related insights</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {reading.map(post => (
              <Link key={post.slug} to={'/insights/' + post.slug}
                className="border border-neutral-200 p-5 hover:border-black">
                {post.title} <ArrowUpRight aria-hidden="true" className="inline size-4" />
              </Link>
            ))}
          </div>
        </section>
      )}
      <FinalCta />
    </div>
  );
}
