import SeoHead from '../components/SeoHead';
import ArrowButton from '../components/ArrowButton';

export default function NotFoundPage() {
  return (
    <section className="mx-auto max-w-[1380px] px-5 py-28 sm:px-8 sm:py-36 lg:px-12">
      <SeoHead
        title="Page Not Found"
        description="The page you requested could not be found on Brand Buddies."
        path="/404"
        noIndex
      />
      <p className="text-xs font-medium uppercase tracking-[0.22em] text-[#595959]">404 &mdash; Error</p>
      <h1 className="mt-5 font-editorial text-4xl tracking-editorial text-[#080808] sm:text-6xl lg:text-7xl">
        Page Not Found.
      </h1>
      <p className="mt-5 max-w-md text-base leading-relaxed text-[#595959]">
        The route you are looking for does not exist or has been moved.
      </p>
      <div className="mt-9 flex flex-wrap gap-4">
        <ArrowButton to="/" variant="primary">
          Back to Home
        </ArrowButton>
        <ArrowButton to="/work" variant="secondary">
          Explore Portfolio
        </ArrowButton>
      </div>
    </section>
  );
}
