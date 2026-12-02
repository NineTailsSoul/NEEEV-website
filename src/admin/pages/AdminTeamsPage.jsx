import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Crown,
  Edit3,
  Eye,
  EyeOff,
  Loader2,
  Plus,
  Search,
  Trash2,
  Users,
} from 'lucide-react';
import { api } from '../../services/api';
import { useCms } from '../../context/CmsContext';
import { useToast } from '../ToastContext';
import {
  ConfirmDialog,
  ImageUploadField,
  Modal,
  StatusBadge,
  inputClass,
  labelClass,
} from '../components/AdminUI';

const emptyTeam = {
  name: '',
  booth: '',
  leadName: '',
  contactEmail: '',
  description: '',
  socialLinks: { github: '', linkedin: '', website: '' },
  published: true,
};

const emptyMember = {
  teamId: '',
  name: '',
  role: '',
  designation: '',
  bio: '',
  avatarUrl: '',
  isLeader: false,
  contact: '',
  socialLinks: { github: '', linkedin: '', instagram: '' },
  published: true,
};

export default function AdminTeamsPage() {
  const { refreshPublicData } = useCms();
  const { addToast } = useToast();

  const [tab, setTab] = useState('teams');
  const [teams, setTeams] = useState([]);
  const [members, setMembers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  const [query, setQuery] = useState('');
  const [teamFilter, setTeamFilter] = useState('all');

  const [teamModal, setTeamModal] = useState({ open: false, item: null });
  const [teamForm, setTeamForm] = useState(emptyTeam);
  const [savingTeam, setSavingTeam] = useState(false);

  const [memberModal, setMemberModal] = useState({ open: false, item: null });
  const [memberForm, setMemberForm] = useState(emptyMember);
  const [savingMember, setSavingMember] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null); // { type: 'team'|'member', item }
  const [deleting, setDeleting] = useState(false);

  const loadAll = useCallback(async () => {
    try {
      const [tRes, mRes, pRes] = await Promise.all([
        api.getAdminTeams(),
        api.getAdminMembers(),
        api.getAdminProjects(),
      ]);
      setTeams(tRes.teams || []);
      setMembers(mRes.members || []);
      setProjects(pRes.projects || []);
    } catch (err) {
      addToast(err.message || 'Failed to load teams', 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const filteredTeams = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return teams;
    return teams.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        (t.booth || '').toLowerCase().includes(q) ||
        (t.leadName || '').toLowerCase().includes(q)
    );
  }, [teams, query]);

  const filteredMembers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return members.filter((m) => {
      if (teamFilter !== 'all' && String(m.teamId || '') !== teamFilter) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        (m.role || '').toLowerCase().includes(q) ||
        (m.designation || '').toLowerCase().includes(q)
      );
    });
  }, [members, teamFilter, query]);

  const openTeamEditor = (team = null) => {
    setTeamForm(
      team
        ? {
            ...emptyTeam,
            ...team,
            socialLinks: { ...emptyTeam.socialLinks, ...(team.socialLinks || {}) },
          }
        : emptyTeam
    );
    setTeamModal({ open: true, item: team });
  };

  const openMemberEditor = (member = null) => {
    setMemberForm(
      member
        ? {
            ...emptyMember,
            ...member,
            teamId: member.teamId ? String(member.teamId) : '',
            socialLinks: { ...emptyMember.socialLinks, ...(member.socialLinks || {}) },
          }
        : { ...emptyMember, teamId: teams[0] ? String(teams[0].id) : '' }
    );
    setMemberModal({ open: true, item: member });
  };

  const saveTeam = async (e) => {
    e.preventDefault();
    if (!teamForm.name.trim()) return;
    setSavingTeam(true);
    try {
      if (teamModal.item) {
        await api.updateTeam(teamModal.item.id, teamForm);
        addToast('Team updated');
      } else {
        await api.createTeam(teamForm);
        addToast('Team created');
      }
      setTeamModal({ open: false, item: null });
      await Promise.all([loadAll(), refreshPublicData()]);
    } catch (err) {
      addToast(err.message || 'Failed to save team', 'error');
    } finally {
      setSavingTeam(false);
    }
  };

  const saveMember = async (e) => {
    e.preventDefault();
    if (!memberForm.name.trim()) return;
    setSavingMember(true);
    try {
      const payload = {
        ...memberForm,
        teamId: memberForm.teamId ? Number(memberForm.teamId) : null,
      };
      if (memberModal.item) {
        await api.updateMember(memberModal.item.id, payload);
        addToast('Member profile updated');
      } else {
        await api.createMember(payload);
        addToast('Member added');
      }
      setMemberModal({ open: false, item: null });
      await Promise.all([loadAll(), refreshPublicData()]);
    } catch (err) {
      addToast(err.message || 'Failed to save member', 'error');
    } finally {
      setSavingMember(false);
    }
  };

  const reorderList = async (type, idx, dir) => {
    const list = type === 'team' ? [...teams] : [...members];
    const targetIdx = idx + dir;
    if (targetIdx < 0 || targetIdx >= list.length) return;
    const [moved] = list.splice(idx, 1);
    list.splice(targetIdx, 0, moved);
    if (type === 'team') setTeams(list);
    else setMembers(list);

    try {
      if (type === 'team') await api.reorderTeams(list.map((t) => t.id));
      else await api.reorderMembers(list.map((m) => m.id));
      await refreshPublicData();
      addToast('Display order updated');
    } catch (err) {
      addToast(err.message, 'error');
      loadAll();
    }
  };

  const togglePublish = async (type, item) => {
    try {
      if (type === 'team') await api.updateTeam(item.id, { published: !item.published });
      else await api.updateMember(item.id, { published: !item.published });
      await Promise.all([loadAll(), refreshPublicData()]);
      addToast(item.published ? 'Hidden from public site' : 'Published to public site');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      if (deleteTarget.type === 'team') await api.deleteTeam(deleteTarget.item.id);
      else await api.deleteMember(deleteTarget.item.id);
      await Promise.all([loadAll(), refreshPublicData()]);
      addToast(`Deleted "${deleteTarget.item.name}"`);
      setDeleteTarget(null);
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">Teams & Members</h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Manage participating student teams, leaders, profile photos, roles, and visibility.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => openTeamEditor()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#111115] border border-zinc-200 dark:border-white/[0.12] text-xs sm:text-sm font-medium hover:border-[#FF5500]"
          >
            <Plus className="w-4 h-4 text-[#FF5500]" />
            Add Team
          </button>
          <button
            type="button"
            onClick={() => openMemberEditor()}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#FF5500] hover:bg-[#ff6a1a] text-black text-xs sm:text-sm font-semibold"
          >
            <Plus className="w-4 h-4" />
            Add Member
          </button>
        </div>
      </div>

      {/* Tabs & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="inline-flex p-1 rounded-xl bg-white dark:bg-[#111115] border border-zinc-200 dark:border-white/[0.08]">
          <button
            type="button"
            onClick={() => setTab('teams')}
            className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors ${
              tab === 'teams' ? 'bg-[#FF5500] text-black font-semibold' : 'text-zinc-500'
            }`}
          >
            Teams ({teams.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('members')}
            className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors ${
              tab === 'members' ? 'bg-[#FF5500] text-black font-semibold' : 'text-zinc-500'
            }`}
          >
            Team Members ({members.length})
          </button>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search ${tab}...`}
              className="pl-9 pr-3 py-2 rounded-xl bg-white dark:bg-[#111115] border border-zinc-200 dark:border-white/[0.1] text-sm focus:outline-none focus:border-[#FF5500]"
            />
          </div>

          {tab === 'members' && (
            <select
              value={teamFilter}
              onChange={(e) => setTeamFilter(e.target.value)}
              className="px-3 py-2 rounded-xl bg-white dark:bg-[#111115] border border-zinc-200 dark:border-white/[0.1] text-sm"
            >
              <option value="all">All Teams</option>
              {teams.map((t) => (
                <option key={t.id} value={String(t.id)}>
                  {t.name}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {loading ? (
        <div className="py-20 flex justify-center">
          <Loader2 className="w-6 h-6 text-[#FF5500] animate-spin" />
        </div>
      ) : tab === 'teams' ? (
        <div className="rounded-2xl bg-white dark:bg-[#111115] border border-zinc-200 dark:border-white/[0.08] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-zinc-200 dark:border-white/[0.08] text-[11px] font-mono uppercase tracking-wider text-zinc-500">
                  <th className="py-3.5 px-4">Order</th>
                  <th className="py-3.5 px-4">Team</th>
                  <th className="py-3.5 px-4">Linked Projects</th>
                  <th className="py-3.5 px-4">Members</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 dark:divide-white/[0.06] text-sm">
                {filteredTeams.map((team) => {
                  const realIdx = teams.findIndex((t) => t.id === team.id);
                  const teamProjects = projects.filter((p) => p.teamId === team.id);
                  const teamMembers = members.filter((m) => m.teamId === team.id);
                  return (
                    <tr key={team.id} className="hover:bg-zinc-50 dark:hover:bg-white/[0.02]">
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="inline-flex gap-1">
                          <button
                            type="button"
                            disabled={Boolean(query) || realIdx === 0}
                            onClick={() => reorderList('team', realIdx, -1)}
                            className="p-1 rounded hover:bg-zinc-200 dark:hover:bg-white/[0.08] disabled:opacity-25"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={Boolean(query) || realIdx === teams.length - 1}
                            onClick={() => reorderList('team', realIdx, 1)}
                            className="p-1 rounded hover:bg-zinc-200 dark:hover:bg-white/[0.08] disabled:opacity-25"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-semibold">{team.name}</p>
                        <p className="text-xs text-zinc-500">
                          {team.booth || 'No booth'} {team.leadName ? `· Lead: ${team.leadName}` : ''}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 text-xs">
                        {teamProjects.length > 0
                          ? teamProjects.map((p) => p.title).join(', ')
                          : 'Unassigned'}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs">{teamMembers.length}</td>
                      <td className="py-3.5 px-4">
                        <StatusBadge status={team.published ? 'published' : 'draft'} />
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex gap-1">
                          <button
                            type="button"
                            onClick={() => togglePublish('team', team)}
                            className="p-1.5 rounded-lg text-zinc-500 hover:bg-zinc-100 dark:hover:bg-white/[0.06]"
                            title={team.published ? 'Hide team' : 'Publish team'}
                          >
                            {team.published ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                          <button
                            type="button"
                            onClick={() => openTeamEditor(team)}
                            className="p-1.5 rounded-lg text-zinc-500 hover:text-[#FF5500] hover:bg-[#FF5500]/10"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget({ type: 'team', item: team })}
                            className="p-1.5 rounded-lg text-zinc-500 hover:text-red-500 hover:bg-red-500/10"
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
        </div>
      ) : (
        <div className="rounded-2xl bg-white dark:bg-[#111115] border border-zinc-200 dark:border-white/[0.08] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-zinc-200 dark:border-white/[0.08] text-[11px] font-mono uppercase tracking-wider text-zinc-500">
                  <th className="py-3.5 px-4">Order</th>
                  <th className="py-3.5 px-4">Member</th>
                  <th className="py-3.5 px-4">Role & Designation</th>
                  <th className="py-3.5 px-4">Team</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 dark:divide-white/[0.06] text-sm">
                {filteredMembers.map((m) => {
                  const realIdx = members.findIndex((item) => item.id === m.id);
                  const team = teams.find((t) => t.id === m.teamId);
                  const canReorder = !query && teamFilter === 'all';
                  return (
                    <tr key={m.id} className="hover:bg-zinc-50 dark:hover:bg-white/[0.02]">
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="inline-flex gap-1">
                          <button
                            type="button"
                            disabled={!canReorder || realIdx === 0}
                            onClick={() => reorderList('member', realIdx, -1)}
                            className="p-1 rounded hover:bg-zinc-200 dark:hover:bg-white/[0.08] disabled:opacity-25"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={!canReorder || realIdx === members.length - 1}
                            onClick={() => reorderList('member', realIdx, 1)}
                            className="p-1 rounded hover:bg-zinc-200 dark:hover:bg-white/[0.08] disabled:opacity-25"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          {m.avatarUrl ? (
                            <img
                              src={m.avatarUrl}
                              alt=""
                              className="w-9 h-9 rounded-full object-cover border border-zinc-200 dark:border-white/[0.12] shrink-0"
                            />
                          ) : (
                            <div className="w-9 h-9 rounded-full bg-zinc-100 dark:bg-white/[0.06] flex items-center justify-center font-mono text-xs shrink-0">
                              <Users className="w-4 h-4 text-zinc-400" />
                            </div>
                          )}
                          <div>
                            <p className="font-semibold inline-flex items-center gap-1.5">
                              {m.name}
                              {m.isLeader && <Crown className="w-3.5 h-3.5 text-[#FF5500]" />}
                            </p>
                            {m.contact && <p className="text-xs text-zinc-500">{m.contact}</p>}
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-xs">
                        <p className="font-medium">{m.role || '—'}</p>
                        <p className="text-zinc-500">{m.designation}</p>
                      </td>
                      <td className="py-3.5 px-4 text-xs">{team ? team.name : 'Unassigned'}</td>
                      <td className="py-3.5 px-4">
                        <StatusBadge status={m.published ? 'published' : 'draft'} />
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex gap-1">
                          <button
                            type="button"
                            onClick={() => togglePublish('member', m)}
                            className="p-1.5 rounded-lg text-zinc-500 hover:bg-zinc-100 dark:hover:bg-white/[0.06]"
                            title={m.published ? 'Hide member profile' : 'Publish member profile'}
                          >
                            {m.published ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                          <button
                            type="button"
                            onClick={() => openMemberEditor(m)}
                            className="p-1.5 rounded-lg text-zinc-500 hover:text-[#FF5500] hover:bg-[#FF5500]/10"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget({ type: 'member', item: m })}
                            className="p-1.5 rounded-lg text-zinc-500 hover:text-red-500 hover:bg-red-500/10"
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
        </div>
      )}

      {/* Team Modal */}
      <Modal
        open={teamModal.open}
        onClose={() => setTeamModal({ open: false, item: null })}
        title={teamModal.item ? `Edit Team — ${teamModal.item.name}` : 'Create Team'}
        size="md"
      >
        <form onSubmit={saveTeam} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Team Name *</label>
              <input
                type="text"
                required
                value={teamForm.name}
                onChange={(e) => setTeamForm((f) => ({ ...f, name: e.target.value }))}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Booth / Stall</label>
              <input
                type="text"
                value={teamForm.booth}
                onChange={(e) => setTeamForm((f) => ({ ...f, booth: e.target.value }))}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Team Leader Name</label>
              <input
                type="text"
                value={teamForm.leadName}
                onChange={(e) => setTeamForm((f) => ({ ...f, leadName: e.target.value }))}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Contact Email</label>
              <input
                type="email"
                value={teamForm.contactEmail}
                onChange={(e) => setTeamForm((f) => ({ ...f, contactEmail: e.target.value }))}
                className={inputClass}
              />
            </div>
          </div>
          <div>
            <label className={labelClass}>Team Description</label>
            <textarea
              rows={3}
              value={teamForm.description}
              onChange={(e) => setTeamForm((f) => ({ ...f, description: e.target.value }))}
              className={inputClass}
            />
          </div>
          <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={teamForm.published}
              onChange={(e) => setTeamForm((f) => ({ ...f, published: e.target.checked }))}
              className="accent-[#FF5500]"
            />
            Publish team on public website
          </label>
          <div className="pt-4 border-t border-zinc-200 dark:border-white/[0.08] flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setTeamModal({ open: false, item: null })}
              className="px-4 py-2 rounded-xl border border-zinc-300 dark:border-white/[0.12] text-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingTeam}
              className="px-4 py-2 rounded-xl bg-[#FF5500] text-black font-semibold text-sm inline-flex items-center gap-2"
            >
              {savingTeam && <Loader2 className="w-4 h-4 animate-spin" />}
              Save Team
            </button>
          </div>
        </form>
      </Modal>

      {/* Member Modal */}
      <Modal
        open={memberModal.open}
        onClose={() => setMemberModal({ open: false, item: null })}
        title={memberModal.item ? `Edit Member — ${memberModal.item.name}` : 'Add Team Member'}
        size="md"
      >
        <form onSubmit={saveMember} className="space-y-4">
          <ImageUploadField
            label="Profile Photograph"
            value={memberForm.avatarUrl}
            onChange={(url) => setMemberForm((f) => ({ ...f, avatarUrl: url }))}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Full Name *</label>
              <input
                type="text"
                required
                value={memberForm.name}
                onChange={(e) => setMemberForm((f) => ({ ...f, name: e.target.value }))}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Assign to Team</label>
              <select
                value={memberForm.teamId}
                onChange={(e) => setMemberForm((f) => ({ ...f, teamId: e.target.value }))}
                className={inputClass}
              >
                <option value="">— Unassigned —</option>
                {teams.map((t) => (
                  <option key={t.id} value={String(t.id)}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>Role in Project</label>
              <input
                type="text"
                value={memberForm.role}
                onChange={(e) => setMemberForm((f) => ({ ...f, role: e.target.value }))}
                placeholder="e.g., Embedded Systems & UI"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Designation / Class</label>
              <input
                type="text"
                value={memberForm.designation}
                onChange={(e) => setMemberForm((f) => ({ ...f, designation: e.target.value }))}
                placeholder="e.g., Class XI · Team Lead"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Contact / Email</label>
              <input
                type="text"
                value={memberForm.contact}
                onChange={(e) => setMemberForm((f) => ({ ...f, contact: e.target.value }))}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>GitHub / LinkedIn URL</label>
              <input
                type="text"
                value={memberForm.socialLinks?.linkedin || ''}
                onChange={(e) =>
                  setMemberForm((f) => ({
                    ...f,
                    socialLinks: { ...f.socialLinks, linkedin: e.target.value },
                  }))
                }
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>Short Bio / Description</label>
            <textarea
              rows={2}
              value={memberForm.bio}
              onChange={(e) => setMemberForm((f) => ({ ...f, bio: e.target.value }))}
              className={inputClass}
            />
          </div>

          <div className="flex flex-wrap gap-6">
            <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={memberForm.isLeader}
                onChange={(e) => setMemberForm((f) => ({ ...f, isLeader: e.target.checked }))}
                className="accent-[#FF5500]"
              />
              Team Leader
            </label>
            <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={memberForm.published}
                onChange={(e) => setMemberForm((f) => ({ ...f, published: e.target.checked }))}
                className="accent-[#FF5500]"
              />
              Publish Member Profile
            </label>
          </div>

          <div className="pt-4 border-t border-zinc-200 dark:border-white/[0.08] flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setMemberModal({ open: false, item: null })}
              className="px-4 py-2 rounded-xl border border-zinc-300 dark:border-white/[0.12] text-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingMember}
              className="px-4 py-2 rounded-xl bg-[#FF5500] text-black font-semibold text-sm inline-flex items-center gap-2"
            >
              {savingMember && <Loader2 className="w-4 h-4 animate-spin" />}
              Save Member
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        loading={deleting}
        title={`Delete ${deleteTarget?.type === 'team' ? 'Team' : 'Member'}`}
        message={`Are you sure you want to delete "${deleteTarget?.item?.name}"?`}
      />
    </div>
  );
}
