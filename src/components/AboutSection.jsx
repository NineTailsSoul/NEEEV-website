import { useRef } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { useCms } from '../context/CmsContext';

export default function AboutSection() {
  const { content: siteConfig } = useCms();
  const pillarsRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: pillarsRef,
    offset: ['start 80%', 'end 60%'],
  });

  const railProgress = useSpring(scrollYProgress, {
    stiffness: 200,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <section
      id="about"
      className="py-20 sm:py-28 border-b border-white/10 bg-[#03060C] bg-obsidian-atmosphere relative"
    >
      <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Editorial Intro Column + Open 3D Cube Destination Zone */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#38BDF8] font-semibold mb-4">
              {siteConfig.about.eyebrow}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-white leading-[1.08]">
              {siteConfig.about.heading}
            </h2>
            <p className="mt-5 text-slate-400 text-base leading-relaxed">
              {siteConfig.about.description}
            </p>

            <div className="mt-8 pt-6 border-t border-white/10 flex items-center gap-4">
              <div className="px-3 py-1.5 rounded-lg bg-sky-500/10 border border-sky-400/25 font-mono text-xs text-sky-300 font-medium">
                {siteConfig.school.name}
              </div>
              <span className="text-xs font-mono text-slate-400">
                {siteConfig.school.campus}
              </span>
            </div>

            {/* Destination Anchor where the Floating 3D Cube docks on Mobile & Desktop */}
            <div className="relative mt-6">
              <div
                aria-hidden="true"
                className="absolute inset-6 rounded-full opacity-50 blur-[85px] pointer-events-none"
                style={{
                  background:
                    'radial-gradient(circle, rgba(13,132,255,0.35) 0%, rgba(56,189,248,0.12) 60%, transparent 78%)',
                }}
              />
              <div id="about-cube-anchor" className="w-full h-[180px] sm:h-[220px] lg:h-[260px]" />
            </div>
          </motion.div>

          {/* Numbered Pillars Column with Scroll-Driven Vertical Rail */}
          <div ref={pillarsRef} className="lg:col-span-7 relative sm:pl-8">
            {/* Scroll Progress Track */}
            <div className="hidden sm:block absolute left-0 top-2 bottom-2 w-[2px] bg-white/10 rounded-full overflow-hidden">
              <motion.div
                style={{ scaleY: railProgress }}
                className="w-full h-full origin-top bg-gradient-to-b from-[#0D84FF] to-[#38BDF8]"
              />
            </div>

            <div className="grid grid-cols-1 gap-5">
              {(siteConfig.about.pillars || []).map((pillar, idx) => (
                <motion.div
                  key={pillar.index}
                  initial={{ opacity: 0, x: 16 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: '-70px' }}
                  transition={{
                    duration: 0.55,
                    delay: idx * 0.08,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="group p-6 sm:p-8 rounded-2xl bg-[#080E1A]/90 border border-white/10 hover:border-sky-500/45 shadow-[0_6px_28px_rgba(0,0,0,0.35)] hover:shadow-[0_14px_38px_rgba(13,132,255,0.14)] transition-all flex flex-col sm:flex-row gap-4 sm:gap-6 items-start"
                >
                  <span className="font-mono text-sm font-semibold px-2.5 py-1 rounded-md bg-sky-500/10 border border-sky-400/25 text-[#38BDF8] shrink-0">
                    {pillar.index}
                  </span>
                  <div>
                    <h3 className="font-display text-xl font-semibold text-white group-hover:text-[#38BDF8] transition-colors">
                      {pillar.title}
                    </h3>
                    <p className="mt-2 text-sm sm:text-base text-slate-400 leading-relaxed">
                      {pillar.description}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
