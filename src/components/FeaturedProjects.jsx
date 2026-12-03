import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { useCms } from '../context/CmsContext';

export default function FeaturedProjects() {
  const { content: siteConfig, projects } = useCms();
  const sectionRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  const leadImageY = useTransform(scrollYProgress, [0, 1], ['-6%', '6%']);
  const stackOffsetY = useTransform(scrollYProgress, [0, 1], ['14px', '-14px']);

  const featured = projects.filter((p) => p.featured).slice(0, 3);
  if (featured.length === 0) return null;

  const [lead, ...secondary] = featured;

  return (
    <section
      ref={sectionRef}
      id="featured"
      className="py-20 sm:py-28 border-b border-white/10 bg-[#050A14] overflow-x-clip relative"
    >
      {/* Subtle Top-Right & Bottom-Left Atmospheric Blue Glow matching reference bg */}
      <div
        aria-hidden="true"
        className="absolute -top-24 -right-24 w-[520px] h-[460px] rounded-full opacity-55 blur-[130px] pointer-events-none"
        style={{
          background:
            'radial-gradient(circle, rgba(13,132,255,0.22) 0%, rgba(14,116,214,0.08) 55%, transparent 75%)',
        }}
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-24 -left-24 w-[480px] h-[440px] rounded-full opacity-45 blur-[130px] pointer-events-none"
        style={{
          background:
            'radial-gradient(circle, rgba(13,132,255,0.18) 0%, transparent 72%)',
        }}
      />

      <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header + Stop 3 Cube Anchor (Right) */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center mb-12"
        >
          <div className="lg:col-span-8">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#38BDF8] font-semibold mb-3">
              {siteConfig.sections.featured.eyebrow}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white">
              {siteConfig.sections.featured.heading}
            </h2>
            <p className="mt-4 max-w-xl text-sm sm:text-base text-slate-400">
              {siteConfig.sections.featured.subheading}
            </p>
          </div>
          <div className="lg:col-span-4 relative flex items-center justify-center">
            <div
              aria-hidden="true"
              className="absolute inset-4 rounded-full opacity-50 blur-[75px] pointer-events-none"
              style={{
                background: 'radial-gradient(circle, rgba(13,132,255,0.34), transparent 72%)',
              }}
            />
            <div id="featured-cube-anchor" className="w-full h-[150px] sm:h-[175px]" />
          </div>
        </motion.div>

        {/* Asymmetric Bento Showcase */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Primary Lead Card with Inner Scroll-Parallax Image */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7"
          >
            <Link
              to={`/project/${lead.slug}`}
              className="group relative flex flex-col h-full rounded-2xl bg-[#080E1A]/95 border border-white/10 hover:border-sky-500/50 shadow-[0_10px_36px_rgba(0,0,0,0.45)] hover:shadow-[0_18px_46px_rgba(13,132,255,0.18)] overflow-hidden transition-all duration-300"
            >
              <div className="relative aspect-[16/10] bg-slate-950 overflow-hidden">
                <motion.img
                  src={lead.coverImage}
                  alt={lead.title}
                  style={{ y: leadImageY, scale: 1.12 }}
                  className="w-full h-full object-cover will-change-transform"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#080E1A]/85 via-transparent to-transparent" />

                <div className="absolute top-4 left-4 flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full bg-[#0D84FF] text-white font-mono text-[11px] font-semibold uppercase tracking-wider shadow-[0_4px_16px_rgba(13,132,255,0.4)]">
                    Lead Spotlight
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-[#060B14]/85 backdrop-blur-md border border-white/15 font-mono text-[11px] font-semibold text-white">
                    {lead.code}
                  </span>
                </div>
              </div>

              <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between gap-6">
                <div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="font-mono text-xs font-semibold text-[#38BDF8] uppercase tracking-wider">
                      {lead.category}
                    </span>
                    <span className="font-mono text-xs text-slate-400">{lead.teamName}</span>
                  </div>

                  <h3 className="font-display text-2xl sm:text-3xl font-bold text-white group-hover:text-[#38BDF8] transition-colors mt-2">
                    {lead.title}
                  </h3>
                  <p className="mt-3 text-sm sm:text-base text-slate-400 leading-relaxed">
                    {lead.proposedSolution}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-white/10">
                  <div className="flex flex-wrap gap-2">
                    {(lead.techStack || []).slice(0, 3).map((tech) => (
                      <span
                        key={tech}
                        className="px-2.5 py-1 rounded-md bg-sky-500/10 border border-sky-400/25 font-mono text-[11px] text-sky-300"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#38BDF8] group-hover:text-white transition-colors">
                    View Dossier
                    <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </div>
              </div>
            </Link>
          </motion.div>

          {/* Secondary Stacked Cards with Scroll-Driven Vertical Drift */}
          <motion.div
            style={{ y: stackOffsetY }}
            className="lg:col-span-5 flex flex-col gap-5 will-change-transform"
          >
            {secondary.map((project, idx) => (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{
                  duration: 0.5,
                  delay: (idx + 1) * 0.08,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="flex-1"
              >
                <Link
                  to={`/project/${project.slug}`}
                  className="group h-full flex flex-col sm:flex-row lg:flex-col rounded-2xl bg-[#080E1A]/95 border border-white/10 hover:border-sky-500/50 shadow-[0_8px_28px_rgba(0,0,0,0.4)] hover:shadow-[0_14px_38px_rgba(13,132,255,0.16)] overflow-hidden transition-all duration-300"
                >
                  <div className="relative sm:w-48 lg:w-full aspect-[16/9] bg-slate-950 overflow-hidden shrink-0">
                    <img
                      src={project.coverImage}
                      alt={project.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#080E1A]/75 via-transparent to-transparent" />
                    <div className="absolute top-3 left-3">
                      <span className="px-2.5 py-1 rounded-md bg-[#060B14]/85 backdrop-blur-md border border-white/15 font-mono text-[11px] font-semibold text-white">
                        {project.code}
                      </span>
                    </div>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs font-mono">
                        <span className="text-[#38BDF8] font-semibold">{project.category}</span>
                        <span className="text-slate-400">{project.booth}</span>
                      </div>
                      <h3 className="font-display text-xl font-bold text-white group-hover:text-[#38BDF8] transition-colors mt-1.5">
                        {project.title}
                      </h3>
                      <p className="mt-1.5 text-sm text-slate-400 line-clamp-2">
                        {project.tagline}
                      </p>
                    </div>

                    <div className="flex items-center justify-between text-xs pt-3 border-t border-white/10">
                      <span className="text-slate-300 font-medium">{project.teamName}</span>
                      <span className="inline-flex items-center gap-1 font-mono text-[#38BDF8] group-hover:text-white font-medium transition-colors">
                        Inspect <ArrowUpRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
