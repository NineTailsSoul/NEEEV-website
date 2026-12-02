import { useState } from 'react';
import { AlertTriangle, Loader2, Plus, Upload, X } from 'lucide-react';
import { api } from '../../services/api';
import { useToast } from '../ToastContext';

export function Modal({ open, onClose, title, subtitle, size = 'lg', children }) {
  if (!open) return null;
  const maxWidth =
    size === 'sm' ? 'max-w-md' : size === 'md' ? 'max-w-2xl' : size === 'xl' ? 'max-w-5xl' : 'max-w-4xl';

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full ${maxWidth} max-h-[90vh] flex flex-col rounded-2xl bg-white dark:bg-[#111115] border border-zinc-200 dark:border-white/[0.12] text-zinc-900 dark:text-zinc-100 shadow-2xl overflow-hidden`}
      >
        <div className="px-6 py-4 border-b border-zinc-200 dark:border-white/[0.08] flex items-center justify-between gap-4 shrink-0">
          <div>
            <h2 className="font-display text-lg font-bold">{title}</h2>
            {subtitle && <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-500 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-white/[0.06]"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-6">{children}</div>
      </div>
    </div>
  );
}

export function ConfirmDialog({ open, onClose, onConfirm, title, message, confirmLabel = 'Delete', loading = false }) {
  if (!open) return null;
  return (
    <Modal open={open} onClose={onClose} title={title} size="sm">
      <div className="flex items-start gap-3">
        <div className="p-2.5 rounded-xl bg-red-500/10 text-red-500 shrink-0">
          <AlertTriangle className="w-5 h-5" />
        </div>
        <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">{message}</p>
      </div>
      <div className="mt-6 flex items-center justify-end gap-2.5">
        <button
          type="button"
          onClick={onClose}
          disabled={loading}
          className="px-4 py-2 rounded-xl border border-zinc-300 dark:border-white/[0.12] text-sm font-medium hover:bg-zinc-100 dark:hover:bg-white/[0.05]"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={loading}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-sm font-semibold disabled:opacity-60"
        >
          {loading && <Loader2 className="w-4 h-4 animate-spin" />}
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}

export function StatusBadge({ status, visibility }) {
  const isPublished = status === 'published' && (visibility === undefined || visibility === 'public');
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-mono text-[11px] font-medium ${
        isPublished
          ? 'bg-emerald-500/15 text-emerald-600 dark:text-[#B8FF29] border border-emerald-500/30'
          : 'bg-zinc-200 dark:bg-white/[0.06] text-zinc-700 dark:text-zinc-400 border border-zinc-300 dark:border-white/[0.1]'
      }`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${
          isPublished ? 'bg-emerald-500 dark:bg-[#B8FF29]' : 'bg-zinc-500'
        }`}
      />
      {visibility === 'hidden' ? 'Hidden' : status === 'draft' ? 'Draft' : 'Published'}
    </span>
  );
}

export function TagInput({ label, values = [], onChange, placeholder = 'Add item & press Enter' }) {
  const [draft, setDraft] = useState('');

  const addValue = () => {
    const clean = draft.trim();
    if (!clean) return;
    if (!values.includes(clean)) {
      onChange([...values, clean]);
    }
    setDraft('');
  };

  return (
    <div>
      {label && (
        <label className="block text-xs font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1.5">
          {label}
        </label>
      )}
      <div className="flex flex-wrap gap-1.5 mb-2">
        {values.map((val, idx) => (
          <span
            key={`${val}-${idx}`}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-white/[0.06] border border-zinc-200 dark:border-white/[0.1] text-xs"
          >
            {val}
            <button
              type="button"
              onClick={() => onChange(values.filter((_, i) => i !== idx))}
              className="text-zinc-400 hover:text-red-500"
              aria-label={`Remove ${val}`}
            >
              <X className="w-3 h-3" />
            </button>
          </span>
        ))}
      </div>
      <div className="flex gap-2">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              addValue();
            }
          }}
          placeholder={placeholder}
          className="flex-1 px-3 py-2 rounded-xl bg-zinc-50 dark:bg-[#09090B] border border-zinc-300 dark:border-white/[0.12] text-sm focus:outline-none focus:border-[#FF5500]"
        />
        <button
          type="button"
          onClick={addValue}
          className="px-3 py-2 rounded-xl bg-zinc-200 dark:bg-white/[0.08] hover:bg-zinc-300 dark:hover:bg-white/[0.14] text-xs font-medium inline-flex items-center gap-1"
        >
          <Plus className="w-3.5 h-3.5" />
          Add
        </button>
      </div>
    </div>
  );
}

export function ImageUploadField({ label, value, onChange, projectId = '' }) {
  const { addToast } = useToast();
  const [uploading, setUploading] = useState(false);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploading(true);
    try {
      const res = await api.uploadMedia(file, { projectId, published: true });
      onChange(res.file.url);
      addToast('Image uploaded successfully');
    } catch (err) {
      addToast(err.message || 'Image upload failed', 'error');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      {label && (
        <label className="block text-xs font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1.5">
          {label}
        </label>
      )}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
        {value && (
          <img
            src={value}
            alt="Preview"
            className="w-24 h-16 rounded-xl object-cover border border-zinc-300 dark:border-white/[0.12] shrink-0 bg-black"
          />
        )}
        <div className="flex-1 w-full flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            placeholder="/images/... or upload a file"
            className="flex-1 px-3 py-2 rounded-xl bg-zinc-50 dark:bg-[#09090B] border border-zinc-300 dark:border-white/[0.12] text-sm focus:outline-none focus:border-[#FF5500]"
          />
          <label className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FF5500] hover:bg-[#ff6a1a] text-black text-xs font-semibold cursor-pointer shrink-0">
            {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
            {uploading ? 'Uploading...' : 'Upload'}
            <input
              type="file"
              accept=".jpg,.jpeg,.png,.webp,.gif"
              onChange={handleFile}
              className="hidden"
              disabled={uploading}
            />
          </label>
        </div>
      </div>
    </div>
  );
}

export const inputClass =
  'w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-[#09090B] border border-zinc-300 dark:border-white/[0.12] text-sm text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:border-[#FF5500] transition-colors';

export const labelClass =
  'block text-xs font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1.5';
