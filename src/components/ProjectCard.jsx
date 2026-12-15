import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import EditorialImage from './EditorialImage';

export default function ProjectCard({ project, index = 0, headingLevel = 'h3' }) {
  const HeadingTag = headingLevel === 'h2' ? 'h2' : 'h3';
  return (
    <article className="group border-b border-[#E5E5E5] pb-8 md:border-b-0 md:pb-0">
      <Link
        to={`/work/${project.slug}`}
        className="block focus-visible:outline-2 focus-visible:outline-offset-4"
      >
        <div className="editorial-image-frame relative aspect-[4/3] w-full border border-[#E5E5E5]">
          <EditorialImage
            basePath={project.imageBase}
            alt={project.imageAlt}
            width={1400}
            height={1050}
            sizes="(max-width: 768px) 100vw, 50vw"
            className={project.imageBase === '/images/richa-makeovers.jpg'
              ? 'h-full w-full object-cover object-top grayscale'
              : 'h-full w-full object-cover grayscale transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100'}
          />

          <div className="absolute left-4 top-4 bg-[#FFFFFF]/95 px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.18em] text-[#080808] backdrop-blur-sm">
            {project.statusLabel}
          </div>
        </div>

        <div className="mt-5 flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#595959]">
              0{index + 1} &mdash; {project.category}
            </p>
            <HeadingTag className="mt-2 font-editorial text-2xl tracking-tight text-[#080808] sm:text-3xl">
              {project.title}
            </HeadingTag>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-[#595959]">
              {project.summary}
            </p>
          </div>

          <span
            aria-hidden="true"
            className="mt-1 inline-flex h-10 w-10 shrink-0 items-center justify-center border border-[#E5E5E5] text-[#080808] transition-all duration-300 group-hover:border-[#080808] group-hover:bg-[#080808] group-hover:text-[#FFFFFF]"
          >
            <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none" />
          </span>
        </div>
      </Link>
    </article>
  );
}
