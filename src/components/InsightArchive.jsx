import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import CategoryFilter from './CategoryFilter';
import InsightCover from './InsightCover';

const pageSize = 9;

function Story({ article, featured, readLabel }) {
  return (
    <article className="group overflow-hidden border border-neutral-200 transition-colors hover:border-neutral-500">
      <Link to={'/insights/' + article.slug} className={featured
        ? 'grid bg-[#F5F4F0] md:grid-cols-2'
        : 'flex h-full flex-col'}>
        <div className={`relative overflow-hidden bg-[#eae7df] ${featured ? 'aspect-video md:aspect-auto md:min-h-80' : 'aspect-video'}`}>
          <InsightCover article={article} />
          <span className="absolute left-4 top-4 bg-black px-3 py-2 text-[10px] font-medium uppercase tracking-[.16em] text-white">
            {featured ? 'Featured article' : article.category}
          </span>
        </div>
        <div className={`flex flex-1 flex-col ${featured ? 'justify-center p-6 lg:p-10' : 'p-5 sm:p-6'}`}>
          {featured && <p className="mb-4 text-[11px] font-medium uppercase tracking-[.16em] text-neutral-600">{article.category} · {article.readTime}</p>}
          <h2 className={`font-editorial leading-[1.14] tracking-tight ${featured ? 'text-3xl lg:text-[clamp(2rem,3vw,3rem)]' : 'text-[1.6rem]'}`}>{article.title}</h2>
          <p className={`mt-4 leading-relaxed text-[#595959] ${featured ? 'line-clamp-4 text-[15px]' : 'line-clamp-3 text-sm'}`}>{article.excerpt}</p>
          <div className={featured ? 'mt-7' : 'mt-auto pt-6'}>
            <div className={featured ? 'inline-flex items-center gap-5 bg-black px-5 py-4 text-white' : 'flex items-center justify-between border-t border-neutral-200 pt-4'}>
              <span className="text-[11px] font-medium uppercase tracking-[.15em]">{featured ? readLabel : article.readTime}</span>
              <ArrowUpRight aria-hidden="true" className="size-4 transition-transform motion-safe:group-hover:translate-x-1 motion-safe:group-hover:-translate-y-1" />
            </div>
          </div>
        </div>
      </Link>
    </article>
  );
}

export default function InsightArchive({ posts, categories, copy }) {
  const [params, setParams] = useSearchParams();
  const topic = categories.includes(params.get('topic')) ? params.get('topic') : 'All';
  const featured = topic === 'All' ? posts[0] : null;
  const articles = featured ? posts.slice(1) : posts.filter(post => post.category === topic);
  const count = Math.max(1, Math.ceil(articles.length / pageSize));
  const page = Math.min(count, Math.max(1, parseInt(params.get('page'), 10) || 1));
  const start = (page - 1) * pageSize;
  const first = Math.max(1, Math.min(page - 1, count - 2));

  function changePage(number) {
    const next = new URLSearchParams(params);
    if (number === 1) next.delete('page');
    else next.set('page', number);
    setParams(next);
    document.getElementById('article-list')?.focus();
    document.getElementById('article-list')?.scrollIntoView();
  }

  return (
    <div className="mx-auto max-w-[1380px] px-5 pb-12 sm:px-8 lg:px-12">
      {featured && <Story featured article={featured} readLabel={copy.readEssay} />}
      <section id="article-list" tabIndex={-1} aria-label="Article archive" className="scroll-mt-24 outline-none">
        <CategoryFilter label="Filter insights by topic" categories={categories} value={topic}
          onChange={value => setParams(value === 'All' ? {} : { topic: value })} />
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {articles.slice(start, start + pageSize).map(article => <Story key={article.slug} article={article} />)}
        </div>
        {!posts.length && <p>No articles published yet.</p>}
        {articles.length > 0 && (
          <nav aria-label="Article pages" className="mt-10 flex items-center justify-between border-t border-neutral-200 pt-6">
            <button aria-label="Previous page" disabled={page === 1} onClick={() => changePage(page - 1)}
              className="flex size-11 items-center gap-3 text-xs uppercase tracking-widest disabled:text-neutral-400 sm:w-auto">
              <ArrowLeft size={18} /><span className="hidden sm:inline">Previous</span>
            </button>
            <div className="flex gap-1">
              {Array.from({ length: Math.min(count, 3) }, (_, i) => first + i).map(number => (
                <button key={number} aria-label={'Page ' + number} aria-current={page === number ? 'page' : undefined}
                  className="size-11 border border-neutral-200 text-sm hover:border-black aria-[current=page]:bg-black aria-[current=page]:text-white"
                  onClick={() => changePage(number)}>{number}</button>
              ))}
            </div>
            <button aria-label="Next page" disabled={page === count} onClick={() => changePage(page + 1)}
              className="flex size-11 items-center justify-end gap-3 text-xs uppercase tracking-widest disabled:text-neutral-400 sm:w-auto">
              <span className="hidden sm:inline">Next</span><ArrowRight size={18} />
            </button>
          </nav>
        )}
      </section>
    </div>
  );
}
