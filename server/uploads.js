import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import multer from 'multer';
import { UPLOADS_DIR, db, logActivity } from './db.js';
import { requireAdmin } from './auth.js';

const IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif']);
const PRESENTATION_EXTS = new Set(['.pdf', '.ppt', '.pptx']);
const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB
const MAX_PRESENTATION_BYTES = 100 * 1024 * 1024; // 100 MB

function classifyExt(ext) {
  if (IMAGE_EXTS.has(ext)) return 'image';
  if (PRESENTATION_EXTS.has(ext)) return 'presentation';
  return null;
}

function validateMagicBytes(filePath, ext) {
  const fd = fs.openSync(filePath, 'r');
  try {
    const buf = Buffer.alloc(12);
    const bytesRead = fs.readSync(fd, buf, 0, 12, 0);
    if (bytesRead < 4) return false;

    if (ext === '.pdf') {
      return buf.subarray(0, 5).toString('ascii') === '%PDF-';
    }
    if (ext === '.pptx') {
      // ZIP/OOXML container: PK\x03\x04
      return buf[0] === 0x50 && buf[1] === 0x4b && buf[2] === 0x03 && buf[3] === 0x04;
    }
    if (ext === '.ppt') {
      // OLE2 Compound Document: D0 CF 11 E0
      return buf[0] === 0xd0 && buf[1] === 0xcf && buf[2] === 0x11 && buf[3] === 0xe0;
    }
    if (ext === '.png') {
      return buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
    }
    if (ext === '.jpg' || ext === '.jpeg') {
      return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
    }
    if (ext === '.gif') {
      const sig = buf.subarray(0, 6).toString('ascii');
      return sig === 'GIF87a' || sig === 'GIF89a';
    }
    if (ext === '.webp') {
      return (
        buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
        buf.subarray(8, 12).toString('ascii') === 'WEBP'
      );
    }
    return false;
  } finally {
    fs.closeSync(fd);
  }
}

const storage = multer.diskStorage({
  destination(req, file, cb) {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const cat = classifyExt(ext);
    if (!cat) {
      return cb(new Error('Unsupported file format. Allowed: JPG, PNG, WEBP, GIF, PDF, PPT, PPTX.'));
    }
    const subDir = cat === 'image' ? 'images' : 'presentations';
    cb(null, path.join(UPLOADS_DIR, subDir));
  },
  filename(req, file, cb) {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const safeBase = path
      .basename(file.originalname || 'file', ext)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40) || 'upload';
    const uid = crypto.randomBytes(6).toString('hex');
    cb(null, `${Date.now()}-${uid}-${safeBase}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: MAX_PRESENTATION_BYTES },
  fileFilter(req, file, cb) {
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (!classifyExt(ext)) {
      return cb(new Error('Unsupported file type. Allowed: JPG, PNG, WEBP, GIF, PDF, PPT, PPTX.'));
    }
    cb(null, true);
  },
});

function removeDiskFile(mediaRow) {
  if (!mediaRow) return;
  const subDir = mediaRow.category === 'image' ? 'images' : 'presentations';
  const diskPath = path.join(UPLOADS_DIR, subDir, mediaRow.stored_name);
  if (fs.existsSync(diskPath)) {
    try {
      fs.unlinkSync(diskPath);
    } catch {
      // Ignore cleanup error
    }
  }
}

function validateUploadedFile(req, res) {
  if (!req.file) {
    res.status(400).json({ error: 'No file uploaded.' });
    return null;
  }
  const ext = path.extname(req.file.originalname || '').toLowerCase();
  const category = classifyExt(ext);
  if (!category) {
    fs.unlinkSync(req.file.path);
    res.status(400).json({ error: 'Unsupported file format.' });
    return null;
  }
  if (category === 'image' && req.file.size > MAX_IMAGE_BYTES) {
    fs.unlinkSync(req.file.path);
    res.status(400).json({ error: 'Image size exceeds the 10 MB limit.' });
    return null;
  }
  if (!validateMagicBytes(req.file.path, ext)) {
    fs.unlinkSync(req.file.path);
    res.status(400).json({
      error: `File content does not match the ${ext.toUpperCase()} format.`,
    });
    return null;
  }
  return { ext, category };
}

export const mediaPublicRouter = express.Router();
export const mediaAdminRouter = express.Router();

// Public download / inline preview endpoint for published files
mediaPublicRouter.get('/:id/download', (req, res) => {
  const row = db.prepare('SELECT * FROM media_files WHERE id = ?').get(Number(req.params.id));
  if (!row || !row.published) {
    return res.status(404).json({ error: 'File not found' });
  }
  const subDir = row.category === 'image' ? 'images' : 'presentations';
  const diskDir = path.join(UPLOADS_DIR, subDir);
  const diskPath = path.join(diskDir, row.stored_name);
  const publicAssetPath = path.resolve(UPLOADS_DIR, '../../public/uploads', subDir, row.stored_name);
  const builtAssetDir = path.resolve(UPLOADS_DIR, '../../dist/uploads', subDir);
  const builtAssetPath = path.join(builtAssetDir, row.stored_name);
  const filePath = [diskPath, publicAssetPath, builtAssetPath].find((candidate) => fs.existsSync(candidate));
  if (!filePath) {
    return res.status(404).json({ error: 'Stored file missing on disk' });
  }
  const fileDir = path.dirname(filePath);
  const inline = req.query.inline === '1' && row.extension === '.pdf';
  if (inline) {
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="${row.original_name}"`);
    return res.sendFile(row.stored_name, { root: fileDir });
  }
  return res.download(filePath, row.original_name, { dotfiles: 'allow' });
});

// Admin: list all media files with associated project title
mediaAdminRouter.get('/', requireAdmin, (req, res) => {
  const rows = db
    .prepare(
      `SELECT m.*, p.title AS project_title, p.code AS project_code
       FROM media_files m
       LEFT JOIN projects p ON m.project_id = p.id
       ORDER BY m.uploaded_at DESC, m.id DESC`
    )
    .all();
  res.json({ media: rows });
});

// Admin: upload a new image or presentation
mediaAdminRouter.post('/upload', requireAdmin, upload.single('file'), (req, res) => {
  const checked = validateUploadedFile(req, res);
  if (!checked) return;

  const { ext, category } = checked;
  const subDir = category === 'image' ? 'images' : 'presentations';
  const url = `/uploads/${subDir}/${req.file.filename}`;
  const projectId = req.body?.projectId ? Number(req.body.projectId) : null;
  const published = req.body?.published === '0' || req.body?.published === 'false' ? 0 : 1;

  const insert = db
    .prepare(
      `INSERT INTO media_files (
        original_name, stored_name, mime_type, extension, category,
        size_bytes, url, project_id, published
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      req.file.originalname,
      req.file.filename,
      req.file.mimetype || 'application/octet-stream',
      ext,
      category,
      req.file.size,
      url,
      projectId || null,
      published
    );

  const created = db
    .prepare(
      `SELECT m.*, p.title AS project_title, p.code AS project_code
       FROM media_files m
       LEFT JOIN projects p ON m.project_id = p.id
       WHERE m.id = ?`
    )
    .get(Number(insert.lastInsertRowid));

  logActivity('upload', category, created.original_name, req.admin.email);
  res.status(201).json({ file: created });
});

// Admin: replace file binary in place (preserving ID & project association)
mediaAdminRouter.put('/:id/replace', requireAdmin, upload.single('file'), (req, res) => {
  const existing = db.prepare('SELECT * FROM media_files WHERE id = ?').get(Number(req.params.id));
  if (!existing) {
    if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
    return res.status(404).json({ error: 'Media record not found.' });
  }

  const checked = validateUploadedFile(req, res);
  if (!checked) return;

  const { ext, category } = checked;
  const subDir = category === 'image' ? 'images' : 'presentations';
  const url = `/uploads/${subDir}/${req.file.filename}`;

  removeDiskFile(existing);

  db.prepare(
    `UPDATE media_files
     SET original_name = ?, stored_name = ?, mime_type = ?, extension = ?,
         category = ?, size_bytes = ?, url = ?, uploaded_at = datetime('now')
     WHERE id = ?`
  ).run(
    req.file.originalname,
    req.file.filename,
    req.file.mimetype || 'application/octet-stream',
    ext,
    category,
    req.file.size,
    url,
    existing.id
  );

  const updated = db
    .prepare(
      `SELECT m.*, p.title AS project_title, p.code AS project_code
       FROM media_files m
       LEFT JOIN projects p ON m.project_id = p.id
       WHERE m.id = ?`
    )
    .get(existing.id);

  logActivity('replace', category, updated.original_name, req.admin.email);
  res.json({ file: updated });
});

// Admin: update metadata (associate project / publish toggle / rename display)
mediaAdminRouter.patch('/:id', requireAdmin, (req, res) => {
  const existing = db.prepare('SELECT * FROM media_files WHERE id = ?').get(Number(req.params.id));
  if (!existing) {
    return res.status(404).json({ error: 'Media record not found.' });
  }

  const projectId =
    req.body?.projectId === undefined
      ? existing.project_id
      : req.body.projectId
        ? Number(req.body.projectId)
        : null;
  const published =
    req.body?.published === undefined ? existing.published : req.body.published ? 1 : 0;
  const originalName = req.body?.originalName
    ? String(req.body.originalName).trim()
    : existing.original_name;

  db.prepare(
    'UPDATE media_files SET project_id = ?, published = ?, original_name = ? WHERE id = ?'
  ).run(projectId, published, originalName, existing.id);

  const updated = db
    .prepare(
      `SELECT m.*, p.title AS project_title, p.code AS project_code
       FROM media_files m
       LEFT JOIN projects p ON m.project_id = p.id
       WHERE m.id = ?`
    )
    .get(existing.id);

  logActivity('update', existing.category, updated.original_name, req.admin.email);
  res.json({ file: updated });
});

// Admin: delete media file and remove from disk
mediaAdminRouter.delete('/:id', requireAdmin, (req, res) => {
  const existing = db.prepare('SELECT * FROM media_files WHERE id = ?').get(Number(req.params.id));
  if (!existing) {
    return res.status(404).json({ error: 'Media record not found.' });
  }
  removeDiskFile(existing);
  db.prepare('DELETE FROM media_files WHERE id = ?').run(existing.id);
  logActivity('delete', existing.category, existing.original_name, req.admin.email);
  res.json({ ok: true });
});
