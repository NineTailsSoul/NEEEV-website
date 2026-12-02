import { useEffect, useState } from 'react';
import {
  Download,
  FileText,
  Loader2,
  Plus,
  RefreshCw,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { api } from '../../services/api';
import { useToast } from '../ToastContext';
import { ImageUploadField, Modal, TagInput, inputClass, labelClass } from './AdminUI';

const TABS = [
  { id: 'basics', label: 'Basic & Status' },
  { id: 'narrative', label: 'Narrative & Features' },
  { id: 'team', label: 'Team & Members' },
  { id: 'media', label: 'Media & Presentations' },
];

const emptyDraft = (categories) => ({
  code: '',
  slug: '',
  title: '',
  tagline: '',
  category: categories[0] || 'AI & Software',
  tags: [],
  teamId: '',
  teamName: '',
  featured: false,
  status: 'published',
  visibility: 'public',
  accent: 'orange',
  booth: '',
  objectives: '',
  problemStatement: '',
  proposedSolution: '',
  description: '',
  keyFeatures: [],
  outcomes: '',
  achievements: '',
  futureScope: '',
  techStack: [],
  sdgs: [],
  coverImage: '/images/exhibition-hero.jpg',
  galleryImages: [],
  videoUrl: '',
  links: { demo: '', github: '', presentation: '' },
  memberIds: [],
});

export default function ProjectFormModal({
  open,
  onClose,
  project,
  teams,
  members,
  categories,
  onSaved,
}) {
  const { addToast } = useToast();
  const [tab, setTab] = useState('basics');
  const [form, setForm] = useState(() => emptyDraft(categories));
  const [featureDraft, setFeatureDraft] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploadingPres, setUploadingPres] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [presentations, setPresentations] = useState([]);

  useEffect(() => {
    if (!open) return;
    setTab('basics');
    if (project) {
      setForm({
        ...emptyDraft(categories),
        ...project,
        teamId: project.teamId ? String(project.teamId) : '',
        links: {
          demo: project.links?.demo || '',
          github: project.links?.github || '',
          presentation: project.links?.presentation || '',
        },
        memberIds: project.memberIds || [],
      });
      setPresentations(project.presentations || []);
    } else {
      setForm(emptyDraft(categories));
      setPresentations([]);
    }
  }, [open, project, categories]);

  const setField = (key, val) => setForm((f) => ({ ...f, [key]: val }));

  const handleTeamChange = (teamIdStr) => {
    const team = teams.find((t) => String(t.id) === teamIdStr);
    const defaultMemberIds = team
      ? members.filter((m) => m.teamId === team.id).map((m) => m.id)
      : [];
    setForm((f) => ({
      ...f,
      teamId: teamIdStr,
      teamName: team ? team.name : f.teamName,
      memberIds: f.memberIds.length > 0 ? f.memberIds : defaultMemberIds,
    }));
  };

  const toggleMember = (id) => {
    setForm((f) => ({
      ...f,
      memberIds: f.memberIds.includes(id)
        ? f.memberIds.filter((m) => m !== id)
        : [...f.memberIds, id],
    }));
  };

  const addFeature = () => {
    const clean = featureDraft.trim();
    if (!clean) return;
    setField('keyFeatures', [...(form.keyFeatures || []), clean]);
    setFeatureDraft('');
  };

  const handleGalleryUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length === 0) return;
    setUploadingGallery(true);
    try {
      const uploadedUrls = [];
      for (const file of files) {
        const res = await api.uploadMedia(file, {
          projectId: project?.id || '',
          published: true,
        });
        uploadedUrls.push(res.file.url);
      }
      setField('galleryImages', [...(form.galleryImages || []), ...uploadedUrls]);
      addToast(`Uploaded ${uploadedUrls.length} gallery image(s)`);
    } catch (err) {
      addToast(err.message || 'Gallery upload failed', 'error');
    } finally {
      setUploadingGallery(false);
    }
  };

  const handlePresentationUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !project?.id) return;
    setUploadingPres(true);
    try {
      const res = await api.uploadMedia(file, { projectId: project.id, published: true });
      setPresentations((prev) => [
        {
          id: res.file.id,
          originalName: res.file.original_name,
          extension: res.file.extension,
          sizeBytes: res.file.size_bytes,
          downloadUrl: `/api/media/${res.file.id}/download`,
        },
        ...prev,
      ]);
      addToast('Presentation attached to project');
    } catch (err) {
      addToast(err.message || 'Presentation upload failed', 'error');
    } finally {
      setUploadingPres(false);
    }
  };

  const handlePresentationReplace = async (id, e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const res = await api.replaceMedia(id, file);
      setPresentations((prev) =>
        prev.map((p) =>
          p.id === id
            ? {
                ...p,
                originalName: res.file.original_name,
                extension: res.file.extension,
                sizeBytes: res.file.size_bytes,
              }
            : p
        )
      );
      addToast('Presentation file replaced');
    } catch (err) {
      addToast(err.message || 'Replace failed', 'error');
    }
  };

  const handlePresentationRemove = async (id) => {
    try {
      await api.deleteMedia(id);
      setPresentations((prev) => prev.filter((p) => p.id !== id));
      addToast('Presentation deleted');
    } catch (err) {
      addToast(err.message || 'Delete failed', 'error');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      addToast('Project title is required', 'error');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        ...form,
        teamId: form.teamId ? Number(form.teamId) : null,
      };
      if (project?.id) {
        await api.updateProject(project.id, payload);
        addToast('Project updated and synced');
      } else {
        await api.createProject(payload);
        addToast('New project created');
      }
      await onSaved();
      onClose();
    } catch (err) {
      addToast(err.message || 'Failed to save project', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={project ? `Edit Project — ${project.code}` : 'Create New Project'}
      subtitle="All changes sync automatically with the public NEEV showcase upon saving."
      size="xl"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Sub-navigation tabs */}
        <div className="flex flex-wrap gap-2 pb-4 border-b border-zinc-200 dark:border-white/[0.08]">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-medium transition-colors ${
                tab === t.id
                  ? 'bg-[#FF5500] text-black font-semibold'
                  : 'bg-zinc-100 dark:bg-white/[0.05] text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-white/[0.1]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* TAB 1: BASIC & STATUS */}
        {tab === 'basics' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className={labelClass}>Project Title *</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setField('title', e.target.value)}
                placeholder="e.g., Drishti Edge Vision"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Project Code</label>
              <input
                type="text"
                value={form.code}
                onChange={(e) => setField('code', e.target.value)}
                placeholder="Auto-generated if blank (e.g., NEEV-10)"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>URL Slug</label>
              <input
                type="text"
                value={form.slug}
                onChange={(e) => setField('slug', e.target.value)}
                placeholder="Auto-generated from title if blank"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Category Track</label>
              <select
                value={form.category}
                onChange={(e) => setField('category', e.target.value)}
                className={inputClass}
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass}>Booth / Stall Label</label>
              <input
                type="text"
                value={form.booth}
                onChange={(e) => setField('booth', e.target.value)}
                placeholder="e.g., Booth A-01"
                className={inputClass}
              />
            </div>

            <div className="sm:col-span-2">
              <label className={labelClass}>Short Tagline</label>
              <input
                type="text"
                value={form.tagline}
                onChange={(e) => setField('tagline', e.target.value)}
                placeholder="One-line summary shown on project cards"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Publication Status</label>
              <select
                value={form.status}
                onChange={(e) => setField('status', e.target.value)}
                className={inputClass}
              >
                <option value="published">Published</option>
                <option value="draft">Draft (Not visible publicly)</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>Visibility</label>
              <select
                value={form.visibility}
                onChange={(e) => setField('visibility', e.target.value)}
                className={inputClass}
              >
                <option value="public">Public</option>
                <option value="hidden">Hidden</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>Accent Color</label>
              <select
                value={form.accent}
                onChange={(e) => setField('accent', e.target.value)}
                className={inputClass}
              >
                <option value="orange">Electric Orange (#FF5500)</option>
                <option value="lime">Acid Lime (#B8FF29)</option>
              </select>
            </div>

            <div className="flex items-center pt-5">
              <label className="inline-flex items-center gap-2.5 cursor-pointer text-sm font-medium">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => setField('featured', e.target.checked)}
                  className="w-4 h-4 accent-[#FF5500] rounded"
                />
                Mark as Featured Innovation on Homepage
              </label>
            </div>

            <div className="sm:col-span-2">
              <TagInput
                label="Search Tags"
                values={form.tags || []}
                onChange={(v) => setField('tags', v)}
                placeholder="Add tag (e.g., IoT, Edge AI) & press Enter"
              />
            </div>
          </div>
        )}

        {/* TAB 2: NARRATIVE & FEATURES */}
        {tab === 'narrative' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Problem Statement</label>
                <textarea
                  rows={4}
                  value={form.problemStatement}
                  onChange={(e) => setField('problemStatement', e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Proposed Solution</label>
                <textarea
                  rows={4}
                  value={form.proposedSolution}
                  onChange={(e) => setField('proposedSolution', e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className={labelClass}>Project Description & Architecture</label>
              <textarea
                rows={4}
                value={form.description}
                onChange={(e) => setField('description', e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Key Features</label>
              <div className="space-y-2 mb-2">
                {(form.keyFeatures || []).map((feat, idx) => (
                  <div
                    key={`${feat}-${idx}`}
                    className="flex items-center gap-2 px-3 py-2 rounded-xl bg-zinc-100 dark:bg-white/[0.04] border border-zinc-200 dark:border-white/[0.08] text-sm"
                  >
                    <span className="font-mono text-xs text-[#FF5500]">{idx + 1}.</span>
                    <span className="flex-1">{feat}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setField(
                          'keyFeatures',
                          form.keyFeatures.filter((_, i) => i !== idx)
                        )
                      }
                      className="text-zinc-400 hover:text-red-500"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={featureDraft}
                  onChange={(e) => setFeatureDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addFeature();
                    }
                  }}
                  placeholder="Add key feature & press Enter"
                  className={inputClass}
                />
                <button
                  type="button"
                  onClick={addFeature}
                  className="px-3.5 py-2 rounded-xl bg-zinc-200 dark:bg-white/[0.08] text-xs font-medium inline-flex items-center gap-1 shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" /> Add
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Project Objectives</label>
                <textarea
                  rows={3}
                  value={form.objectives}
                  onChange={(e) => setField('objectives', e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Outcomes</label>
                <textarea
                  rows={3}
                  value={form.outcomes}
                  onChange={(e) => setField('outcomes', e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Achievements / Awards</label>
                <textarea
                  rows={3}
                  value={form.achievements}
                  onChange={(e) => setField('achievements', e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Future Scope</label>
                <textarea
                  rows={3}
                  value={form.futureScope}
                  onChange={(e) => setField('futureScope', e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <TagInput
                label="Tech Stack & Hardware"
                values={form.techStack || []}
                onChange={(v) => setField('techStack', v)}
                placeholder="e.g., ESP32, Python, React"
              />
              <TagInput
                label="SDG Alignment"
                values={form.sdgs || []}
                onChange={(v) => setField('sdgs', v)}
                placeholder="e.g., SDG 7: Clean Energy"
              />
            </div>
          </div>
        )}

        {/* TAB 3: TEAM & MEMBERS */}
        {tab === 'team' && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Assign Existing Team</label>
                <select
                  value={form.teamId}
                  onChange={(e) => handleTeamChange(e.target.value)}
                  className={inputClass}
                >
                  <option value="">— No linked team —</option>
                  {teams.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClass}>Display Team Name</label>
                <input
                  type="text"
                  value={form.teamName}
                  onChange={(e) => setField('teamName', e.target.value)}
                  placeholder="Shown on project card & header"
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className={labelClass}>Assign Team Members</label>
              {members.length === 0 ? (
                <p className="text-xs text-zinc-500">
                  No members available yet. Create members in Teams & Members.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-72 overflow-y-auto p-1">
                  {members.map((m) => {
                    const checked = form.memberIds.includes(m.id);
                    const team = teams.find((t) => t.id === m.teamId);
                    return (
                      <label
                        key={m.id}
                        className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${
                          checked
                            ? 'border-[#FF5500] bg-[#FF5500]/10'
                            : 'border-zinc-200 dark:border-white/[0.08] bg-zinc-50 dark:bg-[#09090B]'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleMember(m.id)}
                          className="accent-[#FF5500]"
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-medium truncate">{m.name}</p>
                          <p className="text-xs text-zinc-500 truncate">
                            {m.role || m.designation}
                            {team ? ` · ${team.name}` : ''}
                          </p>
                        </div>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 4: MEDIA, LINKS & PRESENTATIONS */}
        {tab === 'media' && (
          <div className="space-y-6">
            <ImageUploadField
              label="Cover Image"
              value={form.coverImage}
              onChange={(url) => setField('coverImage', url)}
              projectId={project?.id || ''}
            />

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className={labelClass}>Additional Project Images</label>
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-200 dark:bg-white/[0.08] text-xs font-medium cursor-pointer">
                  {uploadingGallery ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Upload className="w-3.5 h-3.5" />
                  )}
                  Upload Gallery Images
                  <input
                    type="file"
                    multiple
                    accept=".jpg,.jpeg,.png,.webp,.gif"
                    onChange={handleGalleryUpload}
                    className="hidden"
                    disabled={uploadingGallery}
                  />
                </label>
              </div>
              <div className="flex flex-wrap gap-3">
                {(form.galleryImages || []).map((img, i) => (
                  <div key={`${img}-${i}`} className="relative group">
                    <img
                      src={img}
                      alt=""
                      className="w-28 h-20 rounded-xl object-cover border border-zinc-300 dark:border-white/[0.1]"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setField(
                          'galleryImages',
                          form.galleryImages.filter((_, idx) => idx !== i)
                        )
                      }
                      className="absolute -top-2 -right-2 p-1 rounded-full bg-red-600 text-white shadow"
                      aria-label="Remove gallery image"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Video Demo URL (YouTube embed or .mp4)</label>
                <input
                  type="text"
                  value={form.videoUrl}
                  onChange={(e) => setField('videoUrl', e.target.value)}
                  placeholder="https://www.youtube.com/embed/..."
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Live Demo URL</label>
                <input
                  type="text"
                  value={form.links?.demo || ''}
                  onChange={(e) =>
                    setField('links', { ...form.links, demo: e.target.value })
                  }
                  placeholder="https://..."
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>GitHub Repository URL</label>
                <input
                  type="text"
                  value={form.links?.github || ''}
                  onChange={(e) =>
                    setField('links', { ...form.links, github: e.target.value })
                  }
                  placeholder="https://github.com/..."
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>External Presentation Link</label>
                <input
                  type="text"
                  value={form.links?.presentation || ''}
                  onChange={(e) =>
                    setField('links', { ...form.links, presentation: e.target.value })
                  }
                  placeholder="Optional Google Slides / URL"
                  className={inputClass}
                />
              </div>
            </div>

            {/* Direct Presentation Upload (PPT/PPTX/PDF) */}
            <div className="p-4 rounded-xl bg-zinc-50 dark:bg-[#09090B] border border-zinc-200 dark:border-white/[0.08]">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                <div>
                  <p className="text-sm font-semibold flex items-center gap-2">
                    <FileText className="w-4 h-4 text-[#FF5500]" />
                    Uploaded Presentations (PPT / PPTX / PDF)
                  </p>
                  <p className="text-xs text-zinc-500">
                    {project?.id
                      ? 'Visitors can download or preview published files on the project detail page.'
                      : 'Save this project first, then upload PPT/PPTX/PDF files directly or via Media Library.'}
                  </p>
                </div>
                {project?.id && (
                  <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FF5500] text-black text-xs font-semibold cursor-pointer shrink-0">
                    {uploadingPres ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Upload className="w-3.5 h-3.5" />
                    )}
                    Upload Presentation
                    <input
                      type="file"
                      accept=".pdf,.ppt,.pptx"
                      onChange={handlePresentationUpload}
                      className="hidden"
                      disabled={uploadingPres}
                    />
                  </label>
                )}
              </div>

              {presentations.length > 0 && (
                <div className="space-y-2">
                  {presentations.map((doc) => (
                    <div
                      key={doc.id}
                      className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-lg bg-white dark:bg-[#111115] border border-zinc-200 dark:border-white/[0.08] text-xs"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="px-2 py-0.5 rounded bg-[#FF5500]/15 text-[#FF5500] font-mono uppercase">
                          {doc.extension.replace('.', '')}
                        </span>
                        <span className="truncate font-medium">{doc.originalName}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <a
                          href={doc.downloadUrl}
                          className="p-1.5 rounded hover:bg-zinc-100 dark:hover:bg-white/[0.06]"
                          title="Download"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </a>
                        <label
                          className="p-1.5 rounded hover:bg-zinc-100 dark:hover:bg-white/[0.06] cursor-pointer"
                          title="Replace file"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          <input
                            type="file"
                            accept=".pdf,.ppt,.pptx"
                            onChange={(e) => handlePresentationReplace(doc.id, e)}
                            className="hidden"
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() => handlePresentationRemove(doc.id)}
                          className="p-1.5 rounded text-red-500 hover:bg-red-500/10"
                          title="Delete presentation"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Footer Buttons */}
        <div className="pt-4 border-t border-zinc-200 dark:border-white/[0.08] flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl border border-zinc-300 dark:border-white/[0.12] text-sm font-medium"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF5500] hover:bg-[#ff6a1a] text-black text-sm font-semibold disabled:opacity-60"
          >
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            {project ? 'Save Changes' : 'Create Project'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
