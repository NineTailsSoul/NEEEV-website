import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { useCms } from '../context/CmsContext';

export default function FaqSection() {
  const { content } = useCms();
  const faqs = content.faqs || [];
  const [openId, setOpenId] = useState(null);

  if (faqs.length === 0) return null;

  const headingMeta = content.sections?.faqs || {
    eyebrow: '06 // VISITOR GUIDE',
    heading: 'Frequently Asked Questions',
    subheading: 'Helpful event information for visitors, parents, students, and judges.',
  };

  return (
    <section
      id="faqs"
      className="py-20 sm:py-24 border-b border-white/10 bg-[#050A14] relative overflow-hidden"
    >
      <div className="relative z-20 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-10">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#38BDF8] font-semibold mb-3">
            {headingMeta.eyebrow}
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
            {headingMeta.heading}
          </h2>
          {headingMeta.subheading && (
            <p className="mt-3 text-sm sm:text-base text-slate-400">{headingMeta.subheading}</p>
          )}
        </div>

        <div className="space-y-3">
          {faqs.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div
                key={item.id}
                className="rounded-2xl bg-[#080E1A]/95 border border-white/10 shadow-sm overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                  className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 hover:bg-white/[0.04] transition-colors"
                  aria-expanded={isOpen}
                >
                  <span className="font-display text-base sm:text-lg font-medium text-white">
                    {item.question}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#38BDF8] shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.22 }}
                      className="overflow-hidden"
                    >
                      <div className="px-6 pb-5 pt-3 text-sm sm:text-base text-slate-300 leading-relaxed border-t border-white/10">
                        {item.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
