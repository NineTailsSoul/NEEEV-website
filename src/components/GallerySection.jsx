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
    <section id="gallery" className="py-20 sm:py-28 border-b border-white/[0.08] relative">
      <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#FF5500] mb-3">
              {siteConfig.sections.gallery.eyebrow}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white">
              {siteConfig.sections.gallery.heading}
            </h2>
          </div>
          <p className="max-w-md text-sm sm:text-base text-zinc-400">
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
              className={`group relative text-left rounded-2xl overflow-hidden bg-[#111115] border border-white/[0.1] hover:border-[#FF5500]/60 transition-all ${item.span}`}
            >
              <img
                src={item.image}
                alt={item.title}
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#09090B] via-[#09090B]/25 to-transparent" />

              <div className="absolute top-3 right-3 p-2 rounded-lg bg-[#09090B]/70 backdrop-blur-md border border-white/[0.12] text-zinc-300 opacity-0 group-hover:opacity-100 transition-opacity">
                <Maximize2 className="w-3.5 h-3.5" />
              </div>

              <div className="absolute bottom-0 inset-x-0 p-4 sm:p-5">
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#B8FF29]">
                  {item.category}
                </span>
                <h3 className="font-display text-base sm:text-lg font-semibold text-white mt-0.5">
                  {item.title}
                </h3>
                <p className="text-xs text-zinc-400 mt-1 line-clamp-1">{item.caption}</p>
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
            className="fixed inset-0 z-[80] bg-black/90 backdrop-blur-lg flex items-center justify-center p-4 sm:p-8"
            role="dialog"
            aria-modal="true"
            aria-label="Gallery preview"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-5xl rounded-2xl bg-[#111115] border border-white/[0.12] overflow-hidden"
            >
              <div className="relative aspect-[16/9] bg-black">
                <img
                  src={items[activeIndex].image}
                  alt={items[activeIndex].title}
                  className="w-full h-full object-cover"
                />

                <button
                  type="button"
                  onClick={() => setActiveIndex(null)}
                  className="absolute top-4 right-4 p-2 rounded-lg bg-black/75 text-white border border-white/15 hover:border-[#FF5500]"
                  aria-label="Close lightbox"
                >
                  <X className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setActiveIndex((activeIndex - 1 + items.length) % items.length)}
                  className="absolute left-4 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-black/75 text-white border border-white/15 hover:border-[#FF5500]"
                  aria-label="Previous visual"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>

                <button
                  type="button"
                  onClick={() => setActiveIndex((activeIndex + 1) % items.length)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-black/75 text-white border border-white/15 hover:border-[#FF5500]"
                  aria-label="Next visual"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>

              <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-t border-white/[0.08]">
                <div>
                  <span className="font-mono text-xs text-[#B8FF29] uppercase">
                    {items[activeIndex].category}
                  </span>
                  <h3 className="font-display text-lg font-semibold text-white">
                    {items[activeIndex].title}
                  </h3>
                  <p className="text-sm text-zinc-400">{items[activeIndex].caption}</p>
                </div>
                <span className="font-mono text-xs text-zinc-500">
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
