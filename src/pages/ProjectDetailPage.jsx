import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import { useLenis } from 'lenis/react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Compass,
  Cpu,
  Crown,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Github,
  Globe,
  Target,
  Users,
  X,
} from 'lucide-react';
import { useCms } from '../context/CmsContext';
import { scrollToTop } from '../utils/scroll';

function formatBytes(bytes) {
  if (!bytes) return '';
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function ProjectDetailPage() {
  const { slug } = useParams();
  const { projects } = useCms();
  const project = projects.find((p) => p.slug === slug);
  const [activeImage, setActiveImage] = useState(0);
  const [previewDoc, setPreviewDoc] = useState(null);
  const lenis = useLenis();
  const stageRef = useRef(null);
  const { scrollYProgress: stageProgress } = useScroll({
    target: stageRef,
    offset: ['start end', 'end start'],
  });
  const stageImageY = useTransform(stageProgress, [0, 1], ['-4%', '6%']);

  useEffect(() => {
    scrollToTop(lenis, true);
    setActiveImage(0);
    setPreviewDoc(null);
  }, [slug, lenis]);

  if (!project) {
    return (
      <main className="min-h-[80vh] pt-32 pb-20 px-4 flex items-center justify-center bg-[#03060C] bg-obsidian-atmosphere">
        <div className="max-w-md w-full p-8 rounded-2xl bg-[#080E1A]/95 border border-white/10 text-center shadow-2xl">
          <p className="font-mono text-xs text-[#38BDF8] font-semibold uppercase tracking-wider">
            404 // NOT FOUND
          </p>
          <h1 className="font-display text-2xl font-bold text-white mt-2">
            Project Dossier Unavailable
          </h1>
          <p className="text-sm text-slate-400 mt-2">
            The requested project entry is unpublished or could not be found.
          </p>
          <Link
            to="/#projects"
            className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0D84FF] text-white text-sm font-semibold hover:bg-[#1E90FF] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to All Projects
          </Link>
        </div>
      </main>
    );
  }

  const currentIdx = projects.findIndex((p) => p.slug === project.slug);
  const prevProject = projects[(currentIdx - 1 + projects.length) % projects.length];
  const nextProject = projects[(currentIdx + 1) % projects.length];

  const gallery =
    project.galleryImages && project.galleryImages.length > 0
      ? project.galleryImages
      : [project.coverImage];

  const hasLinks =
    project.links && (project.links.demo || project.links.github || project.links.presentation);

  const presentations = project.presentations || [];

  const extraImpactCards = [
    project.objectives && { label: 'OBJECTIVES', value: project.objectives, icon: Target },
    project.outcomes && { label: 'OUTCOMES', value: project.outcomes, icon: CheckCircle2 },
    project.achievements && { label: 'ACHIEVEMENTS', value: project.achievements, icon: Award },
    project.futureScope && { label: 'FUTURE SCOPE', value: project.futureScope, icon: Compass },
  ].filter(Boolean);

  return (
    <motion.main
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="pt-24 pb-24 bg-[#03060C] bg-obsidian-atmosphere"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Breadcrumb & Quick Pager */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-8 border-b border-white/10">
          <Link
            to="/#projects"
            className="inline-flex items-center gap-2 text-sm text-slate-300 hover:text-[#38BDF8] font-medium transition-colors"
          >
            <ArrowLeft className="w-4 h-4 text-[#38BDF8]" />
            Back to Exhibition Index
          </Link>

          {projects.length > 1 && (
            <div className="flex items-center gap-2">
              <Link
                to={`/project/${prevProject.slug}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#080E1A] border border-white/15 hover:border-sky-400/50 text-xs font-mono text-slate-200 transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                {prevProject.code}
              </Link>
              <Link
                to={`/project/${nextProject.slug}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#080E1A] border border-white/15 hover:border-sky-400/50 text-xs font-mono text-slate-200 transition-colors"
              >
                {nextProject.code}
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}
        </div>

        {/* Project Hero Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start mb-12">
          <div className="lg:col-span-8">
            <div className="flex flex-wrap items-center gap-2.5 mb-4">
              <span className="px-2.5 py-1 rounded-md bg-[#0D84FF] text-white font-mono text-xs font-semibold">
                {project.code}
              </span>
              <span className="px-3 py-1 rounded-md bg-sky-500/10 border border-sky-400/25 font-mono text-xs font-semibold text-sky-300">
                {project.category}
              </span>
              {project.booth && (
                <span className="px-3 py-1 rounded-md bg-white/[0.05] border border-white/10 font-mono text-xs text-slate-300">
                  {project.booth}
                </span>
              )}
              {(project.tags || []).map((tag) => (
                <span
                  key={tag}
                  className="px-2.5 py-1 rounded-md bg-white/[0.04] border border-white/10 text-[11px] text-slate-300"
                >
                  #{tag}
                </span>
              ))}
            </div>

            <h1 className="font-display text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white leading-[1.03]">
              {project.title}
            </h1>

            <p className="mt-4 text-lg sm:text-xl text-slate-300 leading-relaxed max-w-3xl">
              {project.tagline}
            </p>
          </div>

          <div className="lg:col-span-4 p-5 rounded-2xl bg-sky-500/[0.07] border border-sky-400/25">
            <p className="font-mono text-[11px] uppercase tracking-wider text-[#38BDF8] font-semibold">
              PARTICIPATING TEAM
            </p>
            <p className="font-display text-xl font-bold text-white mt-1">{project.teamName}</p>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {(project.sdgs || []).map((sdg) => (
                <span
                  key={sdg}
                  className="px-2.5 py-1 rounded-md bg-[#080E1A]/90 border border-sky-400/25 text-[11px] font-mono text-sky-300"
                >
                  {sdg}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Visual Showcase Stage + Thumbnail Switcher */}
        <div ref={stageRef} className="mb-14">
          <div className="relative aspect-[16/9] max-h-[560px] w-full rounded-2xl overflow-hidden bg-slate-950 border border-white/15 shadow-2xl">
            <motion.img
              src={gallery[activeImage] || project.coverImage}
              alt={`${project.title} prototype view ${activeImage + 1}`}
              style={{ y: stageImageY, scale: 1.08 }}
              className="w-full h-full object-cover will-change-transform"
            />
          </div>

          {gallery.length > 1 && (
            <div className="mt-3 flex items-center gap-3 overflow-x-auto pb-1">
              {gallery.map((img, i) => (
                <button
                  key={`${img}-${i}`}
                  type="button"
                  onClick={() => setActiveImage(i)}
                  className={`relative w-28 aspect-[16/10] rounded-lg overflow-hidden border transition-all shrink-0 ${
                    activeImage === i
                      ? 'border-[#0D84FF] ring-2 ring-sky-500/40'
                      : 'border-white/15 opacity-65 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Main Content + Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
          {/* Left Narrative Column */}
          <div className="lg:col-span-8 space-y-10">
            {/* Problem vs Solution Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="p-6 rounded-2xl bg-[#080E1A]/95 border border-white/10">
                <p className="font-mono text-xs uppercase tracking-wider text-slate-300 font-semibold mb-2">
                  01 // PROBLEM STATEMENT
                </p>
                <p className="text-sm sm:text-base text-slate-400 leading-relaxed">
                  {project.problemStatement}
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-sky-500/[0.07] border border-sky-400/25">
                <p className="font-mono text-xs uppercase tracking-wider text-[#38BDF8] font-semibold mb-2">
                  02 // PROPOSED SOLUTION
                </p>
                <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                  {project.proposedSolution}
                </p>
              </div>
            </div>

            {/* Project Description */}
            <div className="p-6 sm:p-8 rounded-2xl bg-[#080E1A]/95 border border-white/10 shadow-sm">
              <p className="font-mono text-xs uppercase tracking-wider text-slate-400 mb-3">
                03 // PROJECT OVERVIEW & ARCHITECTURE
              </p>
              <p className="text-base text-slate-300 leading-relaxed whitespace-pre-line">
                {project.description}
              </p>
            </div>

            {/* Key Features */}
            {(project.keyFeatures || []).length > 0 && (
              <div>
                <p className="font-mono text-xs uppercase tracking-wider text-slate-400 mb-4">
                  04 // KEY FEATURES
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {project.keyFeatures.map((feature, idx) => (
                    <div
                      key={`${feature}-${idx}`}
                      className="p-5 rounded-2xl bg-[#080E1A]/95 border border-white/10 shadow-sm flex items-start gap-3.5"
                    >
                      <CheckCircle2 className="w-5 h-5 text-[#38BDF8] shrink-0 mt-0.5" />
                      <div>
                        <span className="font-mono text-[11px] text-[#38BDF8] font-semibold">
                          FEATURE {String(idx + 1).padStart(2, '0')}
                        </span>
                        <p className="text-sm text-slate-300 leading-relaxed mt-1">{feature}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Objectives, Outcomes, Achievements & Future Scope */}
            {extraImpactCards.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {extraImpactCards.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.label}
                      className="p-6 rounded-2xl bg-[#080E1A]/95 border border-white/10 shadow-sm"
                    >
                      <p className="font-mono text-xs uppercase tracking-wider text-[#38BDF8] font-semibold mb-2 inline-flex items-center gap-2">
                        <Icon className="w-3.5 h-3.5" />
                        {item.label}
                      </p>
                      <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">
                        {item.value}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Uploaded Presentations (PPT / PPTX / PDF) */}
            {presentations.length > 0 && (
              <div className="p-6 sm:p-8 rounded-2xl bg-sky-500/[0.07] border border-sky-400/25">
                <div className="flex items-center justify-between gap-4 mb-4">
                  <p className="font-mono text-xs uppercase tracking-wider text-[#38BDF8] font-semibold">
                    PROJECT PRESENTATIONS & DOCUMENTS
                  </p>
                  <span className="font-mono text-[11px] text-slate-400">
                    {presentations.length} FILE{presentations.length > 1 ? 'S' : ''}
                  </span>
                </div>
                <div className="space-y-3">
                  {presentations.map((doc) => (
                    <div
                      key={doc.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-[#080E1A]/95 border border-white/10 shadow-sm"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="px-2.5 py-1.5 rounded-lg bg-sky-500/10 border border-sky-400/25 font-mono text-xs font-semibold text-sky-300 uppercase shrink-0">
                          {doc.extension.replace('.', '')}
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-white truncate">
                            {doc.originalName}
                          </p>
                          <p className="text-xs font-mono text-slate-400">
                            {formatBytes(doc.sizeBytes)}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {doc.previewUrl && (
                          <button
                            type="button"
                            onClick={() => setPreviewDoc(doc)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-xs font-medium text-slate-100 transition-colors"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            Preview
                          </button>
                        )}
                        <a
                          href={doc.downloadUrl}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0D84FF] hover:bg-[#1E90FF] text-white text-xs font-semibold transition-colors"
                        >
                          <Download className="w-3.5 h-3.5" />
                          Download
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Technical & Team Sidebar */}
          <aside className="lg:col-span-4 space-y-6">
            {/* Team Members */}
            <div className="p-6 rounded-2xl bg-[#080E1A]/95 border border-white/10 shadow-sm">
              <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-slate-400 mb-4">
                <Users className="w-4 h-4 text-[#38BDF8]" />
                TEAM MEMBERS
              </div>
              <ul className="space-y-4">
                {(project.members || []).map((member) => {
                  const initials = member.name
                    .split(' ')
                    .map((n) => n[0])
                    .join('')
                    .slice(0, 2);
                  return (
                    <li key={member.id || member.name} className="flex items-start gap-3">
                      {member.avatarUrl ? (
                        <img
                          src={member.avatarUrl}
                          alt={member.name}
                          className="w-10 h-10 rounded-lg object-cover border border-white/15 shrink-0"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-lg bg-sky-500/10 border border-sky-400/25 flex items-center justify-center font-mono text-xs font-semibold text-sky-300 shrink-0">
                          {initials}
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-white truncate inline-flex items-center gap-1.5">
                          {member.name}
                          {member.isLeader && (
                            <Crown className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" title="Team Leader" />
                          )}
                        </p>
                        <p className="text-xs text-slate-400 truncate">
                          {[member.designation, member.role].filter(Boolean).join(' · ')}
                        </p>
                        {member.bio && (
                          <p className="text-xs text-slate-400 mt-1 line-clamp-2">{member.bio}</p>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Tech Stack & Materials */}
            <div className="p-6 rounded-2xl bg-[#080E1A]/95 border border-white/10 shadow-sm">
              <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-slate-400 mb-4">
                <Cpu className="w-4 h-4 text-[#38BDF8]" />
                STACK & HARDWARE
              </div>
              <div className="flex flex-wrap gap-2">
                {(project.techStack || []).map((tech) => (
                  <span
                    key={tech}
                    className="px-3 py-1.5 rounded-lg bg-sky-500/10 border border-sky-400/25 font-mono text-xs text-sky-300"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            {/* External Resources */}
            <div className="p-6 rounded-2xl bg-[#080E1A]/95 border border-white/10 shadow-sm">
              <p className="font-mono text-xs uppercase tracking-wider text-slate-400 mb-4">
                EXTERNAL LINKS
              </p>
              {hasLinks ? (
                <div className="space-y-2.5">
                  {project.links.demo && (
                    <a
                      href={project.links.demo}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-[#0D84FF] text-white font-semibold text-sm hover:bg-[#1E90FF] transition-colors"
                    >
                      <span className="inline-flex items-center gap-2">
                        <Globe className="w-4 h-4" /> Live Demo
                      </span>
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                  {project.links.github && (
                    <a
                      href={project.links.github}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 hover:border-sky-400/50 text-sm text-slate-200 transition-colors"
                    >
                      <span className="inline-flex items-center gap-2">
                        <Github className="w-4 h-4" /> Source Repository
                      </span>
                      <ExternalLink className="w-4 h-4 text-slate-400" />
                    </a>
                  )}
                  {project.links.presentation && (
                    <a
                      href={project.links.presentation}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 hover:border-sky-400/50 text-sm text-slate-200 transition-colors"
                    >
                      <span className="inline-flex items-center gap-2">
                        <FileText className="w-4 h-4" /> Pitch Deck / Notes
                      </span>
                      <ExternalLink className="w-4 h-4 text-slate-400" />
                    </a>
                  )}
                </div>
              ) : (
                <p className="text-xs text-slate-400 leading-relaxed">
                  External links can be added anytime via the Admin Panel.
                </p>
              )}
            </div>
          </aside>
        </div>
      </div>

      {/* Inline PDF Presentation Preview Modal */}
      <AnimatePresence>
        {previewDoc && (
          <motion.div
            data-lenis-prevent
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPreviewDoc(null)}
            className="fixed inset-0 z-[80] bg-black/80 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-5xl h-[82vh] rounded-2xl bg-[#080E1A] border border-white/15 shadow-2xl overflow-hidden flex flex-col"
            >
              <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between gap-4">
                <p className="font-mono text-xs text-slate-200 font-medium truncate">
                  {previewDoc.originalName}
                </p>
                <div className="flex items-center gap-2">
                  <a
                    href={previewDoc.downloadUrl}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0D84FF] hover:bg-[#1E90FF] text-white text-xs font-semibold transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download
                  </a>
                  <button
                    type="button"
                    onClick={() => setPreviewDoc(null)}
                    className="p-1.5 rounded-lg bg-white/10 text-slate-200 hover:text-white hover:bg-white/20"
                    aria-label="Close preview"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <iframe
                src={previewDoc.previewUrl}
                title={previewDoc.originalName}
                className="w-full flex-1 bg-slate-900"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.main>
  );
}
