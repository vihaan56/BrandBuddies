import { usePublicContent } from '../PublicContent';
import ArrowButton from './ArrowButton';

export default function FinalCta() {
  const {
    identity: { ctaEyebrow, ctaTitle: headline, ctaCopy: supporting, ctaLabel },
  } = usePublicContent();
  return (
    <section className="border-t border-[#E5E5E5] bg-[#F5F4F0] py-12 sm:py-28 lg:py-32">
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 items-end gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#595959]">
              {ctaEyebrow}
            </p>
            <h2 className="mt-5 font-editorial text-4xl leading-[1.03] tracking-editorial text-[#080808] sm:text-6xl lg:text-7xl">
              {headline}
            </h2>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#595959] sm:text-lg">
              {supporting}
            </p>
          </div>

          <div className="flex lg:col-span-4 lg:justify-end">
            <ArrowButton to="/contact" variant="primary" className="w-full sm:w-auto">
              {ctaLabel}
            </ArrowButton>
          </div>
        </div>
      </div>
    </section>
  );
}
