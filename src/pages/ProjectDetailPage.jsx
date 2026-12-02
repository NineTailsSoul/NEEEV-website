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
  Play,
  Target,
  Users,
  X,
} from 'lucide-react';
import { useCms } from '../context/CmsContext';
import ProjectCard from '../components/ProjectCard';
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
      <main className="min-h-[80vh] pt-32 pb-20 px-4 flex items-center justify-center">
        <div className="max-w-md w-full p-8 rounded-2xl bg-[#111115] border border-white/[0.1] text-center">
          <p className="font-mono text-xs text-[#FF5500] uppercase tracking-wider">404 // NOT FOUND</p>
          <h1 className="font-display text-2xl font-bold text-white mt-2">
            Project Dossier Unavailable
          </h1>
          <p className="text-sm text-zinc-400 mt-2">
            The requested project entry is unpublished or could not be found.
          </p>
          <Link
            to="/#projects"
            className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF5500] text-black text-sm font-semibold hover:bg-[#ff6a1a] transition-colors"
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
  const relatedProjects = projects
    .filter((p) => p.category === project.category && p.slug !== project.slug)
    .slice(0, 3);

  const gallery =
    project.galleryImages && project.galleryImages.length > 0
      ? project.galleryImages
      : [project.coverImage];

  const hasLinks =
    project.links && (project.links.demo || project.links.github || project.links.presentation);

  const presentations = project.presentations || [];

  const isYouTube =
    project.videoUrl &&
    (project.videoUrl.includes('youtube.com') || project.videoUrl.includes('youtu.be'));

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
      className="pt-24 pb-24"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Breadcrumb & Quick Pager */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-8 border-b border-white/[0.08]">
          <Link
            to="/#projects"
            className="inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4 text-[#FF5500]" />
            Back to Exhibition Index
          </Link>

          {projects.length > 1 && (
            <div className="flex items-center gap-2">
              <Link
                to={`/project/${prevProject.slug}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#111115] border border-white/[0.08] hover:border-white/[0.2] text-xs font-mono text-zinc-300 transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                {prevProject.code}
              </Link>
              <Link
                to={`/project/${nextProject.slug}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#111115] border border-white/[0.08] hover:border-white/[0.2] text-xs font-mono text-zinc-300 transition-colors"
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
              <span className="px-2.5 py-1 rounded-md bg-[#FF5500] text-black font-mono text-xs font-semibold">
                {project.code}
              </span>
              <span className="px-3 py-1 rounded-md bg-[#111115] border border-white/[0.1] font-mono text-xs text-[#B8FF29]">
                {project.category}
              </span>
              {project.booth && (
                <span className="px-3 py-1 rounded-md bg-[#111115] border border-white/[0.08] font-mono text-xs text-zinc-400">
                  {project.booth}
                </span>
              )}
              {(project.tags || []).map((tag) => (
                <span
                  key={tag}
                  className="px-2.5 py-1 rounded-md bg-white/[0.04] border border-white/[0.08] text-[11px] text-zinc-300"
                >
                  #{tag}
                </span>
              ))}
            </div>

            <h1 className="font-display text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white leading-[1.03]">
              {project.title}
            </h1>

            <p className="mt-4 text-lg sm:text-xl text-zinc-300 leading-relaxed max-w-3xl">
              {project.tagline}
            </p>
          </div>

          <div className="lg:col-span-4 p-5 rounded-2xl bg-[#111115] border border-white/[0.1]">
            <p className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
              PARTICIPATING TEAM
            </p>
            <p className="font-display text-xl font-bold text-white mt-1">{project.teamName}</p>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {(project.sdgs || []).map((sdg) => (
                <span
                  key={sdg}
                  className="px-2.5 py-1 rounded-md bg-white/[0.04] border border-white/[0.08] text-[11px] font-mono text-[#B8FF29]"
                >
                  {sdg}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Visual Showcase Stage + Thumbnail Switcher */}
        <div ref={stageRef} className="mb-14">
          <div className="relative aspect-[16/9] max-h-[560px] w-full rounded-2xl overflow-hidden bg-[#111115] border border-white/[0.1]">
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
                      ? 'border-[#FF5500] ring-1 ring-[#FF5500]'
                      : 'border-white/[0.1] opacity-60 hover:opacity-100'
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
              <div className="p-6 rounded-2xl bg-[#111115] border border-[#FF5500]/30">
                <p className="font-mono text-xs uppercase tracking-wider text-[#FF5500] mb-2">
                  01 // PROBLEM STATEMENT
                </p>
                <p className="text-sm sm:text-base text-zinc-300 leading-relaxed">
                  {project.problemStatement}
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-[#111115] border border-[#B8FF29]/30">
                <p className="font-mono text-xs uppercase tracking-wider text-[#B8FF29] mb-2">
                  02 // PROPOSED SOLUTION
                </p>
                <p className="text-sm sm:text-base text-zinc-300 leading-relaxed">
                  {project.proposedSolution}
                </p>
              </div>
            </div>

            {/* Project Description */}
            <div className="p-6 sm:p-8 rounded-2xl bg-[#111115] border border-white/[0.08]">
              <p className="font-mono text-xs uppercase tracking-wider text-zinc-500 mb-3">
                03 // PROJECT OVERVIEW & ARCHITECTURE
              </p>
              <p className="text-base text-zinc-300 leading-relaxed whitespace-pre-line">
                {project.description}
              </p>
            </div>

            {/* Key Features */}
            {(project.keyFeatures || []).length > 0 && (
              <div>
                <p className="font-mono text-xs uppercase tracking-wider text-zinc-500 mb-4">
                  04 // KEY FEATURES
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {project.keyFeatures.map((feature, idx) => (
                    <div
                      key={`${feature}-${idx}`}
                      className="p-5 rounded-2xl bg-[#111115] border border-white/[0.08] flex items-start gap-3.5"
                    >
                      <CheckCircle2 className="w-5 h-5 text-[#B8FF29] shrink-0 mt-0.5" />
                      <div>
                        <span className="font-mono text-[11px] text-zinc-500">
                          FEATURE {String(idx + 1).padStart(2, '0')}
                        </span>
                        <p className="text-sm text-zinc-200 leading-relaxed mt-1">{feature}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Objectives, Outcomes, Achievements & Future Scope (CMS fields) */}
            {extraImpactCards.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {extraImpactCards.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.label}
                      className="p-6 rounded-2xl bg-[#111115] border border-white/[0.08]"
                    >
                      <p className="font-mono text-xs uppercase tracking-wider text-[#FF5500] mb-2 inline-flex items-center gap-2">
                        <Icon className="w-3.5 h-3.5" />
                        {item.label}
                      </p>
                      <p className="text-sm text-zinc-300 leading-relaxed whitespace-pre-line">
                        {item.value}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Uploaded Presentations (PPT / PPTX / PDF) */}
            {presentations.length > 0 && (
              <div className="p-6 sm:p-8 rounded-2xl bg-[#111115] border border-white/[0.08]">
                <div className="flex items-center justify-between gap-4 mb-4">
                  <p className="font-mono text-xs uppercase tracking-wider text-[#B8FF29]">
                    PROJECT PRESENTATIONS & DOCUMENTS
                  </p>
                  <span className="font-mono text-[11px] text-zinc-500">
                    {presentations.length} FILE{presentations.length > 1 ? 'S' : ''}
                  </span>
                </div>
                <div className="space-y-3">
                  {presentations.map((doc) => (
                    <div
                      key={doc.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-[#09090B] border border-white/[0.08]"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="px-2.5 py-1.5 rounded-lg bg-[#FF5500]/15 border border-[#FF5500]/30 font-mono text-xs font-semibold text-[#FF5500] uppercase shrink-0">
                          {doc.extension.replace('.', '')}
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-white truncate">
                            {doc.originalName}
                          </p>
                          <p className="text-xs font-mono text-zinc-500">
                            {formatBytes(doc.sizeBytes)}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {doc.previewUrl && (
                          <button
                            type="button"
                            onClick={() => setPreviewDoc(doc)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.1] text-xs font-medium text-white transition-colors"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            Preview
                          </button>
                        )}
                        <a
                          href={doc.downloadUrl}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FF5500] hover:bg-[#ff6a1a] text-black text-xs font-semibold transition-colors"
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

            {/* Prototype Video / Demo Module */}
            <div className="p-6 sm:p-8 rounded-2xl bg-[#111115] border border-white/[0.08]">
              <div className="flex items-center justify-between gap-4 mb-4">
                <p className="font-mono text-xs uppercase tracking-wider text-zinc-400">
                  PROTOTYPE DEMONSTRATION
                </p>
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#FF5500]">
                  <Play className="w-3 h-3" />
                  LIVE / MEDIA SLOT
                </span>
              </div>

              {project.videoUrl ? (
                isYouTube ? (
                  <div className="aspect-video rounded-xl overflow-hidden bg-black border border-white/[0.08]">
                    <iframe
                      src={project.videoUrl}
                      title={`${project.title} demo video`}
                      className="w-full h-full"
                      allowFullScreen
                    />
                  </div>
                ) : (
                  <video
                    src={project.videoUrl}
                    controls
                    className="w-full aspect-video rounded-xl bg-black border border-white/[0.08]"
                  />
                )
              ) : (
                <div className="rounded-xl bg-[#09090B] border border-dashed border-white/[0.14] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="font-display text-base font-semibold text-white">
                      Physical Prototype & Booth Demo
                    </h3>
                    <p className="text-sm text-zinc-400 mt-1">
                      Live working prototype showcased at the exhibition booth.
                    </p>
                  </div>
                  <span className="px-3 py-1.5 rounded-lg bg-white/[0.04] border border-white/[0.08] font-mono text-xs text-zinc-300 shrink-0">
                    {project.booth || 'Exhibition Booth'}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Right Technical & Team Sidebar */}
          <aside className="lg:col-span-4 space-y-6">
            {/* Team Members */}
            <div className="p-6 rounded-2xl bg-[#111115] border border-white/[0.08]">
              <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-zinc-400 mb-4">
                <Users className="w-4 h-4 text-[#FF5500]" />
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
                          className="w-10 h-10 rounded-lg object-cover border border-white/[0.12] shrink-0"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-lg bg-[#09090B] border border-white/[0.1] flex items-center justify-center font-mono text-xs font-semibold text-[#B8FF29] shrink-0">
                          {initials}
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-white truncate inline-flex items-center gap-1.5">
                          {member.name}
                          {member.isLeader && (
                            <Crown className="w-3.5 h-3.5 text-[#FF5500] shrink-0" title="Team Leader" />
                          )}
                        </p>
                        <p className="text-xs text-zinc-400 truncate">
                          {[member.designation, member.role].filter(Boolean).join(' · ')}
                        </p>
                        {member.bio && (
                          <p className="text-xs text-zinc-500 mt-1 line-clamp-2">{member.bio}</p>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Tech Stack & Materials */}
            <div className="p-6 rounded-2xl bg-[#111115] border border-white/[0.08]">
              <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-zinc-400 mb-4">
                <Cpu className="w-4 h-4 text-[#B8FF29]" />
                STACK & HARDWARE
              </div>
              <div className="flex flex-wrap gap-2">
                {(project.techStack || []).map((tech) => (
                  <span
                    key={tech}
                    className="px-3 py-1.5 rounded-lg bg-[#09090B] border border-white/[0.1] font-mono text-xs text-zinc-200"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            {/* External Resources */}
            <div className="p-6 rounded-2xl bg-[#111115] border border-white/[0.08]">
              <p className="font-mono text-xs uppercase tracking-wider text-zinc-400 mb-4">
                EXTERNAL LINKS
              </p>
              {hasLinks ? (
                <div className="space-y-2.5">
                  {project.links.demo && (
                    <a
                      href={project.links.demo}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-[#FF5500] text-black font-semibold text-sm hover:bg-[#ff6a1a] transition-colors"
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
                      className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-[#09090B] border border-white/[0.12] hover:border-white/[0.25] text-sm text-white transition-colors"
                    >
                      <span className="inline-flex items-center gap-2">
                        <Github className="w-4 h-4" /> Source Repository
                      </span>
                      <ExternalLink className="w-4 h-4 text-zinc-400" />
                    </a>
                  )}
                  {project.links.presentation && (
                    <a
                      href={project.links.presentation}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-[#09090B] border border-white/[0.12] hover:border-white/[0.25] text-sm text-white transition-colors"
                    >
                      <span className="inline-flex items-center gap-2">
                        <FileText className="w-4 h-4" /> Pitch Deck / Notes
                      </span>
                      <ExternalLink className="w-4 h-4 text-zinc-400" />
                    </a>
                  )}
                </div>
              ) : (
                <p className="text-xs text-zinc-500 leading-relaxed">
                  External links can be added anytime via the Admin Panel.
                </p>
              )}
            </div>
          </aside>
        </div>

        {/* Related Projects in Track */}
        {relatedProjects.length > 0 && (
          <section className="mt-20 pt-14 border-t border-white/[0.08]">
            <div className="flex items-center justify-between mb-8">
              <div>
                <p className="font-mono text-xs uppercase tracking-wider text-[#FF5500]">
                  MORE IN {project.category.toUpperCase()}
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-white mt-1">
                  Related Projects
                </h2>
              </div>
              <Link
                to="/#projects"
                className="text-sm font-mono text-zinc-400 hover:text-white transition-colors"
              >
                View All →
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {relatedProjects.map((rel, idx) => (
                <ProjectCard key={rel.id} project={rel} index={idx} />
              ))}
            </div>
          </section>
        )}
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
            className="fixed inset-0 z-[80] bg-black/85 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-5xl h-[82vh] rounded-2xl bg-[#111115] border border-white/[0.14] overflow-hidden flex flex-col"
            >
              <div className="px-5 py-3.5 border-b border-white/[0.08] flex items-center justify-between gap-4">
                <p className="font-mono text-xs text-white truncate">{previewDoc.originalName}</p>
                <div className="flex items-center gap-2">
                  <a
                    href={previewDoc.downloadUrl}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FF5500] text-black text-xs font-semibold"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download
                  </a>
                  <button
                    type="button"
                    onClick={() => setPreviewDoc(null)}
                    className="p-1.5 rounded-lg bg-white/[0.06] text-zinc-300 hover:text-white"
                    aria-label="Close preview"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <iframe
                src={previewDoc.previewUrl}
                title={previewDoc.originalName}
                className="w-full flex-1 bg-zinc-900"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.main>
  );
}
