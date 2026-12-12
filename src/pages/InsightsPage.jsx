import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import SeoHead from '../components/SeoHead';
import Breadcrumbs from '../components/Breadcrumbs';
import ArrowButton from '../components/ArrowButton';
import FinalCta from '../components/FinalCta';
import { INSIGHTS, getInsightBySlug } from '../data/insights';
import { getServiceBySlug, SERVICES } from '../data/services';
import { getProjectBySlug } from '../data/projects';
import {
  buildArticleSchema,
  buildBreadcrumbSchema,
  buildOrganizationSchema,
  composeGraphSchema,
} from '../utils/seoSchema';

const CATEGORIES = ['All', 'Website Development', 'SEO', 'Branding', 'Digital Marketing'];

export default function InsightsPage() {
  const { slug } = useParams();
  const [selectedCategory, setSelectedCategory] = useState('All');

  if (slug) {
    const article = getInsightBySlug(slug);
    if (!article) {
      return (
        <section className="mx-auto max-w-[1380px] px-5 py-28 sm:px-8 lg:px-12">
          <SeoHead
            title="Insight Not Found"
            description="The requested Brand Buddies insight article could not be found."
            path={`/insights/${slug}`}
            noIndex
          />
          <h1 className="font-editorial text-4xl text-[#080808]">Article Not Found</h1>
          <div className="mt-8">
            <ArrowButton to="/insights" variant="primary">
              Back to Insights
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
    const relatedProjects = (article.relatedProjectSlugs || [])
      .map(getProjectBySlug)
      .filter(Boolean);
    const relatedArticles = INSIGHTS.filter((item) => item.slug !== article.slug).slice(0, 2);

    const articleStructuredData = composeGraphSchema(
      buildOrganizationSchema(),
      buildArticleSchema(article),
      buildBreadcrumbSchema(breadcrumbItems)
    );

    return (
      <div>
        <SeoHead
          title={`${article.seoTitle} | Brand Buddies`}
          rawTitle
          description={article.seoDescription}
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
              <span>All Insights</span>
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

            <div className="mt-10 space-y-6 text-base leading-[1.85] text-[#080808] sm:text-lg">
              {article.body.map((paragraph, i) => (
                <p key={i}>{paragraph}</p>
              ))}
            </div>

            {/* Contextual Service & Case Study Links */}
            <section
              aria-labelledby="article-related-heading"
              className="mt-14 border-t border-[#E5E5E5] pt-10"
            >
              <h2
                id="article-related-heading"
                className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#595959]"
              >
                Related Services &amp; Case Studies
              </h2>

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {relatedService && (
                  <Link
                    to={`/services/${relatedService.slug}`}
                    className="group flex flex-col justify-between border border-[#E5E5E5] bg-[#F5F4F0] p-6 transition-colors hover:border-[#080808]"
                  >
                    <div>
                      <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#595959]">
                        Related Service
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

                {relatedProjects[0] && (
                  <Link
                    to={`/work/${relatedProjects[0].slug}`}
                    className="group flex flex-col justify-between border border-[#E5E5E5] bg-[#FFFFFF] p-6 transition-colors hover:border-[#080808]"
                  >
                    <div>
                      <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#595959]">
                        Concept Case Study
                      </span>
                      <h3 className="mt-2 font-editorial text-2xl text-[#080808]">
                        {relatedProjects[0].title}
                      </h3>
                      <p className="mt-2 text-sm text-[#595959]">{relatedProjects[0].summary}</p>
                    </div>
                    <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.16em] text-[#080808]">
                      <span>View {relatedProjects[0].title} Case Study</span>
                      <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
                    </span>
                  </Link>
                )}
              </div>
            </section>

            {/* Related Articles */}
            <section
              aria-labelledby="more-insights-heading"
              className="mt-12 border-t border-[#E5E5E5] pt-10"
            >
              <div className="flex items-center justify-between">
                <h2 id="more-insights-heading" className="font-editorial text-2xl text-[#080808]">
                  Continue Reading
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
                  Need tailored guidance?
                </p>
                <p className="mt-1 font-editorial text-2xl text-[#080808]">
                  Discuss your website or marketing roadmap with us.
                </p>
              </div>
              <ArrowButton
                to={
                  relatedService
                    ? `/contact?service=${encodeURIComponent(relatedService.title)}`
                    : '/contact'
                }
                variant="primary"
              >
                Start a Project
              </ArrowButton>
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
    buildOrganizationSchema(),
    buildBreadcrumbSchema(overviewBreadcrumbs)
  );

  return (
    <div>
      <SeoHead
        title="Insights on SEO, Web Design & Digital Growth | Brand Buddies"
        rawTitle
        description="Read practical articles from Brand Buddies on business website development, technical SEO foundations, branding systems, and digital marketing strategy."
        path="/insights"
        structuredData={insightsOverviewLd}
      />

      <section className="border-b border-[#E5E5E5] bg-[#FFFFFF] pb-16 pt-14 sm:pb-20 sm:pt-20">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
          <Breadcrumbs items={overviewBreadcrumbs} />

          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#595959]">
            Insights &amp; Perspectives
          </p>
          <h1 className="mt-5 max-w-4xl font-editorial text-4xl leading-[1.02] tracking-editorial text-[#080808] sm:text-6xl lg:text-7xl">
            Insights on Web Design, SEO &amp; Digital Brand Growth.
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#595959] sm:text-lg">
            Practical essays on custom website development, search engine optimization, and
            campaign strategy for startups and growing businesses in India.
          </p>

          <div
            className="mt-10 flex flex-wrap gap-2"
            role="group"
            aria-label="Filter insights by topic"
          >
            {CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  aria-pressed={active}
                  className={`min-h-[44px] border px-4 py-2 text-xs font-medium uppercase tracking-[0.16em] transition-colors ${
                    active
                      ? 'border-[#080808] bg-[#080808] text-[#FFFFFF]'
                      : 'border-[#E5E5E5] bg-[#FFFFFF] text-[#080808] hover:border-[#080808]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section className="border-b border-[#E5E5E5] bg-[#FFFFFF] py-16 sm:py-24">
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
                      <span>Read Essay</span>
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
                From Strategy to Execution
              </p>
              <h2 className="mt-2 font-editorial text-2xl text-[#080808] sm:text-3xl">
                Explore Our Services &amp; Concept Work
              </h2>
            </div>
            <Link
              to="/work"
              className="bb-link-underline inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.16em] text-[#080808]"
            >
              <span>View Portfolio</span>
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
