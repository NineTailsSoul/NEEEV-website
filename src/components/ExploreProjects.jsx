import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight, LayoutGrid, List, Search, X } from 'lucide-react';
import { useCms } from '../context/CmsContext';
import ProjectCard from './ProjectCard';

export default function ExploreProjects() {
  const { content: siteConfig, projects, categories: PROJECT_CATEGORIES } = useCms();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState('grid');

  const categoryCounts = useMemo(() => {
    const counts = { All: projects.length };
    PROJECT_CATEGORIES.slice(1).forEach((cat) => {
      counts[cat] = projects.filter((p) => p.category === cat).length;
    });
    return counts;
  }, [projects, PROJECT_CATEGORIES]);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return projects.filter((project) => {
      const matchesCat =
        selectedCategory === 'All' || project.category === selectedCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        project.title.toLowerCase().includes(q) ||
        project.tagline.toLowerCase().includes(q) ||
        project.teamName.toLowerCase().includes(q) ||
        project.code.toLowerCase().includes(q) ||
        project.techStack.some((t) => t.toLowerCase().includes(q)) ||
        (project.tags || []).some((t) => t.toLowerCase().includes(q)) ||
        project.members.some((m) => m.name.toLowerCase().includes(q))
      );
    });
  }, [selectedCategory, searchQuery, projects]);

  return (
    <section
      id="projects"
      className="py-20 sm:py-28 border-b border-white/10 bg-[#03060C] bg-obsidian-atmosphere relative"
    >
      <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header + Stop 4 Cube Anchor (Left on Desktop, below heading on Mobile) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center mb-10">
          <div className="lg:col-span-4 order-2 lg:order-1 relative flex items-center justify-center">
            <div
              aria-hidden="true"
              className="absolute inset-4 rounded-full opacity-50 blur-[75px] pointer-events-none"
              style={{
                background: 'radial-gradient(circle, rgba(13,132,255,0.34), transparent 72%)',
              }}
            />
            <div id="projects-cube-anchor" className="w-full h-[150px] sm:h-[175px]" />
          </div>
          <div className="lg:col-span-8 order-1 lg:order-2">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#38BDF8] font-semibold mb-3">
              {siteConfig.sections.explore.eyebrow}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white">
              {siteConfig.sections.explore.heading}
            </h2>
            <p className="mt-4 max-w-xl text-sm sm:text-base text-slate-400">
              {siteConfig.sections.explore.subheading}
            </p>
          </div>
        </div>

        {/* Controls Bar: Categories + Search + View Switch */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-10 pb-6 border-b border-white/10">
          {/* Category Pills */}
          <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Filter projects by category">
            {PROJECT_CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(category)}
                  className={`relative px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium transition-colors ${
                    active
                      ? 'text-white'
                      : 'text-slate-300 hover:text-white bg-white/[0.04] border border-white/10'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="categoryActivePill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-xl bg-[#0D84FF] shadow-[0_4px_18px_rgba(13,132,255,0.35)]"
                    />
                  )}
                  <span className="relative z-10 inline-flex items-center gap-1.5">
                    <span>{category}</span>
                    <span
                      className={`font-mono text-[11px] ${
                        active ? 'text-sky-100' : 'text-slate-400'
                      }`}
                    >
                      {categoryCounts[category] ?? 0}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search Input & View Mode */}
          <div className="flex items-center gap-2.5">
            <div className="relative flex-1 sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter by name, team, tech..."
                aria-label="Filter projects"
                className="w-full pl-9 pr-8 py-2 rounded-xl bg-[#080E1A]/90 border border-white/15 focus:border-[#0D84FF] text-sm text-white placeholder-slate-400 focus:outline-none shadow-sm transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                  aria-label="Clear filter"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="inline-flex p-1 rounded-xl bg-[#080E1A] border border-white/10">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-lg transition-colors ${
                  viewMode === 'grid'
                    ? 'bg-[#0D84FF] text-white shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
                aria-label="Grid view"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`p-1.5 rounded-lg transition-colors ${
                  viewMode === 'list'
                    ? 'bg-[#0D84FF] text-white shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
                aria-label="Index table view"
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Empty State */}
        {filteredProjects.length === 0 ? (
          <div className="py-20 text-center rounded-2xl bg-[#080E1A]/80 border border-white/10">
            <p className="font-display text-xl text-white">No matching projects found</p>
            <p className="text-sm text-slate-400 mt-2">
              Try clearing your filter or switching to another innovation track.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('All');
                setSearchQuery('');
              }}
              className="mt-5 px-4 py-2 rounded-lg bg-[#0D84FF] text-white text-sm font-semibold hover:bg-[#1E90FF] transition-colors"
            >
              Reset Filters
            </button>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProjects.map((project, index) => (
              <ProjectCard key={project.id} project={project} index={index} />
            ))}
          </div>
        ) : (
          /* Compact Architectural Index View */
          <div className="rounded-2xl bg-[#080E1A]/95 border border-white/10 shadow-xl overflow-hidden divide-y divide-white/10">
            {filteredProjects.map((project) => (
              <Link
                key={project.id}
                to={`/project/${project.slug}`}
                className="group flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 sm:px-6 sm:py-4 hover:bg-sky-500/[0.08] transition-colors"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <span className="font-mono text-xs font-semibold text-[#38BDF8] shrink-0 w-16">
                    {project.code}
                  </span>
                  <img
                    src={project.coverImage}
                    alt={project.title}
                    className="w-14 h-10 rounded-md object-cover border border-white/15 shrink-0 hidden sm:block"
                  />
                  <div className="min-w-0">
                    <h3 className="font-display text-base sm:text-lg font-semibold text-white group-hover:text-[#38BDF8] transition-colors truncate">
                      {project.title}
                    </h3>
                    <p className="text-xs text-slate-400 truncate">{project.tagline}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                  <span className="px-2.5 py-1 rounded-md bg-sky-500/10 border border-sky-400/25 text-[11px] font-mono text-sky-300">
                    {project.category}
                  </span>
                  <span className="text-xs text-slate-400 hidden md:inline">
                    {project.teamName}
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-[#38BDF8] transition-colors" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
