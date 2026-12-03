import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight, Users } from 'lucide-react';

export default function ProjectCard({ project, index = 0 }) {
  const cardRef = useRef(null);
  const [coords, setCoords] = useState({ x: 0, y: 0, active: false });

  const handleMouseMove = (e) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    setCoords({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.05, 0.25), ease: [0.16, 1, 0.3, 1] }}
    >
      <Link
        ref={cardRef}
        to={`/project/${project.slug}`}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setCoords((c) => ({ ...c, active: false }))}
        className="group relative flex flex-col h-full rounded-2xl bg-[#080E1A]/95 border border-white/10 hover:border-sky-500/50 shadow-[0_8px_28px_rgba(0,0,0,0.4)] hover:shadow-[0_16px_42px_rgba(13,132,255,0.16)] overflow-hidden transition-all duration-300"
      >
        {/* Subtle Electric Blue cursor spotlight */}
        <div
          className="pointer-events-none absolute -inset-px transition-opacity duration-300"
          style={{
            opacity: coords.active ? 1 : 0,
            background: `radial-gradient(360px circle at ${coords.x}px ${coords.y}px, rgba(13, 132, 255, 0.14), transparent 65%)`,
          }}
        />

        {/* Prototype Image */}
        <div className="relative aspect-[16/10] bg-slate-950 overflow-hidden border-b border-white/10">
          <img
            src={project.coverImage}
            alt={project.title}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#080E1A]/85 via-transparent to-transparent" />

          {/* Top Left Code + Featured Pill */}
          <div className="absolute top-3 left-3 flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-md bg-[#060B14]/85 backdrop-blur-md border border-white/15 font-mono text-[11px] font-semibold text-white shadow-sm">
              {project.code}
            </span>
            {project.featured && (
              <span className="px-2 py-1 rounded-md bg-[#0D84FF] text-white font-mono text-[10px] font-semibold uppercase tracking-wider shadow-sm">
                Featured
              </span>
            )}
          </div>

          {/* Bottom Left Category Pill */}
          <div className="absolute bottom-3 left-3">
            <span className="px-2.5 py-1 rounded-md bg-[#060B14]/85 backdrop-blur-md border border-sky-400/25 text-[11px] font-semibold text-sky-300">
              {project.category}
            </span>
          </div>
        </div>

        {/* Body */}
        <div className="relative flex-1 p-5 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-start justify-between gap-3">
              <h3 className="font-display text-xl font-semibold text-white group-hover:text-[#38BDF8] transition-colors">
                {project.title}
              </h3>
              <span className="p-1.5 rounded-lg bg-sky-500/10 border border-sky-400/25 text-[#38BDF8] group-hover:text-white group-hover:bg-[#0D84FF] group-hover:border-[#0D84FF] transition-all shrink-0">
                <ArrowUpRight className="w-4 h-4" />
              </span>
            </div>

            <p className="mt-2 text-sm text-slate-400 leading-relaxed line-clamp-2">
              {project.tagline}
            </p>
          </div>

          {/* Footer Meta */}
          <div className="pt-3.5 border-t border-white/10 flex items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 text-slate-300 font-medium truncate">
              <Users className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" />
              <span className="truncate">{project.teamName}</span>
            </span>

            <span className="font-mono text-[11px] text-slate-400 shrink-0">
              {(project.sdgs || []).length} SDG{(project.sdgs || []).length === 1 ? '' : 's'}
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
