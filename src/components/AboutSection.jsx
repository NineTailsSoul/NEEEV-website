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
    <section id="about" className="py-20 sm:py-28 border-b border-white/[0.08] relative">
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
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#FF5500] mb-4">
              {siteConfig.about.eyebrow}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-white leading-[1.08]">
              {siteConfig.about.heading}
            </h2>
            <p className="mt-5 text-zinc-400 text-base leading-relaxed">
              {siteConfig.about.description}
            </p>

            <div className="mt-8 pt-6 border-t border-white/[0.08] flex items-center gap-4">
              <div className="px-3 py-1.5 rounded-lg bg-[#111115] border border-white/[0.08] font-mono text-xs text-zinc-300">
                {siteConfig.school.name}
              </div>
              <span className="text-xs font-mono text-zinc-500">
                {siteConfig.school.campus}
              </span>
            </div>

            {/* Destination Anchor where the Floating 3D Cube docks on Mobile & Desktop */}
            <div className="relative mt-6">
              <div
                aria-hidden="true"
                className="absolute inset-6 rounded-full opacity-20 blur-[80px] pointer-events-none"
                style={{
                  background:
                    'radial-gradient(circle, rgba(184,255,41,0.35) 0%, rgba(255,85,0,0.22) 60%, transparent 78%)',
                }}
              />
              <div id="about-cube-anchor" className="w-full h-[180px] sm:h-[220px] lg:h-[260px]" />
            </div>
          </motion.div>

          {/* Numbered Pillars Column with Scroll-Driven Vertical Rail */}
          <div ref={pillarsRef} className="lg:col-span-7 relative sm:pl-8">
            {/* Scroll Progress Track */}
            <div className="hidden sm:block absolute left-0 top-2 bottom-2 w-[2px] bg-white/[0.08] rounded-full overflow-hidden">
              <motion.div
                style={{ scaleY: railProgress }}
                className="w-full h-full origin-top bg-gradient-to-b from-[#FF5500] to-[#B8FF29]"
              />
            </div>

            <div className="grid grid-cols-1 gap-5">
              {siteConfig.about.pillars.map((pillar, idx) => (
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
                  className="group p-6 sm:p-8 rounded-2xl bg-[#111115] border border-white/[0.08] hover:border-white/[0.2] transition-colors flex flex-col sm:flex-row gap-4 sm:gap-6 items-start"
                >
                  <span className="font-mono text-sm font-semibold px-2.5 py-1 rounded-md bg-white/[0.04] border border-white/[0.08] text-[#B8FF29] shrink-0">
                    {pillar.index}
                  </span>
                  <div>
                    <h3 className="font-display text-xl font-semibold text-white group-hover:text-[#FF5500] transition-colors">
                      {pillar.title}
                    </h3>
                    <p className="mt-2 text-sm sm:text-base text-zinc-400 leading-relaxed">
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
