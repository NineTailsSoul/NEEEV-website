import { AnimatePresence, motion } from 'framer-motion';
import { useCms } from '../context/CmsContext';

/**
 * Full-screen Obsidian & Electric Blue preloader displayed on initial homepage entry while
 * the 3D Sci-Fi Cube (`sci-fi-cube.glb`) downloads and compiles WebGL shaders behind it.
 */
export default function PageLoader({ visible, progress }) {
  const { content } = useCms();
  const clamped = Math.max(0, Math.min(100, Math.round(progress)));

  const statusText =
    clamped < 88
      ? 'LOADING 3D CORE...'
      : clamped < 100
        ? 'COMPILING WEBGL SHADERS...'
        : 'LAUNCHING SHOWCASE';

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="neev-page-loader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, y: -16 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-[95] bg-[#03060C] bg-obsidian-atmosphere text-white flex flex-col items-center justify-center px-6 select-none overflow-hidden"
          role="status"
          aria-live="polite"
          aria-label="Loading NEEV 3D showcase"
        >
          {/* Architectural Grid & Atmospheric Electric Blue Core Glow */}
          <div className="absolute inset-0 bg-architectural-grid pointer-events-none" />
          <div
            aria-hidden="true"
            className="absolute w-[480px] h-[480px] rounded-full opacity-45 blur-[130px] pointer-events-none"
            style={{
              background:
                'radial-gradient(circle, rgba(13,132,255,0.38) 0%, rgba(56,189,248,0.14) 55%, transparent 75%)',
            }}
          />

          <div className="relative z-10 flex flex-col items-center text-center max-w-sm w-full">
            {/* Animated NEEV Monogram */}
            <div className="relative mb-6">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
                className="w-20 h-20 rounded-2xl border border-dashed border-sky-500/60 flex items-center justify-center"
              />
              <div className="absolute inset-2 rounded-xl bg-[#0B1220] border border-white/15 flex items-center justify-center shadow-[0_14px_38px_rgba(13,132,255,0.22)]">
                <svg viewBox="0 0 24 24" className="w-8 h-8" fill="none" aria-hidden="true">
                  <path
                    d="M5 19V5L13 15V5"
                    stroke="#FFFFFF"
                    strokeWidth="2"
                    strokeLinecap="square"
                  />
                  <path
                    d="M19 5V19"
                    stroke="#0D84FF"
                    strokeWidth="2.2"
                    strokeLinecap="square"
                  />
                  <circle cx="19" cy="5" r="1.6" fill="#38BDF8" />
                </svg>
              </div>
            </div>

            <div className="flex items-center gap-2 mb-1.5">
              <span className="font-display text-2xl font-bold tracking-tight text-white">
                {content?.event?.name || 'NEEV'}
              </span>
              <span className="px-2 py-0.5 rounded bg-sky-500/10 border border-sky-400/25 font-mono text-[10px] text-sky-300 uppercase tracking-wider">
                {content?.school?.shortBadge || 'CM SHRI // ROHINI-11'}
              </span>
            </div>

            <p className="text-xs text-slate-400 mb-7">
              {content?.school?.name || 'CM SHRI School'},{' '}
              {content?.school?.campus || 'Sector 11, Rohini, Delhi'}
            </p>

            {/* Precision Progress Bar */}
            <div className="w-full h-[3px] bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#0D84FF] via-[#38BDF8] to-cyan-400 transition-all duration-200 ease-out"
                style={{ width: `${clamped}%` }}
              />
            </div>

            <div className="w-full mt-3 flex items-center justify-between font-mono text-[11px]">
              <span className="text-slate-400 tracking-wider">{statusText}</span>
              <span className="text-[#38BDF8] font-semibold">
                {String(clamped).padStart(2, '0')}%
              </span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
