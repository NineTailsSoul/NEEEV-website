import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ArrowDown,
  ArrowUp,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  Loader2,
  Plus,
  Search,
  Star,
  Trash2,
} from 'lucide-react';
import { api } from '../../services/api';
import { useCms } from '../../context/CmsContext';
import { useToast } from '../ToastContext';
import { ConfirmDialog, StatusBadge } from '../components/AdminUI';
import ProjectFormModal from '../components/ProjectFormModal';

export default function AdminProjectsPage() {
  const { categories: cmsCategories, refreshPublicData } = useCms();
  const { addToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [projects, setProjects] = useState([]);
  const [teams, setTeams] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('order');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const trackCategories = useMemo(
    () => cmsCategories.filter((c) => c !== 'All'),
    [cmsCategories]
  );

  const loadAll = useCallback(async () => {
    try {
      const [projRes, teamRes, memRes] = await Promise.all([
        api.getAdminProjects(),
        api.getAdminTeams(),
        api.getAdminMembers(),
      ]);
      setProjects(projRes.projects || []);
      setTeams(teamRes.teams || []);
      setMembers(memRes.members || []);
    } catch (err) {
      addToast(err.message || 'Failed to load projects', 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  useEffect(() => {
    if (searchParams.get('new') === '1') {
      setEditingProject(null);
      setModalOpen(true);
      setSearchParams({});
    }
  }, [searchParams, setSearchParams]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = projects.filter((p) => {
      if (categoryFilter !== 'All' && p.category !== categoryFilter) return false;
      if (statusFilter === 'published' && (p.status !== 'published' || p.visibility !== 'public')) {
        return false;
      }
      if (statusFilter === 'draft' && p.status !== 'draft') return false;
      if (statusFilter === 'hidden' && p.visibility !== 'hidden') return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.code.toLowerCase().includes(q) ||
        p.teamName.toLowerCase().includes(q)
      );
    });

    if (sortBy === 'title') {
      return [...list].sort((a, b) => a.title.localeCompare(b.title));
    }
    if (sortBy === 'updated') {
      return [...list].sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));
    }
    return list;
  }, [projects, query, categoryFilter, statusFilter, sortBy]);

  const handleToggleFeatured = async (proj) => {
    try {
      await api.updateProject(proj.id, { featured: !proj.featured });
      await Promise.all([loadAll(), refreshPublicData()]);
      addToast(proj.featured ? 'Removed from Featured' : 'Marked as Featured');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleTogglePublish = async (proj) => {
    const nextStatus = proj.status === 'published' ? 'draft' : 'published';
    try {
      await api.updateProject(proj.id, { status: nextStatus, visibility: 'public' });
      await Promise.all([loadAll(), refreshPublicData()]);
      addToast(`Project ${nextStatus === 'published' ? 'published' : 'moved to draft'}`);
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const moveProject = async (idx, dir) => {
    const targetIdx = idx + dir;
    if (targetIdx < 0 || targetIdx >= projects.length) return;
    const copy = [...projects];
    const [moved] = copy.splice(idx, 1);
    copy.splice(targetIdx, 0, moved);
    setProjects(copy);
    try {
      await api.reorderProjects(copy.map((p) => p.id));
      await refreshPublicData();
      addToast('Project order saved');
    } catch (err) {
      addToast(err.message || 'Reorder failed', 'error');
      loadAll();
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.deleteProject(deleteTarget.id);
      await Promise.all([loadAll(), refreshPublicData()]);
      addToast(`Deleted "${deleteTarget.title}"`);
      setDeleteTarget(null);
    } catch (err) {
      addToast(err.message || 'Delete failed', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">Projects</h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Add, edit, feature, publish, reorder, and attach presentations to student projects.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingProject(null);
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#FF5500] hover:bg-[#ff6a1a] text-black text-sm font-semibold transition-colors shrink-0"
        >
          <Plus className="w-4 h-4" />
          Add Project
        </button>
      </div>

      {/* Filters Bar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-[#111115] border border-zinc-200 dark:border-white/[0.08] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search title, code, team..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-zinc-50 dark:bg-[#09090B] border border-zinc-200 dark:border-white/[0.1] text-sm focus:outline-none focus:border-[#FF5500]"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3 py-2 rounded-xl bg-zinc-50 dark:bg-[#09090B] border border-zinc-200 dark:border-white/[0.1] text-sm"
        >
          {cmsCategories.map((c) => (
            <option key={c} value={c}>
              Track: {c}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 rounded-xl bg-zinc-50 dark:bg-[#09090B] border border-zinc-200 dark:border-white/[0.1] text-sm"
        >
          <option value="all">Status: All</option>
          <option value="published">Published Only</option>
          <option value="draft">Drafts Only</option>
          <option value="hidden">Hidden Only</option>
        </select>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="px-3 py-2 rounded-xl bg-zinc-50 dark:bg-[#09090B] border border-zinc-200 dark:border-white/[0.1] text-sm"
        >
          <option value="order">Sort: Display Order</option>
          <option value="title">Sort: Title (A–Z)</option>
          <option value="updated">Sort: Recently Updated</option>
        </select>
      </div>

      {/* Table */}
      <div className="rounded-2xl bg-white dark:bg-[#111115] border border-zinc-200 dark:border-white/[0.08] overflow-hidden">
        {loading ? (
          <div className="py-20 flex justify-center">
            <Loader2 className="w-6 h-6 text-[#FF5500] animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center text-sm text-zinc-500">
            No projects match your current filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-zinc-200 dark:border-white/[0.08] text-[11px] font-mono uppercase tracking-wider text-zinc-500">
                  <th className="py-3.5 px-4">Order</th>
                  <th className="py-3.5 px-4">Project</th>
                  <th className="py-3.5 px-4">Track & Team</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-center">Featured</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 dark:divide-white/[0.06] text-sm">
                {filtered.map((proj) => {
                  const realIndex = projects.findIndex((p) => p.id === proj.id);
                  const canReorder = sortBy === 'order' && !query && categoryFilter === 'All' && statusFilter === 'all';
                  return (
                    <tr
                      key={proj.id}
                      className="hover:bg-zinc-50 dark:hover:bg-white/[0.02] transition-colors"
                    >
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            disabled={!canReorder || realIndex === 0}
                            onClick={() => moveProject(realIndex, -1)}
                            className="p-1 rounded hover:bg-zinc-200 dark:hover:bg-white/[0.08] disabled:opacity-25"
                            title={canReorder ? 'Move up' : 'Clear filters to reorder'}
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={!canReorder || realIndex === projects.length - 1}
                            onClick={() => moveProject(realIndex, 1)}
                            className="p-1 rounded hover:bg-zinc-200 dark:hover:bg-white/[0.08] disabled:opacity-25"
                            title={canReorder ? 'Move down' : 'Clear filters to reorder'}
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3 min-w-[220px]">
                          <img
                            src={proj.coverImage}
                            alt=""
                            className="w-14 h-10 rounded-lg object-cover border border-zinc-200 dark:border-white/[0.1] shrink-0 bg-black"
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-xs text-[#FF5500]">{proj.code}</span>
                              <span className="font-semibold truncate">{proj.title}</span>
                            </div>
                            <p className="text-xs text-zinc-500 truncate max-w-xs">{proj.tagline}</p>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <p className="font-medium text-xs">{proj.category}</p>
                        <p className="text-xs text-zinc-500">{proj.teamName}</p>
                      </td>

                      <td className="py-3.5 px-4">
                        <StatusBadge status={proj.status} visibility={proj.visibility} />
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        <button
                          type="button"
                          onClick={() => handleToggleFeatured(proj)}
                          className={`p-1.5 rounded-lg transition-colors ${
                            proj.featured
                              ? 'text-[#FF5500] bg-[#FF5500]/10'
                              : 'text-zinc-400 hover:text-zinc-700 dark:hover:text-white'
                          }`}
                          title="Toggle Featured"
                        >
                          <Star className={`w-4 h-4 ${proj.featured ? 'fill-current' : ''}`} />
                        </button>
                      </td>

                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <a
                            href={`/project/${proj.slug}`}
                            target="_blank"
                            rel="noreferrer"
                            className="p-1.5 rounded-lg text-zinc-500 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-white/[0.06]"
                            title="Preview public page"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </a>
                          <button
                            type="button"
                            onClick={() => handleTogglePublish(proj)}
                            className="p-1.5 rounded-lg text-zinc-500 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-white/[0.06]"
                            title={proj.status === 'published' ? 'Move to Draft' : 'Publish'}
                          >
                            {proj.status === 'published' ? (
                              <EyeOff className="w-4 h-4" />
                            ) : (
                              <Eye className="w-4 h-4" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingProject(proj);
                              setModalOpen(true);
                            }}
                            className="p-1.5 rounded-lg text-zinc-500 hover:text-[#FF5500] hover:bg-[#FF5500]/10"
                            title="Edit project"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(proj)}
                            className="p-1.5 rounded-lg text-zinc-500 hover:text-red-500 hover:bg-red-500/10"
                            title="Delete project"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ProjectFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        project={editingProject}
        teams={teams}
        members={members}
        categories={trackCategories}
        onSaved={async () => {
          await Promise.all([loadAll(), refreshPublicData()]);
        }}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        loading={deleting}
        title="Delete Project"
        message={`Are you sure you want to permanently delete "${deleteTarget?.title}"? This action cannot be undone.`}
      />
    </div>
  );
}
