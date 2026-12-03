import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { UPLOADS_DIR } from './db.js';
import { seedInitialData } from './seed.js';
import { authRouter, ensureEnvAdmin } from './auth.js';
import { mediaAdminRouter, mediaPublicRouter } from './uploads.js';
import { publicRouter } from './routes/public.js';
import { adminRouter } from './routes/admin.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.resolve(__dirname, '../dist');
const PORT = Number(process.env.PORT || 3001);

seedInitialData();
ensureEnvAdmin();

const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '4mb' }));

// Security headers for uploaded media
app.use(
  '/uploads',
  (req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    next();
  },
  express.static(UPLOADS_DIR)
);
// Serve tracked assets from public/uploads in development, then the built copy
// in production, after checking the local runtime upload directory.
app.use('/uploads', express.static(path.resolve(__dirname, '../public/uploads')));
app.use('/uploads', express.static(path.join(DIST_DIR, 'uploads')));

app.get('/api/health', (req, res) => {
  res.json({ ok: true, service: 'neev-cms-api' });
});

app.use('/api/auth', authRouter);
app.use('/api/public', publicRouter);
app.use('/api/media', mediaPublicRouter);
app.use('/api/admin', adminRouter);
app.use('/api/admin/media', mediaAdminRouter);

// Serve built React app in production if dist/ exists
if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.use((req, res, next) => {
    if (
      req.method === 'GET' &&
      !req.path.startsWith('/api') &&
      !req.path.startsWith('/uploads')
    ) {
      return res.sendFile('index.html', { root: DIST_DIR });
    }
    next();
  });
}

// Global error handler (including Multer size/format errors)
app.use((err, req, res, next) => {
  if (err?.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ error: 'Uploaded file exceeds the maximum allowed size (100 MB).' });
  }
  if (err) {
    return res.status(err.status || 400).json({ error: err.message || 'Server error' });
  }
  next();
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`NEEV CMS API listening on http://localhost:${PORT}`);
});
