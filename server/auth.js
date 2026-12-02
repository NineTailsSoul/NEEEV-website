import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { DATA_DIR, db, logActivity } from './db.js';

const COOKIE_NAME = 'neev_admin_session';
const SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

function getSessionSecret() {
  if (process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 24) {
    return process.env.SESSION_SECRET;
  }
  const secretPath = path.join(DATA_DIR, '.session-secret');
  if (fs.existsSync(secretPath)) {
    return fs.readFileSync(secretPath, 'utf8').trim();
  }
  const generated = crypto.randomBytes(32).toString('hex');
  fs.writeFileSync(secretPath, generated, { mode: 0o600 });
  return generated;
}

const SESSION_SECRET = getSessionSecret();

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, keyHex] = storedHash.split(':');
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}

function signToken(payload) {
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(body).digest('base64url');
  return `${body}.${sig}`;
}

function verifyToken(token) {
  if (!token || !token.includes('.')) return null;
  const [body, sig] = token.split('.');
  const expected = crypto.createHmac('sha256', SESSION_SECRET).update(body).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    if (!parsed.exp || Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function parseCookies(cookieHeader) {
  const out = {};
  if (!cookieHeader) return out;
  cookieHeader.split(';').forEach((part) => {
    const idx = part.indexOf('=');
    if (idx > -1) {
      const k = part.slice(0, idx).trim();
      const v = decodeURIComponent(part.slice(idx + 1).trim());
      out[k] = v;
    }
  });
  return out;
}

function setSessionCookie(res, admin) {
  const token = signToken({
    adminId: admin.id,
    email: admin.email,
    exp: Date.now() + SESSION_TTL_MS,
  });
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production' && process.env.COOKIE_SECURE === 'true',
    maxAge: SESSION_TTL_MS,
    path: '/',
  });
}

// Optional env-based admin bootstrap (if set in .env on the server)
export function ensureEnvAdmin() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password || password.length < 8) return;
  const existing = db.prepare('SELECT id FROM admins WHERE email = ?').get(email);
  if (!existing) {
    db.prepare('INSERT INTO admins (email, name, password_hash) VALUES (?, ?, ?)').run(
      email,
      process.env.ADMIN_NAME?.trim() || 'NEEV Administrator',
      hashPassword(password)
    );
  }
}

// Simple per-IP login rate limiter
const loginAttempts = new Map();
function checkRateLimit(ip) {
  const now = Date.now();
  const windowMs = 15 * 60 * 1000;
  const entry = loginAttempts.get(ip);
  if (!entry || now - entry.windowStart > windowMs) {
    loginAttempts.set(ip, { count: 1, windowStart: now });
    return true;
  }
  entry.count += 1;
  return entry.count <= 15;
}

export function requireAdmin(req, res, next) {
  const cookies = parseCookies(req.headers.cookie);
  const session = verifyToken(cookies[COOKIE_NAME]);
  if (!session) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  const admin = db
    .prepare('SELECT id, email, name, created_at FROM admins WHERE id = ?')
    .get(session.adminId);
  if (!admin) {
    return res.status(401).json({ error: 'Invalid or expired session' });
  }
  req.admin = admin;
  next();
}

export const authRouter = express.Router();

authRouter.get('/status', (req, res) => {
  const count = db.prepare('SELECT COUNT(*) AS count FROM admins').get().count;
  const cookies = parseCookies(req.headers.cookie);
  const session = verifyToken(cookies[COOKIE_NAME]);
  let admin = null;
  if (session) {
    admin = db
      .prepare('SELECT id, email, name, created_at FROM admins WHERE id = ?')
      .get(session.adminId) || null;
  }
  res.json({
    initialized: count > 0,
    authenticated: Boolean(admin),
    admin,
  });
});

// First-run initial administrator setup (permanently locked once an admin exists)
authRouter.post('/setup', (req, res) => {
  const count = db.prepare('SELECT COUNT(*) AS count FROM admins').get().count;
  if (count > 0) {
    return res.status(403).json({ error: 'Administrator account is already configured.' });
  }
  const email = String(req.body?.email || '').trim().toLowerCase();
  const name = String(req.body?.name || 'NEEV Administrator').trim();
  const password = String(req.body?.password || '');

  if (!email || !email.includes('@')) {
    return res.status(400).json({ error: 'Please enter a valid administrator email.' });
  }
  if (password.length < 8) {
    return res.status(400).json({ error: 'Password must be at least 8 characters long.' });
  }

  const resInsert = db
    .prepare('INSERT INTO admins (email, name, password_hash) VALUES (?, ?, ?)')
    .run(email, name, hashPassword(password));
  const admin = db
    .prepare('SELECT id, email, name, created_at FROM admins WHERE id = ?')
    .get(Number(resInsert.lastInsertRowid));

  setSessionCookie(res, admin);
  logActivity('setup', 'admin', admin.email, admin.email);
  res.status(201).json({ admin });
});

authRouter.post('/login', (req, res) => {
  if (!checkRateLimit(req.ip || 'local')) {
    return res.status(429).json({ error: 'Too many login attempts. Please wait a few minutes.' });
  }

  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const row = db.prepare('SELECT * FROM admins WHERE email = ?').get(email);
  if (!row || !verifyPassword(password, row.password_hash)) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  const admin = { id: row.id, email: row.email, name: row.name, created_at: row.created_at };
  setSessionCookie(res, admin);
  logActivity('login', 'admin', admin.email, admin.email);
  res.json({ admin });
});

authRouter.post('/logout', (req, res) => {
  res.clearCookie(COOKIE_NAME, { path: '/' });
  res.json({ ok: true });
});

authRouter.put('/profile', requireAdmin, (req, res) => {
  const name = String(req.body?.name || '').trim();
  const email = String(req.body?.email || '').trim().toLowerCase();
  if (!name || !email || !email.includes('@')) {
    return res.status(400).json({ error: 'Valid name and email are required.' });
  }
  const conflict = db
    .prepare('SELECT id FROM admins WHERE email = ? AND id != ?')
    .get(email, req.admin.id);
  if (conflict) {
    return res.status(409).json({ error: 'Email is already in use.' });
  }
  db.prepare('UPDATE admins SET name = ?, email = ? WHERE id = ?').run(name, email, req.admin.id);
  const updated = db
    .prepare('SELECT id, email, name, created_at FROM admins WHERE id = ?')
    .get(req.admin.id);
  setSessionCookie(res, updated);
  logActivity('update', 'admin', updated.email, updated.email);
  res.json({ admin: updated });
});

authRouter.put('/password', requireAdmin, (req, res) => {
  const currentPassword = String(req.body?.currentPassword || '');
  const newPassword = String(req.body?.newPassword || '');
  if (newPassword.length < 8) {
    return res.status(400).json({ error: 'New password must be at least 8 characters.' });
  }
  const row = db.prepare('SELECT * FROM admins WHERE id = ?').get(req.admin.id);
  if (!row || !verifyPassword(currentPassword, row.password_hash)) {
    return res.status(400).json({ error: 'Current password is incorrect.' });
  }
  db.prepare('UPDATE admins SET password_hash = ? WHERE id = ?').run(
    hashPassword(newPassword),
    req.admin.id
  );
  logActivity('password_change', 'admin', req.admin.email, req.admin.email);
  res.json({ ok: true });
});
