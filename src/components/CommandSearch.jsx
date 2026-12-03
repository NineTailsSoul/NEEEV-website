import { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Search, X } from 'lucide-react';
import { useCms } from '../context/CmsContext';

export default function CommandSearch({ isOpen, onClose }) {
  const { projects } = useCms();
  const [query, setQuery] = useState('');
  const inputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      const timer = setTimeout(() => inputRef.current?.focus(), 40);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
      } else if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return projects;
    return projects.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.teamName.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.code.toLowerCase().includes(q) ||
        p.tagline.toLowerCase().includes(q) ||
        p.members.some((m) => m.name.toLowerCase().includes(q)) ||
        p.techStack.some((t) => t.toLowerCase().includes(q)) ||
        (p.tags || []).some((t) => t.toLowerCase().includes(q))
    );
  }, [query, projects]);

  const selectProject = (slug) => {
    onClose();
    navigate(`/project/${slug}`);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-[70] flex items-start justify-center pt-20 px-4 bg-black/75 backdrop-blur-md"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Quick project search"
        >
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-2xl bg-[#080E1A] border border-white/15 shadow-2xl overflow-hidden"
          >
            {/* Input Bar */}
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-white/10">
              <Search className="w-4 h-4 text-[#38BDF8] shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search project title, team, student name, category, or tech..."
                className="w-full bg-transparent text-sm sm:text-base text-white placeholder-slate-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-white/10"
                aria-label="Close search"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Results List */}
            <div data-lenis-prevent className="max-h-[60vh] overflow-y-auto divide-y divide-white/10">
              {results.length === 0 ? (
                <div className="py-12 text-center text-sm text-slate-400">
                  No projects match &ldquo;{query}&rdquo;.
                </div>
              ) : (
                results.map((project) => (
                  <button
                    key={project.id}
                    type="button"
                    onClick={() => selectProject(project.slug)}
                    className="w-full px-4 py-3.5 flex items-center justify-between gap-4 text-left hover:bg-sky-500/10 transition-colors group"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <img
                        src={project.coverImage}
                        alt={project.title}
                        className="w-12 h-9 rounded object-cover border border-white/15 shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[11px] text-[#38BDF8] font-semibold">
                            {project.code}
                          </span>
                          <span className="font-display font-medium text-white truncate">
                            {project.title}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 truncate">
                          {project.teamName} · {project.category}
                        </p>
                      </div>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-[#38BDF8] shrink-0 transition-colors" />
                  </button>
                ))
              )}
            </div>

            <div className="px-4 py-2.5 bg-[#050A14] border-t border-white/10 flex items-center justify-between text-[11px] font-mono text-slate-400">
              <span>
                {results.length} {results.length === 1 ? 'project' : 'projects'} indexed
              </span>
              <span>ESC to close</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
