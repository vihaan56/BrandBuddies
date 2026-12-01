import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import SeoHead from '../components/SeoHead';
import ArrowButton from '../components/ArrowButton';
import FinalCta from '../components/FinalCta';
import { INSIGHTS, getInsightBySlug } from '../data/insights';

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

    return (
      <div>
        <SeoHead
          title={article.title}
          description={article.excerpt}
          path={`/insights/${article.slug}`}
          type="article"
        />

        <article className="bg-[#FFFFFF] pb-24 pt-12 sm:pt-16">
          <div className="mx-auto max-w-[920px] px-5 sm:px-8">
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

            <div className="mt-14 border-t border-[#E5E5E5] pt-10 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#595959]">
                  Need tailored guidance?
                </p>
                <p className="mt-1 font-editorial text-2xl text-[#080808]">
                  Discuss your website or marketing roadmap with us.
                </p>
              </div>
              <ArrowButton to="/contact" variant="primary">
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

  return (
    <div>
      <SeoHead
        title="Insights"
        description="Studio essays and practical perspectives from Brand Buddies on web architecture, technical SEO, branding, and digital marketing."
        path="/insights"
      />

      <section className="border-b border-[#E5E5E5] bg-[#FFFFFF] pb-16 pt-14 sm:pb-20 sm:pt-20">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#595959]">
            Insights &amp; Perspectives
          </p>
          <h1 className="mt-5 max-w-4xl font-editorial text-4xl leading-[1.02] tracking-editorial text-[#080808] sm:text-6xl lg:text-7xl">
            Notes on Design, Search &amp; Digital Growth.
          </h1>

          <div className="mt-10 flex flex-wrap gap-2" role="group" aria-label="Filter insights by topic">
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

      <section className="bg-[#FFFFFF] py-16 sm:py-24">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
          <div className="divide-y divide-[#E5E5E5] border-t border-b border-[#E5E5E5]">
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
                      <span>Read</span>
                      <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <FinalCta />
    </div>
  );
}
