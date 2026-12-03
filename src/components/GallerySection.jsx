import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';
import { useCms } from '../context/CmsContext';

export default function GallerySection() {
  const { content: siteConfig } = useCms();
  const [activeIndex, setActiveIndex] = useState(null);
  const items = siteConfig.gallery || [];

  useEffect(() => {
    if (activeIndex === null) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setActiveIndex(null);
      if (e.key === 'ArrowRight') setActiveIndex((i) => (i + 1) % items.length);
      if (e.key === 'ArrowLeft') setActiveIndex((i) => (i - 1 + items.length) % items.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeIndex, items.length]);

  return (
    <section
      id="gallery"
      className="py-20 sm:py-28 border-b border-white/10 bg-[#03060C] bg-obsidian-atmosphere relative"
    >
      <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#38BDF8] font-semibold mb-3">
              {siteConfig.sections.gallery.eyebrow}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white">
              {siteConfig.sections.gallery.heading}
            </h2>
          </div>
          <p className="max-w-md text-sm sm:text-base text-slate-400">
            {siteConfig.sections.gallery.subheading}
          </p>
        </div>

        {/* Bento Visual Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 auto-rows-[220px] gap-4">
          {items.map((item, idx) => (
            <motion.button
              key={item.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.45, delay: idx * 0.06, ease: [0.16, 1, 0.3, 1] }}
              className={`group relative text-left rounded-2xl overflow-hidden bg-slate-950 border border-white/10 hover:border-sky-500/50 shadow-lg hover:shadow-[0_16px_40px_rgba(13,132,255,0.16)] transition-all ${item.span}`}
            >
              <img
                src={item.image}
                alt={item.title}
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#03060C]/95 via-[#03060C]/35 to-transparent" />

              <div className="absolute top-3 right-3 p-2 rounded-lg bg-[#060B14]/85 backdrop-blur-md border border-white/15 text-white opacity-0 group-hover:opacity-100 transition-opacity">
                <Maximize2 className="w-3.5 h-3.5" />
              </div>

              <div className="absolute bottom-0 inset-x-0 p-4 sm:p-5">
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#38BDF8]">
                  {item.category}
                </span>
                <h3 className="font-display text-base sm:text-lg font-semibold text-white mt-0.5">
                  {item.title}
                </h3>
                <p className="text-xs text-slate-300 mt-1 line-clamp-1">{item.caption}</p>
              </div>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Interactive Lightbox */}
      <AnimatePresence>
        {activeIndex !== null && (
          <motion.div
            data-lenis-prevent
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveIndex(null)}
            className="fixed inset-0 z-[80] bg-black/85 backdrop-blur-lg flex items-center justify-center p-4 sm:p-8"
            role="dialog"
            aria-modal="true"
            aria-label="Gallery preview"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-5xl rounded-2xl bg-[#080E1A] border border-white/15 shadow-2xl overflow-hidden"
            >
              <div className="relative aspect-[16/9] bg-slate-950">
                <img
                  src={items[activeIndex].image}
                  alt={items[activeIndex].title}
                  className="w-full h-full object-cover"
                />

                <button
                  type="button"
                  onClick={() => setActiveIndex(null)}
                  className="absolute top-4 right-4 p-2 rounded-lg bg-[#060B14]/85 text-white border border-white/15 hover:bg-[#0D84FF] hover:border-[#0D84FF] transition-colors"
                  aria-label="Close lightbox"
                >
                  <X className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setActiveIndex((activeIndex - 1 + items.length) % items.length)}
                  className="absolute left-4 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-[#060B14]/85 text-white border border-white/15 hover:bg-[#0D84FF] hover:border-[#0D84FF] transition-colors"
                  aria-label="Previous visual"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>

                <button
                  type="button"
                  onClick={() => setActiveIndex((activeIndex + 1) % items.length)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-[#060B14]/85 text-white border border-white/15 hover:bg-[#0D84FF] hover:border-[#0D84FF] transition-colors"
                  aria-label="Next visual"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>

              <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-t border-white/10 bg-[#080E1A]">
                <div>
                  <span className="font-mono text-xs text-[#38BDF8] font-semibold uppercase">
                    {items[activeIndex].category}
                  </span>
                  <h3 className="font-display text-lg font-semibold text-white">
                    {items[activeIndex].title}
                  </h3>
                  <p className="text-sm text-slate-400">{items[activeIndex].caption}</p>
                </div>
                <span className="font-mono text-xs text-slate-400">
                  {String(activeIndex + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
