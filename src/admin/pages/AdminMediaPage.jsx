import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Download,
  Eye,
  EyeOff,
  FileText,
  Image as ImageIcon,
  Loader2,
  RefreshCw,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import { api } from '../../services/api';
import { useCms } from '../../context/CmsContext';
import { useToast } from '../ToastContext';
import { ConfirmDialog, Modal, StatusBadge } from '../components/AdminUI';

function formatBytes(bytes) {
  if (!bytes) return '0 B';
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function AdminMediaPage() {
  const { refreshPublicData } = useCms();
  const { addToast } = useToast();

  const [media, setMedia] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  const [filterType, setFilterType] = useState('all');
  const [query, setQuery] = useState('');
  const [uploadProjectId, setUploadProjectId] = useState('');

  const [previewItem, setPreviewItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadAll = useCallback(async () => {
    try {
      const [mRes, pRes] = await Promise.all([api.getAdminMedia(), api.getAdminProjects()]);
      setMedia(mRes.media || []);
      setProjects(pRes.projects || []);
    } catch (err) {
      addToast(err.message || 'Failed to load media files', 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return media.filter((m) => {
      if (filterType !== 'all' && m.category !== filterType) return false;
      if (!q) return true;
      return (
        m.original_name.toLowerCase().includes(q) ||
        (m.project_title || '').toLowerCase().includes(q) ||
        m.extension.toLowerCase().includes(q)
      );
    });
  }, [media, filterType, query]);

  const handleUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length === 0) return;

    setUploading(true);
    try {
      for (const file of files) {
        await api.uploadMedia(file, { projectId: uploadProjectId, published: true });
      }
      addToast(`Uploaded ${files.length} file(s) successfully`);
      await Promise.all([loadAll(), refreshPublicData()]);
    } catch (err) {
      addToast(err.message || 'Upload failed', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleReplace = async (id, e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      await api.replaceMedia(id, file);
      addToast('File replaced successfully');
      await Promise.all([loadAll(), refreshPublicData()]);
    } catch (err) {
      addToast(err.message || 'Replace failed', 'error');
    }
  };

  const handleProjectAssign = async (id, projectId) => {
    try {
      await api.updateMediaMeta(id, { projectId: projectId ? Number(projectId) : null });
      await Promise.all([loadAll(), refreshPublicData()]);
      addToast('Updated project association');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleTogglePublished = async (item) => {
    try {
      await api.updateMediaMeta(item.id, { published: !item.published });
      await Promise.all([loadAll(), refreshPublicData()]);
      addToast(item.published ? 'File unpublished' : 'File published');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.deleteMedia(deleteTarget.id);
      await Promise.all([loadAll(), refreshPublicData()]);
      addToast(`Deleted "${deleteTarget.original_name}"`);
      setDeleteTarget(null);
    } catch (err) {
      addToast(err.message || 'Delete failed', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold">Presentations & Media</h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
          Upload, preview, replace, and associate PPT, PPTX, PDF, and image files with NEEV projects.
        </p>
      </div>

      {/* Upload Drop Panel */}
      <div className="p-6 rounded-2xl bg-white dark:bg-[#111115] border border-dashed border-zinc-300 dark:border-white/[0.16] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <p className="font-display text-base font-bold flex items-center gap-2">
            <Upload className="w-4 h-4 text-[#FF5500]" />
            Upload Presentations & Images
          </p>
          <p className="text-xs text-zinc-500 mt-1">
            Validated formats: <strong>PPT, PPTX, PDF</strong> (up to 35 MB) and{' '}
            <strong>JPG, PNG, WEBP, GIF</strong> (up to 10 MB).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={uploadProjectId}
            onChange={(e) => setUploadProjectId(e.target.value)}
            className="px-3 py-2 rounded-xl bg-zinc-50 dark:bg-[#09090B] border border-zinc-200 dark:border-white/[0.12] text-sm"
          >
            <option value="">Attach to project (optional)</option>
            {projects.map((p) => (
              <option key={p.id} value={String(p.id)}>
                {p.code} — {p.title}
              </option>
            ))}
          </select>

          <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#FF5500] hover:bg-[#ff6a1a] text-black text-sm font-semibold cursor-pointer">
            {uploading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Upload className="w-4 h-4" />
            )}
            {uploading ? 'Uploading...' : 'Select Files'}
            <input
              type="file"
              multiple
              accept=".pdf,.ppt,.pptx,.jpg,.jpeg,.png,.webp,.gif"
              onChange={handleUpload}
              className="hidden"
              disabled={uploading}
            />
          </label>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="inline-flex p-1 rounded-xl bg-white dark:bg-[#111115] border border-zinc-200 dark:border-white/[0.08]">
          {[
            { id: 'all', label: `All (${media.length})` },
            {
              id: 'presentation',
              label: `Presentations (${media.filter((m) => m.category === 'presentation').length})`,
            },
            {
              id: 'image',
              label: `Images (${media.filter((m) => m.category === 'image').length})`,
            },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setFilterType(t.id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                filterType === t.id ? 'bg-[#FF5500] text-black font-semibold' : 'text-zinc-500'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search filename or project..."
            className="pl-9 pr-3 py-2 rounded-xl bg-white dark:bg-[#111115] border border-zinc-200 dark:border-white/[0.1] text-sm focus:outline-none focus:border-[#FF5500]"
          />
        </div>
      </div>

      {/* Media Table */}
      <div className="rounded-2xl bg-white dark:bg-[#111115] border border-zinc-200 dark:border-white/[0.08] overflow-hidden">
        {loading ? (
          <div className="py-20 flex justify-center">
            <Loader2 className="w-6 h-6 text-[#FF5500] animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center text-sm text-zinc-500">
            No uploaded files match your filter yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-zinc-200 dark:border-white/[0.08] text-[11px] font-mono uppercase tracking-wider text-zinc-500">
                  <th className="py-3.5 px-4">File</th>
                  <th className="py-3.5 px-4">Format & Size</th>
                  <th className="py-3.5 px-4">Associated Project</th>
                  <th className="py-3.5 px-4">Uploaded</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 dark:divide-white/[0.06] text-sm">
                {filtered.map((item) => {
                  const canPreview = item.category === 'image' || item.extension === '.pdf';
                  return (
                    <tr key={item.id} className="hover:bg-zinc-50 dark:hover:bg-white/[0.02]">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3 min-w-[200px]">
                          {item.category === 'image' ? (
                            <img
                              src={item.url}
                              alt=""
                              className="w-11 h-9 rounded-lg object-cover border border-zinc-200 dark:border-white/[0.1] shrink-0"
                            />
                          ) : (
                            <div className="w-11 h-9 rounded-lg bg-[#FF5500]/15 border border-[#FF5500]/30 flex items-center justify-center text-[#FF5500] shrink-0">
                              <FileText className="w-4 h-4" />
                            </div>
                          )}
                          <span className="font-medium truncate max-w-[240px]">
                            {item.original_name}
                          </span>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 font-mono text-xs">
                        <span className="uppercase px-2 py-0.5 rounded bg-zinc-100 dark:bg-white/[0.06] mr-2">
                          {item.extension.replace('.', '')}
                        </span>
                        <span className="text-zinc-500">{formatBytes(item.size_bytes)}</span>
                      </td>

                      <td className="py-3.5 px-4">
                        <select
                          value={item.project_id ? String(item.project_id) : ''}
                          onChange={(e) => handleProjectAssign(item.id, e.target.value)}
                          className="px-2.5 py-1.5 rounded-lg bg-zinc-50 dark:bg-[#09090B] border border-zinc-200 dark:border-white/[0.1] text-xs max-w-[210px]"
                        >
                          <option value="">Unassigned</option>
                          {projects.map((p) => (
                            <option key={p.id} value={String(p.id)}>
                              {p.code} — {p.title}
                            </option>
                          ))}
                        </select>
                      </td>

                      <td className="py-3.5 px-4 font-mono text-xs text-zinc-500 whitespace-nowrap">
                        {item.uploaded_at}
                      </td>

                      <td className="py-3.5 px-4">
                        <StatusBadge status={item.published ? 'published' : 'draft'} />
                      </td>

                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          {canPreview && (
                            <button
                              type="button"
                              onClick={() => setPreviewItem(item)}
                              className="p-1.5 rounded-lg text-zinc-500 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-white/[0.06]"
                              title="Preview"
                            >
                              <ImageIcon className="w-4 h-4" />
                            </button>
                          )}
                          <a
                            href={`/api/media/${item.id}/download`}
                            className="p-1.5 rounded-lg text-zinc-500 hover:text-[#FF5500] hover:bg-[#FF5500]/10"
                            title="Download"
                          >
                            <Download className="w-4 h-4" />
                          </a>
                          <label
                            className="p-1.5 rounded-lg text-zinc-500 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-white/[0.06] cursor-pointer"
                            title="Replace file"
                          >
                            <RefreshCw className="w-4 h-4" />
                            <input
                              type="file"
                              accept=".pdf,.ppt,.pptx,.jpg,.jpeg,.png,.webp,.gif"
                              onChange={(e) => handleReplace(item.id, e)}
                              className="hidden"
                            />
                          </label>
                          <button
                            type="button"
                            onClick={() => handleTogglePublished(item)}
                            className="p-1.5 rounded-lg text-zinc-500 hover:bg-zinc-100 dark:hover:bg-white/[0.06]"
                            title={item.published ? 'Unpublish' : 'Publish'}
                          >
                            {item.published ? (
                              <EyeOff className="w-4 h-4" />
                            ) : (
                              <Eye className="w-4 h-4" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(item)}
                            className="p-1.5 rounded-lg text-zinc-500 hover:text-red-500 hover:bg-red-500/10"
                            title="Delete file"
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

      {/* Preview Modal */}
      <Modal
        open={Boolean(previewItem)}
        onClose={() => setPreviewItem(null)}
        title={previewItem?.original_name || 'File Preview'}
        size="xl"
      >
        {previewItem?.category === 'image' ? (
          <img
            src={previewItem.url}
            alt={previewItem.original_name}
            className="w-full max-h-[70vh] object-contain rounded-xl bg-black"
          />
        ) : (
          previewItem && (
            <iframe
              src={`/api/media/${previewItem.id}/download?inline=1`}
              title={previewItem.original_name}
              className="w-full h-[70vh] rounded-xl bg-zinc-900"
            />
          )
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Media File"
        message={`Permanently delete "${deleteTarget?.original_name}" from disk and unlink it from projects?`}
      />
    </div>
  );
}
