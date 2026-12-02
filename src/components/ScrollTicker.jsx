import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useCms } from '../context/CmsContext';

export default function ScrollTicker() {
  const { content: siteConfig, categories } = useCms();
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  const xShift = useTransform(scrollYProgress, [0, 1], ['0%', '-18%']);

  const items = [
    siteConfig.event.name,
    siteConfig.school.shortBadge,
    ...categories.slice(1),
    'STUDENT PROTOTYPES',
    'DESIGN & ENGINEERING',
  ];

  const repeated = [...items, ...items];

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="relative py-3.5 border-b border-white/[0.08] bg-[#0B0B0F] overflow-hidden select-none"
    >
      <motion.div
        style={{ x: xShift }}
        className="flex items-center gap-6 whitespace-nowrap will-change-transform"
      >
        {repeated.map((label, idx) => (
          <div key={`${label}-${idx}`} className="inline-flex items-center gap-6">
            <span
              className={`font-mono text-xs uppercase tracking-[0.22em] ${
                idx % 3 === 0
                  ? 'text-[#FF5500]'
                  : idx % 3 === 1
                    ? 'text-zinc-300'
                    : 'text-[#B8FF29]'
              }`}
            >
              {label}
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-white/20" />
          </div>
        ))}
      </motion.div>
    </div>
  );
}
