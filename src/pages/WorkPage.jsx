import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import SeoHead from '../components/SeoHead';
import Breadcrumbs from '../components/Breadcrumbs';
import ProjectCard from '../components/ProjectCard';
import FinalCta from '../components/FinalCta';
import { PROJECT_CATEGORIES, PROJECTS } from '../data/projects';
import { SERVICES } from '../data/services';
import {
  buildBreadcrumbSchema,
  buildOrganizationSchema,
  composeGraphSchema,
} from '../utils/seoSchema';

export default function WorkPage() {
  const [selectedCategory, setSelectedCategory] = useState('All');

  const filteredProjects =
    selectedCategory === 'All'
      ? PROJECTS
      : PROJECTS.filter((project) => project.category === selectedCategory);

  const breadcrumbItems = [
    { label: 'Home', to: '/' },
    { label: 'Work', to: '/work' },
  ];

  const workStructuredData = composeGraphSchema(
    buildOrganizationSchema(),
    buildBreadcrumbSchema(breadcrumbItems)
  );

  return (
    <div>
      <SeoHead
        title="Portfolio & Case Studies | Website Design Services — Brand Buddies"
        rawTitle
        description="Explore Brand Buddies website design portfolio and concept case studies across restaurant, beauty salon, real estate, and corporate business websites."
        path="/work"
        structuredData={workStructuredData}
      />

      <section className="border-b border-[#E5E5E5] bg-[#FFFFFF] pb-16 pt-14 sm:pb-20 sm:pt-20">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
          <Breadcrumbs items={breadcrumbItems} />

          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#595959]">
            Portfolio &amp; Case Studies
          </p>
          <h1 className="mt-5 max-w-4xl font-editorial text-4xl leading-[1.02] tracking-editorial text-[#080808] sm:text-6xl lg:text-7xl">
            Selected Website Design &amp; Digital Case Studies.
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#595959] sm:text-lg">
            Each showcase below is a clearly labelled demonstration concept illustrating how
            Brand Buddies approaches business website development, editorial hierarchy, and local
            search structure before client engagements go live.
          </p>

          {/* Accessible Category Filter Buttons */}
          <div
            className="mt-10 flex flex-wrap gap-2"
            role="group"
            aria-label="Filter portfolio by category"
          >
            {PROJECT_CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  aria-pressed={active}
                  className={`relative min-h-[44px] border px-4 py-2 text-xs font-medium uppercase tracking-[0.16em] transition-colors ${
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
          <motion.div
            layout
            className="grid grid-cols-1 gap-x-8 gap-y-14 md:grid-cols-2 lg:gap-x-12 lg:gap-y-16"
          >
            {filteredProjects.map((project, index) => (
              <motion.div
                key={project.slug}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }}
              >
                <ProjectCard project={project} index={index} headingLevel="h2" />
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Internal Links to Core Services */}
      <section className="bg-[#FFFFFF] py-16 sm:py-20">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
          <div className="flex flex-col justify-between gap-4 border-b border-[#E5E5E5] pb-6 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#595959]">
                Capabilities Behind Every Build
              </p>
              <h2 className="mt-3 font-editorial text-2xl tracking-editorial text-[#080808] sm:text-4xl">
                Services Powering Our Portfolio Work.
              </h2>
            </div>
            <Link
              to="/services"
              className="bb-link-underline inline-flex min-h-[40px] items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-[#080808]"
            >
              <span>Explore All Services</span>
              <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {SERVICES.map((service) => (
              <Link
                key={service.slug}
                to={`/services/${service.slug}`}
                className="group flex flex-col justify-between border border-[#E5E5E5] p-6 transition-colors hover:border-[#080808]"
              >
                <div>
                  <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#595959]">
                    {service.number}
                  </span>
                  <h3 className="mt-2 font-editorial text-2xl text-[#080808]">{service.title}</h3>
                </div>
                <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.16em] text-[#080808]">
                  <span>Explore {service.shortTitle}</span>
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

      <FinalCta />
    </div>
  );
}
