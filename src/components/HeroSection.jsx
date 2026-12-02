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
  const bgOpacity = useTransform(scrollYProgress, [0, 0.9], [0.22, 0.04]);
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
      className="relative min-h-[92vh] pt-24 pb-16 flex flex-col justify-between overflow-hidden border-b border-white/[0.08]"
    >
      {/* Architectural Grid + Scroll-Parallax Exhibition Backdrop */}
      <div className="absolute inset-0 bg-architectural-grid pointer-events-none" />
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <motion.img
          src={siteConfig.event.heroVisual}
          alt="NEEV Innovation Showcase backdrop"
          style={{ y: bgY, scale: bgScale, opacity: bgOpacity }}
          className="w-full h-full object-cover mix-blend-luminosity will-change-transform"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#09090B]/90 via-[#09090B]/75 to-[#09090B]" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#09090B] via-[#09090B]/70 to-transparent" />
      </div>

      {/* Subtle Structural Accent Glow */}
      <div
        className="absolute -top-32 right-0 w-[520px] h-[520px] rounded-full pointer-events-none opacity-15 blur-[120px]"
        style={{ background: 'radial-gradient(circle, #FF5500 0%, transparent 70%)' }}
      />

      <div className="relative z-20 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-6 sm:pt-12">
        {/* Optional Active Announcement Strip */}
        {activeAnnouncement && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-5 inline-flex flex-wrap items-center gap-2.5 px-3.5 py-2 rounded-xl bg-[#FF5500]/10 border border-[#FF5500]/30 text-xs sm:text-sm text-zinc-200"
          >
            <Megaphone className="w-3.5 h-3.5 text-[#FF5500] shrink-0" />
            {activeAnnouncement.badge && (
              <span className="px-2 py-0.5 rounded bg-[#FF5500] text-black font-mono text-[10px] font-semibold uppercase">
                {activeAnnouncement.badge}
              </span>
            )}
            <span className="font-medium text-white">{activeAnnouncement.title}</span>
            {activeAnnouncement.message && (
              <span className="text-zinc-300">— {activeAnnouncement.message}</span>
            )}
            {activeAnnouncement.link && (
              <a
                href={activeAnnouncement.link}
                className="font-mono text-xs text-[#B8FF29] underline underline-offset-2"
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
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono uppercase tracking-wider bg-[#111115] border border-white/[0.12] text-zinc-200">
            <span className="w-2 h-2 rounded-full bg-[#B8FF29] animate-pulse" />
            {siteConfig.event.editionLabel}
          </span>
          <span className="text-xs font-mono text-zinc-400">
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
                <span className="font-mono text-xs sm:text-sm uppercase tracking-[0.22em] text-[#FF5500]">
                  {siteConfig.event.name} ANNUAL FUNCTION
                </span>
                <span className="h-px w-12 bg-white/20 hidden sm:inline-block" />
              </div>

              <h1 className="font-display text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tightest text-white leading-[0.98]">
                {siteConfig.event.heroHeadline.map((line, i) => (
                  <span
                    key={line}
                    className={`block ${
                      i === siteConfig.event.heroHeadline.length - 1
                        ? 'text-transparent bg-clip-text bg-gradient-to-r from-[#F5F5F7] via-[#F5F5F7] to-zinc-500'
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
              className="mt-6 max-w-2xl text-base sm:text-lg text-zinc-400 leading-relaxed"
            >
              {siteConfig.event.heroSubheadline}
            </motion.p>

            {/* Primary Actions */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="mt-8 flex flex-wrap items-center gap-3.5"
            >
              <button
                type="button"
                onClick={() => scrollTo('projects')}
                className="group inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-[#FF5500] hover:bg-[#ff6a1a] text-black font-semibold text-sm sm:text-base transition-all"
              >
                {siteConfig.event.ctaPrimary}
                <ArrowDownRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
              </button>

              <button
                type="button"
                onClick={() => scrollTo('teams')}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#111115] hover:bg-[#18181E] text-white border border-white/[0.12] hover:border-white/[0.24] font-medium text-sm sm:text-base transition-all"
              >
                {siteConfig.event.ctaSecondary}
              </button>
            </motion.div>
          </motion.div>

          {/* Borderless Spatial Anchor for Floating 3D Sci-Fi Cube */}
          <div className="lg:col-span-5 relative flex items-center justify-center">
            <div
              aria-hidden="true"
              className="absolute inset-4 rounded-full opacity-25 blur-[90px] pointer-events-none"
              style={{
                background:
                  'radial-gradient(circle, rgba(255,85,0,0.45) 0%, rgba(184,255,41,0.16) 55%, transparent 75%)',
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
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-white/[0.08] rounded-2xl overflow-hidden border border-white/[0.08]">
          {customStats ? (
            customStats.slice(0, 4).map((stat, i) => (
              <div key={`${stat.label}-${i}`} className="bg-[#09090B]/95 p-4 sm:p-5">
                <div className="text-xs font-mono text-zinc-400 uppercase">{stat.label}</div>
                <div className="font-display text-2xl sm:text-3xl font-bold text-white mt-1">
                  {stat.value}
                </div>
                {stat.subtext && (
                  <div className="text-xs text-zinc-500 truncate mt-0.5">{stat.subtext}</div>
                )}
              </div>
            ))
          ) : (
            <>
              <div className="bg-[#09090B]/95 p-4 sm:p-5">
                <div className="flex items-center gap-2 text-xs font-mono text-zinc-400">
                  <Layers className="w-3.5 h-3.5 text-[#FF5500]" />
                  PROTOTYPES
                </div>
                <div className="font-display text-2xl sm:text-3xl font-bold text-white mt-1">
                  {String(totalProjects).padStart(2, '0')}
                </div>
              </div>

              <div className="bg-[#09090B]/95 p-4 sm:p-5">
                <div className="flex items-center gap-2 text-xs font-mono text-zinc-400">
                  <Users className="w-3.5 h-3.5 text-[#B8FF29]" />
                  STUDENT BUILDERS
                </div>
                <div className="font-display text-2xl sm:text-3xl font-bold text-white mt-1">
                  {String(totalInnovators).padStart(2, '0')}
                </div>
              </div>

              <div className="bg-[#09090B]/95 p-4 sm:p-5">
                <div className="text-xs font-mono text-zinc-400">INNOVATION TRACKS</div>
                <div className="font-display text-2xl sm:text-3xl font-bold text-white mt-1">
                  {String(totalTracks).padStart(2, '0')}
                </div>
              </div>

              <div className="bg-[#09090B]/95 p-4 sm:p-5">
                <div className="text-xs font-mono text-zinc-400">EVENT SCHEDULE</div>
                <div className="font-display text-sm sm:text-base font-medium text-zinc-200 mt-1.5 truncate">
                  {siteConfig.event.eventDate}
                </div>
                <div className="text-xs text-zinc-500 truncate mt-0.5">{siteConfig.event.venue}</div>
              </div>
            </>
          )}
        </div>
      </motion.div>
    </section>
  );
}
