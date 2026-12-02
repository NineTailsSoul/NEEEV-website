import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Clock,
  FileText,
  FolderKanban,
  Image as ImageIcon,
  Layers,
  Loader2,
  Plus,
  Sparkles,
  Users,
} from 'lucide-react';
import { api } from '../../services/api';

export default function AdminOverviewPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api
      .getOverview()
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Failed to load dashboard overview');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="py-24 flex items-center justify-center">
        <Loader2 className="w-6 h-6 text-[#FF5500] animate-spin" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-6 rounded-2xl bg-red-950/30 border border-red-500/30 text-sm text-red-300">
        {error || 'Unable to load dashboard metrics.'}
      </div>
    );
  }

  const { stats, categoryBreakdown, recentActivity, recentProjects } = data;
  const maxCat = Math.max(...categoryBreakdown.map((c) => c.count), 1);

  const cards = [
    {
      label: 'Total Projects',
      value: stats.totalProjects,
      sub: `${stats.publishedProjects} published · ${stats.draftProjects} draft/hidden`,
      icon: FolderKanban,
      accent: 'text-[#FF5500]',
    },
    {
      label: 'Featured Projects',
      value: stats.featuredProjects,
      sub: 'Spotlighted on homepage',
      icon: Sparkles,
      accent: 'text-[#B8FF29]',
    },
    {
      label: 'Teams & Members',
      value: `${stats.totalTeams} / ${stats.totalMembers}`,
      sub: 'Participating teams / student builders',
      icon: Users,
      accent: 'text-[#FF5500]',
    },
    {
      label: 'Presentations & Media',
      value: stats.totalPresentations,
      sub: `PPT / PPTX / PDF · ${stats.totalImages} uploaded images`,
      icon: FileText,
      accent: 'text-[#B8FF29]',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Page Header + Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">Dashboard Overview</h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Live status of NEEV projects, teams, presentations, and public site content.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            to="/admin/projects?new=1"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FF5500] hover:bg-[#ff6a1a] text-black text-xs sm:text-sm font-semibold transition-colors"
          >
            <Plus className="w-4 h-4" />
            New Project
          </Link>
          <Link
            to="/admin/teams"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-[#111115] border border-zinc-200 dark:border-white/[0.12] text-xs sm:text-sm font-medium hover:border-[#FF5500]"
          >
            <Users className="w-4 h-4 text-[#FF5500]" />
            Manage Teams
          </Link>
          <Link
            to="/admin/media"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-[#111115] border border-zinc-200 dark:border-white/[0.12] text-xs sm:text-sm font-medium hover:border-[#FF5500]"
          >
            <ImageIcon className="w-4 h-4 text-[#B8FF29]" />
            Upload Files
          </Link>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="p-5 rounded-2xl bg-white dark:bg-[#111115] border border-zinc-200 dark:border-white/[0.08]"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  {card.label}
                </span>
                <Icon className={`w-4 h-4 ${card.accent}`} />
              </div>
              <p className="font-display text-3xl font-bold mt-2">{card.value}</p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">{card.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Breakdown & Recent Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Category Distribution */}
        <div className="lg:col-span-5 p-6 rounded-2xl bg-white dark:bg-[#111115] border border-zinc-200 dark:border-white/[0.08]">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-display text-base font-bold flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#FF5500]" />
              Projects by Track
            </h2>
            <span className="font-mono text-xs text-zinc-500">{stats.totalProjects} total</span>
          </div>

          <div className="space-y-4">
            {categoryBreakdown.map((item) => (
              <div key={item.category}>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-medium">{item.category}</span>
                  <span className="font-mono text-zinc-500">{item.count}</span>
                </div>
                <div className="h-2 rounded-full bg-zinc-100 dark:bg-white/[0.06] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#FF5500] to-[#B8FF29]"
                    style={{ width: `${Math.round((item.count / maxCat) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 pt-5 border-t border-zinc-200 dark:border-white/[0.08]">
            <div className="flex items-center justify-between text-xs mb-3">
              <span className="font-mono uppercase text-zinc-500">Published vs Draft</span>
              <span className="font-mono">
                {stats.publishedProjects} / {stats.totalProjects}
              </span>
            </div>
            <div className="h-2.5 rounded-full bg-zinc-100 dark:bg-white/[0.06] overflow-hidden flex">
              <div
                className="bg-emerald-500 dark:bg-[#B8FF29]"
                style={{
                  width: `${
                    stats.totalProjects ? (stats.publishedProjects / stats.totalProjects) * 100 : 0
                  }%`,
                }}
              />
            </div>
          </div>
        </div>

        {/* Recently Updated Projects + Activity */}
        <div className="lg:col-span-7 space-y-6">
          <div className="p-6 rounded-2xl bg-white dark:bg-[#111115] border border-zinc-200 dark:border-white/[0.08]">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-base font-bold">Recently Updated Projects</h2>
              <Link
                to="/admin/projects"
                className="inline-flex items-center gap-1 text-xs font-mono text-[#FF5500] hover:underline"
              >
                All Projects <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="divide-y divide-zinc-200 dark:divide-white/[0.06]">
              {recentProjects.map((p) => (
                <div key={p.id} className="py-3 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs text-[#FF5500]">{p.code}</span>
                      <span className="text-sm font-medium truncate">{p.title}</span>
                    </div>
                    <p className="text-xs text-zinc-500">{p.category}</p>
                  </div>
                  <span className="font-mono text-[11px] px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-white/[0.06] text-zinc-600 dark:text-zinc-300 shrink-0">
                    {p.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-[#111115] border border-zinc-200 dark:border-white/[0.08]">
            <h2 className="font-display text-base font-bold flex items-center gap-2 mb-4">
              <Clock className="w-4 h-4 text-[#B8FF29]" />
              Recent CMS Activity
            </h2>
            {recentActivity.length === 0 ? (
              <p className="text-xs text-zinc-500">No admin changes recorded yet.</p>
            ) : (
              <ul className="space-y-2.5 max-h-52 overflow-y-auto">
                {recentActivity.map((act) => (
                  <li key={act.id} className="flex items-center justify-between gap-3 text-xs">
                    <span className="truncate">
                      <span className="font-mono uppercase text-[#FF5500] mr-2">{act.action}</span>
                      <span className="text-zinc-500 mr-1.5">{act.entity_type}:</span>
                      <span className="font-medium">{act.entity_label}</span>
                    </span>
                    <span className="font-mono text-[11px] text-zinc-500 shrink-0">
                      {act.created_at}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
