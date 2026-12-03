import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useLenis } from 'lenis/react';
import { ArrowDownRight, Layers, Megaphone, Users } from 'lucide-react';
import { useCms } from '../context/CmsContext';
import { scrollToSection } from '../utils/scroll';

export default function HeroSection() {
  const { content: siteConfig, projects, categories, members } = useCms();
  const heroRef = useRef(null);
  const lenis = useLenis();
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '18%']);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1.05, 1.16]);
  const headlineY = useTransform(scrollYProgress, [0, 1], ['0px', '-28px']);

  const totalProjects = projects.length;
  const totalTracks = Math.max(categories.length - 1, 0);
  const totalInnovators =
    members.length > 0
      ? members.length
      : projects.reduce((sum, p) => sum + (p.members?.length || 0), 0);
  const customStats =
    siteConfig.stats && !siteConfig.stats.useAutoCounts && siteConfig.stats.customStats?.length > 0
      ? siteConfig.stats.customStats
      : null;
  const activeAnnouncement = (siteConfig.announcements || [])[0] || null;

  const scrollTo = (id) => {
    scrollToSection(lenis, id);
  };

  return (
    <section
      id="hero-section"
      ref={heroRef}
      className="relative min-h-[92vh] pt-24 pb-16 flex flex-col justify-between overflow-hidden border-b border-white/10 bg-[#03060C] bg-obsidian-atmosphere"
    >
      {/* Architectural Grid + Subtle Dark Exhibition Wash */}
      <div className="absolute inset-0 bg-architectural-grid pointer-events-none" />
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <motion.img
          src={siteConfig.event.heroVisual}
          alt="NEEV Innovation Showcase backdrop"
          style={{ y: bgY, scale: bgScale }}
          className="w-full h-full object-cover opacity-[0.07] grayscale will-change-transform"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#03060C]/75 via-transparent to-[#03060C]" />
      </div>

      {/* Atmospheric Radial Electric-Blue Glows (Top-Left + Right Anchor) */}
      <div
        aria-hidden="true"
        className="absolute -top-32 -left-24 w-[620px] h-[520px] rounded-full pointer-events-none opacity-65 blur-[130px]"
        style={{
          background:
            'radial-gradient(circle, rgba(13,132,255,0.28) 0%, rgba(14,116,214,0.10) 55%, transparent 75%)',
        }}
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-24 -right-16 w-[560px] h-[520px] rounded-full pointer-events-none opacity-60 blur-[130px]"
        style={{
          background:
            'radial-gradient(circle, rgba(13,132,255,0.26) 0%, rgba(56,189,248,0.09) 55%, transparent 75%)',
        }}
      />

      <div className="relative z-20 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-6 sm:pt-12">
        {/* Optional Active Announcement Strip */}
        {activeAnnouncement && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-5 inline-flex flex-wrap items-center gap-2.5 px-3.5 py-2 rounded-xl bg-sky-500/10 border border-sky-400/25 text-xs sm:text-sm text-slate-200 backdrop-blur-md"
          >
            <Megaphone className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" />
            {activeAnnouncement.badge && (
              <span className="px-2 py-0.5 rounded bg-[#0D84FF] text-white font-mono text-[10px] font-semibold uppercase">
                {activeAnnouncement.badge}
              </span>
            )}
            <span className="font-semibold text-white">{activeAnnouncement.title}</span>
            {activeAnnouncement.message && (
              <span className="text-slate-300">— {activeAnnouncement.message}</span>
            )}
            {activeAnnouncement.link && (
              <a
                href={activeAnnouncement.link}
                className="font-mono text-xs text-[#38BDF8] underline underline-offset-2"
              >
                Details →
              </a>
            )}
          </motion.div>
        )}

        {/* Top Metadata Strip */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-wrap items-center gap-3 mb-8"
        >
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono uppercase tracking-wider bg-white/[0.04] border border-white/15 text-slate-300 backdrop-blur-sm">
            <span className="w-2 h-2 rounded-full bg-[#0D84FF] animate-pulse" />
            {siteConfig.event.editionLabel}
          </span>
          <span className="text-xs font-mono text-slate-400">
            {siteConfig.school.name} · {siteConfig.school.campus}
          </span>
        </motion.div>

        {/* Main Asymmetric Hero Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <motion.div style={{ y: headlineY }} className="lg:col-span-7 will-change-transform">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="flex items-baseline gap-3 mb-3">
                <span className="font-mono text-xs sm:text-sm uppercase tracking-[0.22em] text-[#38BDF8] font-semibold">
                  {siteConfig.event.name} ANNUAL FUNCTION
                </span>
                <span className="h-px w-12 bg-sky-500/40 hidden sm:inline-block" />
              </div>

              <h1 className="font-display text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tightest text-white leading-[0.98]">
                {(siteConfig.event.heroHeadline || []).map((line, i) => (
                  <span
                    key={`${line}-${i}`}
                    className={`block ${
                      i === (siteConfig.event.heroHeadline || []).length - 1
                        ? 'text-transparent bg-clip-text bg-gradient-to-r from-[#0D84FF] via-[#38BDF8] to-cyan-400'
                        : ''
                    }`}
                  >
                    {line}
                  </span>
                ))}
              </h1>
            </motion.div>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="mt-6 max-w-2xl text-base sm:text-lg text-slate-400 leading-relaxed"
            >
              {siteConfig.event.heroSubheadline}
            </motion.p>

            {/* Primary Actions — Crisp Solid White CTA + Dark Outlined CTA matching reference */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="mt-8 flex flex-wrap items-center gap-3.5"
            >
              <button
                type="button"
                onClick={() => scrollTo('projects')}
                className="group inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-white hover:bg-slate-100 text-slate-950 font-semibold text-sm sm:text-base shadow-[0_10px_28px_rgba(255,255,255,0.12)] transition-all"
              >
                {siteConfig.event.ctaPrimary}
                <ArrowDownRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
              </button>

              <button
                type="button"
                onClick={() => scrollTo('teams')}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#080E1A]/90 hover:bg-white/[0.08] text-white border border-white/20 hover:border-sky-400/60 shadow-sm font-medium text-sm sm:text-base transition-all"
              >
                {siteConfig.event.ctaSecondary}
              </button>
            </motion.div>
          </motion.div>

          {/* Borderless Spatial Anchor for Floating 3D Sci-Fi Cube */}
          <div className="lg:col-span-5 relative flex items-center justify-center">
            <div
              aria-hidden="true"
              className="absolute inset-4 rounded-full opacity-55 blur-[95px] pointer-events-none"
              style={{
                background:
                  'radial-gradient(circle, rgba(13,132,255,0.38) 0%, rgba(56,189,248,0.14) 55%, transparent 75%)',
              }}
            />
            <div
              id="hero-cube-anchor"
              className="w-full h-[280px] sm:h-[340px] lg:h-[420px]"
            />
          </div>
        </div>
      </div>

      {/* Bottom Exhibition Telemetry Strip */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-20 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 mt-14"
      >
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-white/10 rounded-2xl overflow-hidden border border-white/10 shadow-[0_12px_40px_rgba(0,0,0,0.5)]">
          {customStats ? (
            customStats.slice(0, 4).map((stat, i) => (
              <div key={`${stat.label}-${i}`} className="bg-[#080E1A]/95 p-4 sm:p-5">
                <div className="text-xs font-mono text-slate-400 uppercase">{stat.label}</div>
                <div className="font-display text-2xl sm:text-3xl font-bold text-white mt-1">
                  {stat.value}
                </div>
                {stat.subtext && (
                  <div className="text-xs text-slate-400 truncate mt-0.5">{stat.subtext}</div>
                )}
              </div>
            ))
          ) : (
            <>
              <div className="bg-[#080E1A]/95 p-4 sm:p-5">
                <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
                  <Layers className="w-3.5 h-3.5 text-[#0D84FF]" />
                  PROTOTYPES
                </div>
                <div className="font-display text-2xl sm:text-3xl font-bold text-white mt-1">
                  {String(totalProjects).padStart(2, '0')}
                </div>
              </div>

              <div className="bg-[#080E1A]/95 p-4 sm:p-5">
                <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
                  <Users className="w-3.5 h-3.5 text-[#38BDF8]" />
                  STUDENT BUILDERS
                </div>
                <div className="font-display text-2xl sm:text-3xl font-bold text-white mt-1">
                  {String(totalInnovators).padStart(2, '0')}
                </div>
              </div>

              <div className="bg-[#080E1A]/95 p-4 sm:p-5">
                <div className="text-xs font-mono text-slate-400">INNOVATION TRACKS</div>
                <div className="font-display text-2xl sm:text-3xl font-bold text-white mt-1">
                  {String(totalTracks).padStart(2, '0')}
                </div>
              </div>

              <div className="bg-[#080E1A]/95 p-4 sm:p-5">
                <div className="text-xs font-mono text-slate-400">EVENT SCHEDULE</div>
                <div className="font-display text-sm sm:text-base font-semibold text-white mt-1.5 truncate">
                  {siteConfig.event.eventDate}
                </div>
                <div className="text-xs text-slate-400 truncate mt-0.5">{siteConfig.event.venue}</div>
              </div>
            </>
          )}
        </div>
      </motion.div>
    </section>
  );
}
