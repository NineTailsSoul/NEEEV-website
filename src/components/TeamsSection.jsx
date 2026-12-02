import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight, Crown } from 'lucide-react';
import { useCms } from '../context/CmsContext';

export default function TeamsSection() {
  const { content: siteConfig, teams, members, projects } = useCms();

  // Build unified team cards from CMS teams + linked projects/members (falls back to projects when teams is empty)
  const teamCards =
    teams.length > 0
      ? teams.map((team) => {
          const teamMembers = members.filter((m) => m.teamId === team.id);
          const teamProjects = projects.filter((p) => p.teamId === team.id);
          const primaryProject = teamProjects[0] || null;
          return {
            key: `team-${team.id}`,
            code: primaryProject?.code || `TEAM-${String(team.id).padStart(2, '0')}`,
            booth: team.booth || primaryProject?.booth || '',
            teamName: team.name,
            description: team.description,
            category: primaryProject?.category || 'Student Cohort',
            projectTitle: primaryProject?.title || '',
            projectSlug: primaryProject?.slug || '',
            members: teamMembers.length > 0 ? teamMembers : primaryProject?.members || [],
          };
        })
      : projects.map((project) => ({
          key: `proj-${project.id}`,
          code: project.code,
          booth: project.booth,
          teamName: project.teamName,
          description: '',
          category: project.category,
          projectTitle: project.title,
          projectSlug: project.slug,
          members: project.members || [],
        }));

  return (
    <section id="teams" className="py-20 sm:py-28 border-b border-white/[0.08] bg-dot-matrix relative">
      <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center mb-12">
          <div className="lg:col-span-8">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#B8FF29] mb-3">
              {siteConfig.sections.teams.eyebrow}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white">
              {siteConfig.sections.teams.heading}
            </h2>
            <p className="mt-4 max-w-xl text-sm sm:text-base text-zinc-400">
              {siteConfig.sections.teams.subheading}
            </p>
          </div>
          <div className="lg:col-span-4 relative flex items-center justify-center">
            <div
              aria-hidden="true"
              className="absolute inset-4 rounded-full opacity-20 blur-[70px] pointer-events-none"
              style={{
                background: 'radial-gradient(circle, rgba(255,85,0,0.32), transparent 72%)',
              }}
            />
            <div id="teams-cube-anchor" className="w-full h-[150px] sm:h-[175px]" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {teamCards.map((card, idx) => {
            const inner = (
              <div className="group flex flex-col justify-between h-full p-5 sm:p-6 rounded-2xl bg-[#09090B]/95 border border-white/[0.1] hover:border-[#FF5500]/60 transition-all duration-300">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="font-mono text-xs text-[#FF5500]">{card.code}</span>
                    <span className="font-mono text-[11px] text-zinc-500">{card.booth}</span>
                  </div>

                  <h3 className="font-display text-lg font-bold text-white group-hover:text-[#FF5500] transition-colors">
                    {card.teamName}
                  </h3>
                  {card.projectTitle && (
                    <p className="text-xs font-mono text-zinc-400 mt-1">
                      Project: <span className="text-zinc-200">{card.projectTitle}</span>
                    </p>
                  )}

                  {/* Member Chips */}
                  <ul className="mt-4 space-y-2.5 border-t border-white/[0.06] pt-4">
                    {card.members.map((member) => (
                      <li key={member.id || member.name} className="flex items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2 min-w-0">
                          {member.avatarUrl && (
                            <img
                              src={member.avatarUrl}
                              alt={member.name}
                              className="w-6 h-6 rounded-full object-cover border border-white/15 shrink-0"
                            />
                          )}
                          <span className="text-zinc-200 font-medium truncate inline-flex items-center gap-1">
                            {member.name}
                            {member.isLeader && (
                              <Crown className="w-3 h-3 text-[#FF5500] shrink-0" title="Team Leader" />
                            )}
                          </span>
                        </div>
                        <span className="text-zinc-500 truncate text-right">
                          {member.role || member.designation}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-5 pt-3 border-t border-white/[0.06] flex items-center justify-between text-xs">
                  <span className="text-zinc-400">{card.category}</span>
                  {card.projectSlug && (
                    <span className="inline-flex items-center gap-1 font-mono text-zinc-300 group-hover:text-[#B8FF29] transition-colors">
                      Open Project <ArrowUpRight className="w-3.5 h-3.5" />
                    </span>
                  )}
                </div>
              </div>
            );

            return (
              <motion.div
                key={card.key}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{
                  duration: 0.45,
                  delay: Math.min(idx * 0.04, 0.2),
                  ease: [0.16, 1, 0.3, 1],
                }}
              >
                {card.projectSlug ? <Link to={`/project/${card.projectSlug}`}>{inner}</Link> : inner}
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
