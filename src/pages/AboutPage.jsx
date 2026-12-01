import SeoHead from '../components/SeoHead';
import EditorialImage from '../components/EditorialImage';
import ArrowButton from '../components/ArrowButton';
import FinalCta from '../components/FinalCta';
import { PROCESS_STAGES } from '../data/process';

const FOUNDER_PILLARS = [
  {
    index: '01',
    discipline: 'Creative Direction & Brand Systems',
    focus: 'Visual identity, typography systems, editorial art direction, and brand messaging.',
  },
  {
    index: '02',
    discipline: 'Web Engineering & Architecture',
    focus: 'Custom React websites, responsive layouts, performance tuning, and technical implementation.',
  },
  {
    index: '03',
    discipline: 'Search & Organic Growth',
    focus: 'Technical SEO hygiene, keyword architecture, local discovery, and search analytics.',
  },
  {
    index: '04',
    discipline: 'Digital Marketing & Campaigns',
    focus: 'Social media systems, paid acquisition alignment, creative testing, and conversion flows.',
  },
];

const DIFFERENTIATORS = [
  {
    title: 'Direct Founder Collaboration',
    body: 'Clients work directly with the four founders executing the strategy, design, code, and campaigns—never passed off to junior account layers.',
  },
  {
    title: 'Editorial Restraint Over Noise',
    body: 'We craft calm, confident digital experiences tailored to your brand rather than recycling loud, generic SaaS or agency templates.',
  },
  {
    title: 'Strategy Before Decoration',
    body: 'Every layout decision, headline, and page structure exists to clarify your offer and guide customers toward a meaningful enquiry.',
  },
  {
    title: 'Honest, Transparent Metrics',
    body: 'We do not sell guaranteed rankings or inflated vanity numbers. We build measurable technical and creative foundations that compound.',
  },
];

export default function AboutPage() {
  return (
    <div>
      <SeoHead
        title="About"
        description="Meet Brand Buddies — a four-founder independent digital creative agency in India helping small and medium-sized businesses build, grow, and get noticed."
        path="/about"
      />

      {/* Editorial Header */}
      <section className="border-b border-[#E5E5E5] bg-[#FFFFFF] pb-16 pt-14 sm:pb-24 sm:pt-20">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#595959]">
            About The Studio
          </p>
          <h1 className="mt-5 max-w-5xl font-editorial text-4xl leading-[1.02] tracking-editorial text-[#080808] sm:text-6xl lg:text-7xl">
            Four Founders Building Digital Foundations That Last.
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#595959] sm:text-lg">
            Brand Buddies is an independent digital creative studio based in India. We partner with
            small and medium-sized businesses that want their online presence to reflect the real
            caliber of their work.
          </p>
        </div>
      </section>

      {/* Philosophy Split */}
      <section className="border-b border-[#E5E5E5] bg-[#F5F4F0] py-20 sm:py-28">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <div className="editorial-image-frame aspect-[4/5] border border-[#E5E5E5]">
                <EditorialImage
                  basePath="/images/about-editorial"
                  alt="Monochrome flatlay of design planning sheets and precision ruler in the Brand Buddies studio"
                  width={1050}
                  height={1400}
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="h-full w-full object-cover grayscale"
                />
              </div>
            </div>

            <div className="lg:col-span-7">
              <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#595959]">
                Our Philosophy
              </p>
              <h2 className="mt-4 font-editorial text-3xl leading-[1.1] tracking-editorial text-[#080808] sm:text-5xl">
                Clarity is the highest form of luxury on the web.
              </h2>
              <p className="mt-6 text-base leading-relaxed text-[#595959]">
                Many growing businesses struggle with fragmented digital efforts—one vendor builds
                a slow template website, another runs disconnected social posts, and nobody owns the
                overall brand impression.
              </p>
              <p className="mt-4 text-base leading-relaxed text-[#595959]">
                We founded Brand Buddies to unify brand strategy, custom web engineering, search
                visibility, and marketing execution into one focused team. When design and strategy
                share the same table from day one, small businesses earn credibility immediately.
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <ArrowButton to="/services" variant="primary">
                  Explore Capabilities
                </ArrowButton>
                <ArrowButton to="/work" variant="secondary">
                  View Concept Work
                </ArrowButton>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* What Makes Us Different */}
      <section className="border-b border-[#E5E5E5] bg-[#FFFFFF] py-20 sm:py-28">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#595959]">
            What Makes Us Different
          </p>
          <h2 className="mt-4 max-w-3xl font-editorial text-3xl tracking-editorial text-[#080808] sm:text-5xl">
            Built for Businesses Who Value Substance Over Hype.
          </h2>

          <div className="mt-12 grid grid-cols-1 gap-px bg-[#E5E5E5] border border-[#E5E5E5] md:grid-cols-2">
            {DIFFERENTIATORS.map((item, idx) => (
              <div key={item.title} className="bg-[#FFFFFF] p-8 sm:p-10">
                <span className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#595959]">
                  0{idx + 1}
                </span>
                <h3 className="mt-4 font-editorial text-2xl text-[#080808]">{item.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-[#595959] sm:text-base">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Four-Founder Structure (no fabricated names/bios) */}
      <section className="border-b border-[#E5E5E5] bg-[#F5F4F0] py-20 sm:py-28">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#595959]">
                Studio Structure
              </p>
              <h2 className="mt-4 font-editorial text-3xl tracking-editorial text-[#080808] sm:text-5xl">
                A Four-Founder Collective.
              </h2>
              <p className="mt-5 text-base leading-relaxed text-[#595959]">
                Brand Buddies is led jointly by four co-founders, each stewarding one core pillar of
                your digital growth. Rather than operating in silos, all four disciplines collaborate
                on every project brief.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
              {FOUNDER_PILLARS.map((pillar) => (
                <div
                  key={pillar.index}
                  className="flex flex-col justify-between border border-[#E5E5E5] bg-[#FFFFFF] p-7"
                >
                  <div>
                    <span className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#595959]">
                      Co-Founder Pillar {pillar.index}
                    </span>
                    <h3 className="mt-3 font-editorial text-2xl text-[#080808]">
                      {pillar.discipline}
                    </h3>
                  </div>
                  <p className="mt-5 border-t border-[#E5E5E5] pt-4 text-sm leading-relaxed text-[#595959]">
                    {pillar.focus}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Working Process */}
      <section className="dark-surface bg-[#080808] py-20 text-[#FFFFFF] sm:py-28">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#FFFFFF]/55">
            Working Process
          </p>
          <h2 className="mt-4 font-editorial text-3xl tracking-editorial text-[#FFFFFF] sm:text-5xl">
            How We Work Together.
          </h2>

          <div className="mt-12 grid grid-cols-1 gap-8 border-t border-[#FFFFFF]/15 pt-10 md:grid-cols-2 lg:grid-cols-4">
            {PROCESS_STAGES.map((stage) => (
              <div key={stage.step}>
                <span className="text-xs font-medium uppercase tracking-[0.2em] text-[#FFFFFF]/50">
                  {stage.step}
                </span>
                <h3 className="mt-3 font-editorial text-2xl uppercase text-[#FFFFFF]">
                  {stage.title}
                </h3>
                <p className="mt-2 text-sm text-[#FFFFFF]/85">{stage.subtitle}</p>
                <p className="mt-3 text-sm leading-relaxed text-[#FFFFFF]/60">{stage.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <FinalCta />
    </div>
  );
}
