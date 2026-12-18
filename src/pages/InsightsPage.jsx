import { enquiryLink } from '../utils/enquiry';
import CategoryFilter from '../components/CategoryFilter';
import { usePublicContent } from '../PublicContent';
import InsightGuide, { guideBlocks } from '../components/InsightGuide';
import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import SeoHead from '../components/SeoHead';
import Breadcrumbs from '../components/Breadcrumbs';
import ArrowButton from '../components/ArrowButton';
import FinalCta from '../components/FinalCta';
import {
  buildArticleSchema,
  buildBreadcrumbSchema,
  buildOrganizationSchema,
  composeGraphSchema,
} from '../utils/seoSchema';

function InsightParagraph({ text, currentSlug, getInsightBySlug }) {
  const parts = [];
  let start = 0;
  for (const match of text.matchAll(/\[([^\[\]\n]+)\]\(\/insights\/([a-z0-9-]+)\)/g)) {
    const [markup, label, slug] = match;
    parts.push(text.slice(start, match.index));
    parts.push(
      slug !== currentSlug && getInsightBySlug(slug) ? (
        <Link key={match.index} to={`/insights/${slug}`} className="font-medium underline underline-offset-4 hover:text-black">
          {label}
        </Link>
      ) : label
    );
    start = match.index + markup.length;
  }
  return <p>{parts}{text.slice(start)}</p>;
}

export default function InsightsPage() {
  const {
    studio,
    identity,
    INSIGHTS,
    getInsightBySlug,
    getServiceBySlug,
    SERVICES,
    getProjectBySlug,
    SITE_CONFIG,
    CATEGORIES,
  } = usePublicContent();
  const copy = studio.copyInsights;
  const { slug } = useParams();
  const [categoryChoice, setSelectedCategory] = useState('All');
  const selectedCategory = CATEGORIES.includes(categoryChoice) ? categoryChoice : 'All';

  const article = slug && getInsightBySlug(slug);
  const blocks = useMemo(() => guideBlocks(article?.body || []), [article?.body]);
  const sections = useMemo(() => blocks.filter(block => block.id), [blocks]);

  if (slug) {
    if (!article) {
      return (
        <section className="mx-auto max-w-[1380px] px-5 py-28 sm:px-8 lg:px-12">
          <SeoHead
            title="Insight Not Found"
            description="The requested Brand Buddies insight article could not be found."
            path={`/insights/${slug}`}
            noIndex
          />
          <h1 className="font-editorial text-4xl text-[#080808]">{copy.articleNotFound}</h1>
          <div className="mt-8">
            <ArrowButton to="/insights" variant="primary">
              {copy.backToInsights}
            </ArrowButton>
          </div>
        </section>
      );
    }

    const breadcrumbItems = [
      { label: 'Home', to: '/' },
      { label: 'Insights', to: '/insights' },
      { label: article.title, to: `/insights/${article.slug}` },
    ];

    const relatedService = getServiceBySlug(article.relatedServiceSlug);
    const relatedProjects = (article.relatedProjectSlugs || []).map(getProjectBySlug).filter(Boolean);
    const relatedArticles = INSIGHTS.filter((item) => item.slug !== article.slug).slice(0, 2);

    const articleStructuredData = composeGraphSchema(
      buildOrganizationSchema(SITE_CONFIG),
      buildArticleSchema(article, SITE_CONFIG),
      buildBreadcrumbSchema(breadcrumbItems)
    );

    return (
      <div>
        <SeoHead
          title={article.seoTitle || article.title}
          description={article.seoDescription || article.excerpt}
          path={`/insights/${article.slug}`}
          type="article"
          structuredData={articleStructuredData}
        />

        <article className="bg-[#FFFFFF] pb-20 pt-12 sm:pt-16">
          <div className="mx-auto max-w-[920px] px-5 sm:px-8">
            <Breadcrumbs items={breadcrumbItems} />

            <Link
              to="/insights"
              className="inline-flex min-h-[44px] items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-[#595959] transition-colors hover:text-[#080808]"
            >
              <ArrowLeft aria-hidden="true" className="h-4 w-4" />
              <span>{copy.allInsights}</span>
            </Link>

            <div className="mt-8 border-b border-[#E5E5E5] pb-10">
              <div className="flex flex-wrap items-center gap-4 text-[11px] font-medium uppercase tracking-[0.2em] text-[#595959]">
                <span>{article.publishedLabel}</span>
                <span aria-hidden="true">&middot;</span>
                <span>{article.category}</span>
                <span aria-hidden="true">&middot;</span>
                <span>{article.readTime}</span>
              </div>

              <h1 className="mt-5 font-editorial text-3xl leading-[1.08] tracking-editorial text-[#080808] sm:text-5xl lg:text-6xl">
                {article.title}
              </h1>
              <p className="mt-6 text-lg leading-relaxed text-[#595959]">{article.excerpt}</p>
            </div>

          </div>
          <div className="mx-auto mt-10 grid max-w-[1220px] grid-cols-1 gap-6 px-5 sm:px-8 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-16">
            <InsightGuide key={slug} sections={sections} />
            <div className="min-w-0 lg:col-start-1 lg:row-start-1">
              <div className="space-y-6 text-base leading-[1.85] text-[#080808] sm:text-lg">
                {blocks.map(({ text, id, label, level }, i) => {
                  const Tag = level === 3 ? 'h3' : level === 2 ? 'h2' : 'div';
                  return (
                    <Tag key={id || i} id={id} tabIndex={id ? -1 : undefined}
                      className={`scroll-mt-40 lg:scroll-mt-28 ${level ? 'pt-4 font-editorial leading-tight ' + (level === 3 ? 'text-2xl' : 'text-3xl') : ''}`}>
                      {level ? label : <InsightParagraph text={text} currentSlug={slug} getInsightBySlug={getInsightBySlug} />}
                    </Tag>
                  );
                })}
              </div>

            {/* Contextual Service & Case Study Links */}
            {(relatedService || relatedProjects.length > 0) && (
              <section
                aria-labelledby="article-related-heading"
                className="mt-14 border-t border-[#E5E5E5] pt-10"
              >
                <h2
                  id="article-related-heading"
                  className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#595959]"
                >
                  {copy.relatedServicesCaseStudies}
                </h2>

                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {relatedService && (
                    <Link
                      to={`/services/${relatedService.slug}`}
                      className="group flex flex-col justify-between border border-[#E5E5E5] bg-[#F5F4F0] p-6 transition-colors hover:border-[#080808]"
                    >
                      <div>
                        <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#595959]">
                          {copy.relatedService}
                        </span>
                        <h3 className="mt-2 font-editorial text-2xl text-[#080808]">
                          {relatedService.title}
                        </h3>
                        <p className="mt-2 text-sm text-[#595959]">{relatedService.summary}</p>
                      </div>
                      <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.16em] text-[#080808]">
                        <span>Explore {relatedService.shortTitle}</span>
                        <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
                      </span>
                    </Link>
                  )}

                  {relatedProjects.map((project) => (
                    <Link
                      key={project.slug}
                      to={`/work/${project.slug}`}
                      className="group flex flex-col justify-between border border-[#E5E5E5] bg-[#FFFFFF] p-6 transition-colors hover:border-[#080808]"
                    >
                      <div>
                        <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#595959]">
                          {project.statusLabel || copy.conceptCaseStudy}
                        </span>
                        <h3 className="mt-2 font-editorial text-2xl text-[#080808]">{project.title}</h3>
                        <p className="mt-2 text-sm text-[#595959]">{project.summary}</p>
                      </div>
                      <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.16em] text-[#080808]">
                        <span>View {project.title} Case Study</span>
                        <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
                      </span>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {/* Related Articles */}
            <section
              aria-labelledby="more-insights-heading"
              className="mt-12 border-t border-[#E5E5E5] pt-10"
            >
              <div className="flex items-center justify-between">
                <h2 id="more-insights-heading" className="font-editorial text-2xl text-[#080808]">
                  {copy.continueReading}
                </h2>
                <Link
                  to="/insights"
                  className="bb-link-underline text-xs font-medium uppercase tracking-[0.16em] text-[#080808]"
                >
                  All Insights
                </Link>
              </div>
              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {relatedArticles.map((other) => (
                  <Link
                    key={other.slug}
                    to={`/insights/${other.slug}`}
                    className="group border border-[#E5E5E5] p-5 transition-colors hover:border-[#080808]"
                  >
                    <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#595959]">
                      {other.category} &middot; {other.readTime}
                    </p>
                    <h3 className="mt-2 font-editorial text-xl text-[#080808] group-hover:underline">
                      {other.title}
                    </h3>
                  </Link>
                ))}
              </div>
            </section>

            <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-[#E5E5E5] pt-10">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#595959]">
                  {copy.needTailoredGuidance}
                </p>
                <p className="mt-1 font-editorial text-2xl text-[#080808]">
                  {copy.discussYourWebsiteOrMarketing}
                </p>
              </div>
              <ArrowButton
                to={
                  relatedService
                    ? enquiryLink(relatedService.title)
                    : '/contact'
                }
                variant="primary"
              >
                {copy.startAProject}
              </ArrowButton>
            </div>
            </div>
          </div>
        </article>

        <FinalCta />
      </div>
    );
  }

  const filtered =
    selectedCategory === 'All'
      ? INSIGHTS
      : INSIGHTS.filter((item) => item.category === selectedCategory);

  const overviewBreadcrumbs = [
    { label: 'Home', to: '/' },
    { label: 'Insights', to: '/insights' },
  ];

  const insightsOverviewLd = composeGraphSchema(
    buildOrganizationSchema(SITE_CONFIG),
    buildBreadcrumbSchema(overviewBreadcrumbs)
  );

  return (
    <div>
      <SeoHead
        title={copy.metaTitle}
        rawTitle
        description={copy.metaDescription}
        path="/insights"
        structuredData={insightsOverviewLd}
      />

      <section className="border-b border-[#E5E5E5] bg-[#FFFFFF] pb-9 pt-4 sm:pb-20 sm:pt-20">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
          <Breadcrumbs items={overviewBreadcrumbs} />

          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#595959]">
            {copy.insightsPerspectives}
          </p>
          <h1 className="mt-5 max-w-4xl font-editorial text-4xl leading-[1.1] sm:leading-[1.02] tracking-editorial text-[#080808] sm:text-6xl lg:text-7xl">
            {copy.insightsOnWebDesignSeo}
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#595959] sm:text-lg">
            {copy.practicalEssaysOnCustomWebsite}
          </p>

          <CategoryFilter
            label="Filter insights by topic"
            categories={CATEGORIES}
            value={selectedCategory}
            onChange={setSelectedCategory}
          />
        </div>
      </section>

      <section className="border-b border-[#E5E5E5] bg-[#FFFFFF] py-12 sm:py-24">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
          <div className="divide-y divide-[#E5E5E5] border-b border-t border-[#E5E5E5]">
            {filtered.map((article) => (
              <article key={article.slug} className="group py-10 sm:py-12">
                <Link
                  to={`/insights/${article.slug}`}
                  className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center"
                >
                  <div className="lg:col-span-3">
                    <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#595959]">
                      {article.publishedLabel}
                    </p>
                    <p className="mt-1 text-xs uppercase tracking-[0.16em] text-[#080808]">
                      {article.category} &middot; {article.readTime}
                    </p>
                  </div>

                  <div className="lg:col-span-7">
                    <h2 className="font-editorial text-2xl leading-snug tracking-tight text-[#080808] transition-opacity group-hover:opacity-75 sm:text-4xl">
                      {article.title}
                    </h2>
                    <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#595959] sm:text-base">
                      {article.excerpt}
                    </p>
                  </div>

                  <div className="flex lg:col-span-2 lg:justify-end">
                    <span className="inline-flex min-h-[44px] items-center gap-2 border border-[#E5E5E5] px-4 py-2 text-xs font-medium uppercase tracking-[0.16em] text-[#080808] transition-colors group-hover:border-[#080808] group-hover:bg-[#080808] group-hover:text-[#FFFFFF]">
                      <span>{copy.readEssay}</span>
                      <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Related Studio Capabilities */}
      <section className="bg-[#FFFFFF] py-16">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#595959]">
                {copy.fromStrategyToExecution}
              </p>
              <h2 className="mt-2 font-editorial text-2xl text-[#080808] sm:text-3xl">
                {copy.exploreOurServicesConceptWork}
              </h2>
            </div>
            <Link
              to="/work"
              className="bb-link-underline inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.16em] text-[#080808]"
            >
              <span>{copy.viewPortfolio}</span>
              <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {SERVICES.map((srv) => (
              <Link
                key={srv.slug}
                to={`/services/${srv.slug}`}
                className="flex items-center justify-between border border-[#E5E5E5] px-5 py-4 text-xs font-medium uppercase tracking-[0.14em] text-[#080808] transition-colors hover:border-[#080808]"
              >
                <span>{srv.shortTitle}</span>
                <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <FinalCta />
    </div>
  );
}
