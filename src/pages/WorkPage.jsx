import { useState } from 'react';
import { motion } from 'motion/react';
import SeoHead from '../components/SeoHead';
import ProjectCard from '../components/ProjectCard';
import FinalCta from '../components/FinalCta';
import { PROJECT_CATEGORIES, PROJECTS } from '../data/projects';

export default function WorkPage() {
  const [selectedCategory, setSelectedCategory] = useState('All');

  const filteredProjects =
    selectedCategory === 'All'
      ? PROJECTS
      : PROJECTS.filter((project) => project.category === selectedCategory);

  return (
    <div>
      <SeoHead
        title="Work & Portfolio"
        description="Explore Brand Buddies demonstration concept projects across restaurant, beauty & salon, real estate, and business websites."
        path="/work"
      />

      <section className="border-b border-[#E5E5E5] bg-[#FFFFFF] pb-16 pt-14 sm:pb-20 sm:pt-20">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#595959]">
            Portfolio &amp; Case Studies
          </p>
          <h1 className="mt-5 max-w-4xl font-editorial text-4xl leading-[1.02] tracking-editorial text-[#080808] sm:text-6xl lg:text-7xl">
            Editorial Web Craft Across Four Core Sectors.
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#595959] sm:text-lg">
            Each showcase below is a clearly labelled demonstration concept illustrating how
            Brand Buddies approaches architecture, visual hierarchy, and conversion flow before
            client engagements go live.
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

      <section className="bg-[#FFFFFF] py-16 sm:py-24">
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
                <ProjectCard project={project} index={index} />
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      <FinalCta />
    </div>
  );
}
