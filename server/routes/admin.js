import express from 'express';
import { db, logActivity, parseJsonSafe, slugify } from '../db.js';
import { requireAdmin } from '../auth.js';
import { formatMemberRow, formatProjectRow, formatTeamRow } from './public.js';

export const adminRouter = express.Router();

adminRouter.use(requireAdmin);

function ensureUniqueSlug(table, desiredSlug, excludeId = null) {
  let candidate = slugify(desiredSlug);
  let suffix = 1;
  while (true) {
    const row = excludeId
      ? db.prepare(`SELECT id FROM ${table} WHERE slug = ? AND id != ?`).get(candidate, excludeId)
      : db.prepare(`SELECT id FROM ${table} WHERE slug = ?`).get(candidate);
    if (!row) return candidate;
    suffix += 1;
    candidate = `${slugify(desiredSlug)}-${suffix}`;
  }
}

// ---------------------------------------------------------------------------
// DASHBOARD OVERVIEW & ACTIVITY
// ---------------------------------------------------------------------------
adminRouter.get('/overview', (req, res) => {
  const totalProjects = db.prepare('SELECT COUNT(*) AS c FROM projects').get().c;
  const publishedProjects = db
    .prepare("SELECT COUNT(*) AS c FROM projects WHERE status = 'published' AND visibility = 'public'")
    .get().c;
  const draftProjects = db
    .prepare("SELECT COUNT(*) AS c FROM projects WHERE status = 'draft' OR visibility != 'public'")
    .get().c;
  const featuredProjects = db
    .prepare('SELECT COUNT(*) AS c FROM projects WHERE featured = 1')
    .get().c;
  const totalTeams = db.prepare('SELECT COUNT(*) AS c FROM teams').get().c;
  const totalMembers = db.prepare('SELECT COUNT(*) AS c FROM team_members').get().c;
  const totalPresentations = db
    .prepare("SELECT COUNT(*) AS c FROM media_files WHERE category = 'presentation'")
    .get().c;
  const totalImages = db
    .prepare("SELECT COUNT(*) AS c FROM media_files WHERE category = 'image'")
    .get().c;

  const categoryBreakdown = db
    .prepare('SELECT category, COUNT(*) AS count FROM projects GROUP BY category ORDER BY count DESC')
    .all();

  const recentActivity = db
    .prepare('SELECT * FROM activity_logs ORDER BY id DESC LIMIT 12')
    .all();

  const recentProjects = db
    .prepare('SELECT id, code, title, slug, category, status, visibility, featured, updated_at FROM projects ORDER BY updated_at DESC, id DESC LIMIT 5')
    .all();

  res.json({
    stats: {
      totalProjects,
      publishedProjects,
      draftProjects,
      featuredProjects,
      totalTeams,
      totalMembers,
      totalPresentations,
      totalImages,
    },
    categoryBreakdown,
    recentActivity,
    recentProjects,
  });
});

// ---------------------------------------------------------------------------
// PROJECTS CRUD & REORDER
// ---------------------------------------------------------------------------
adminRouter.get('/projects', (req, res) => {
  const members = db.prepare('SELECT * FROM team_members ORDER BY is_leader DESC, sort_order ASC').all().map(formatMemberRow);
  const membersById = new Map(members.map((m) => [m.id, m]));
  const membersByTeamId = new Map();
  members.forEach((m) => {
    if (!m.teamId) return;
    if (!membersByTeamId.has(m.teamId)) membersByTeamId.set(m.teamId, []);
    membersByTeamId.get(m.teamId).push(m);
  });

  const presRows = db
    .prepare("SELECT * FROM media_files WHERE category = 'presentation' AND project_id IS NOT NULL ORDER BY uploaded_at DESC")
    .all();
  const presentationsByProject = new Map();
  presRows.forEach((p) => {
    if (!presentationsByProject.has(p.project_id)) presentationsByProject.set(p.project_id, []);
    presentationsByProject.get(p.project_id).push({
      id: p.id,
      originalName: p.original_name,
      extension: p.extension,
      sizeBytes: p.size_bytes,
      url: p.url,
      published: Boolean(p.published),
      downloadUrl: `/api/media/${p.id}/download`,
      previewUrl: p.extension === '.pdf' ? `/api/media/${p.id}/download?inline=1` : null,
      uploadedAt: p.uploaded_at,
    });
  });

  const rows = db.prepare('SELECT * FROM projects ORDER BY sort_order ASC, id ASC').all();
  res.json({
    projects: rows.map((r) => formatProjectRow(r, membersById, membersByTeamId, presentationsByProject)),
  });
});

adminRouter.post('/projects', (req, res) => {
  const b = req.body || {};
  const title = String(b.title || '').trim();
  if (!title) {
    return res.status(400).json({ error: 'Project title is required.' });
  }

  const maxSort = db.prepare('SELECT COALESCE(MAX(sort_order), -1) AS m FROM projects').get().m;
  const nextCount = db.prepare('SELECT COUNT(*) AS c FROM projects').get().c + 1;
  const code = String(b.code || `NEEV-${String(nextCount).padStart(2, '0')}`).trim();
  const slug = ensureUniqueSlug('projects', b.slug || title);

  let teamName = String(b.teamName || '').trim();
  const teamId = b.teamId ? Number(b.teamId) : null;
  if (teamId && !teamName) {
    const teamRow = db.prepare('SELECT name FROM teams WHERE id = ?').get(teamId);
    if (teamRow) teamName = teamRow.name;
  }

  const insert = db
    .prepare(
      `INSERT INTO projects (
        code, slug, title, tagline, category, tags_json, team_id, team_name,
        featured, status, visibility, sort_order, accent, booth,
        objectives, problem_statement, proposed_solution, description,
        key_features_json, outcomes, achievements, future_scope,
        tech_stack_json, sdgs_json, cover_image, gallery_images_json,
        video_url, links_json, member_ids_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      code,
      slug,
      title,
      String(b.tagline || ''),
      String(b.category || 'AI & Software'),
      JSON.stringify(Array.isArray(b.tags) ? b.tags : []),
      teamId,
      teamName,
      b.featured ? 1 : 0,
      b.status === 'draft' ? 'draft' : 'published',
      b.visibility === 'hidden' ? 'hidden' : 'public',
      b.sortOrder !== undefined ? Number(b.sortOrder) : maxSort + 1,
      b.accent === 'lime' ? 'lime' : 'orange',
      String(b.booth || ''),
      String(b.objectives || ''),
      String(b.problemStatement || ''),
      String(b.proposedSolution || ''),
      String(b.description || ''),
      JSON.stringify(Array.isArray(b.keyFeatures) ? b.keyFeatures : []),
      String(b.outcomes || ''),
      String(b.achievements || ''),
      String(b.futureScope || ''),
      JSON.stringify(Array.isArray(b.techStack) ? b.techStack : []),
      JSON.stringify(Array.isArray(b.sdgs) ? b.sdgs : []),
      String(b.coverImage || '/images/exhibition-hero.jpg'),
      JSON.stringify(Array.isArray(b.galleryImages) ? b.galleryImages : []),
      String(b.videoUrl || ''),
      JSON.stringify(b.links || {}),
      JSON.stringify(Array.isArray(b.memberIds) ? b.memberIds.map(Number) : [])
    );

  const created = db.prepare('SELECT * FROM projects WHERE id = ?').get(Number(insert.lastInsertRowid));
  logActivity('create', 'project', created.title, req.admin.email);
  res.status(201).json({ project: formatProjectRow(created) });
});

adminRouter.put('/projects/reorder', (req, res) => {
  const orderedIds = Array.isArray(req.body?.orderedIds) ? req.body.orderedIds : [];
  const stmt = db.prepare("UPDATE projects SET sort_order = ?, updated_at = datetime('now') WHERE id = ?");
  orderedIds.forEach((id, idx) => stmt.run(idx, Number(id)));
  logActivity('reorder', 'project', `${orderedIds.length} projects`, req.admin.email);
  res.json({ ok: true });
});

adminRouter.put('/projects/:id', (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM projects WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Project not found.' });

  const b = req.body || {};
  const title = b.title !== undefined ? String(b.title).trim() : existing.title;
  if (!title) return res.status(400).json({ error: 'Project title cannot be empty.' });

  const slug =
    b.slug !== undefined
      ? ensureUniqueSlug('projects', b.slug || title, id)
      : existing.slug;

  const teamId =
    b.teamId === undefined ? existing.team_id : b.teamId ? Number(b.teamId) : null;
  let teamName = b.teamName !== undefined ? String(b.teamName).trim() : existing.team_name;
  if (teamId && b.teamName === undefined) {
    const teamRow = db.prepare('SELECT name FROM teams WHERE id = ?').get(teamId);
    if (teamRow) teamName = teamRow.name;
  }

  db.prepare(
    `UPDATE projects SET
      code = ?, slug = ?, title = ?, tagline = ?, category = ?, tags_json = ?,
      team_id = ?, team_name = ?, featured = ?, status = ?, visibility = ?,
      sort_order = ?, accent = ?, booth = ?, objectives = ?, problem_statement = ?,
      proposed_solution = ?, description = ?, key_features_json = ?, outcomes = ?,
      achievements = ?, future_scope = ?, tech_stack_json = ?, sdgs_json = ?,
      cover_image = ?, gallery_images_json = ?, video_url = ?, links_json = ?,
      member_ids_json = ?, updated_at = datetime('now')
     WHERE id = ?`
  ).run(
    b.code !== undefined ? String(b.code).trim() : existing.code,
    slug,
    title,
    b.tagline !== undefined ? String(b.tagline) : existing.tagline,
    b.category !== undefined ? String(b.category) : existing.category,
    b.tags !== undefined ? JSON.stringify(b.tags) : existing.tags_json,
    teamId,
    teamName,
    b.featured !== undefined ? (b.featured ? 1 : 0) : existing.featured,
    b.status !== undefined ? (b.status === 'draft' ? 'draft' : 'published') : existing.status,
    b.visibility !== undefined
      ? b.visibility === 'hidden'
        ? 'hidden'
        : 'public'
      : existing.visibility,
    b.sortOrder !== undefined ? Number(b.sortOrder) : existing.sort_order,
    b.accent !== undefined ? (b.accent === 'lime' ? 'lime' : 'orange') : existing.accent,
    b.booth !== undefined ? String(b.booth) : existing.booth,
    b.objectives !== undefined ? String(b.objectives) : existing.objectives,
    b.problemStatement !== undefined ? String(b.problemStatement) : existing.problem_statement,
    b.proposedSolution !== undefined ? String(b.proposedSolution) : existing.proposed_solution,
    b.description !== undefined ? String(b.description) : existing.description,
    b.keyFeatures !== undefined ? JSON.stringify(b.keyFeatures) : existing.key_features_json,
    b.outcomes !== undefined ? String(b.outcomes) : existing.outcomes,
    b.achievements !== undefined ? String(b.achievements) : existing.achievements,
    b.futureScope !== undefined ? String(b.futureScope) : existing.future_scope,
    b.techStack !== undefined ? JSON.stringify(b.techStack) : existing.tech_stack_json,
    b.sdgs !== undefined ? JSON.stringify(b.sdgs) : existing.sdgs_json,
    b.coverImage !== undefined ? String(b.coverImage) : existing.cover_image,
    b.galleryImages !== undefined ? JSON.stringify(b.galleryImages) : existing.gallery_images_json,
    b.videoUrl !== undefined ? String(b.videoUrl) : existing.video_url,
    b.links !== undefined ? JSON.stringify(b.links) : existing.links_json,
    b.memberIds !== undefined
      ? JSON.stringify(b.memberIds.map(Number))
      : existing.member_ids_json,
    id
  );

  const updated = db.prepare('SELECT * FROM projects WHERE id = ?').get(id);
  logActivity('update', 'project', updated.title, req.admin.email);
  res.json({ project: formatProjectRow(updated) });
});

adminRouter.delete('/projects/:id', (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM projects WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Project not found.' });
  db.prepare('DELETE FROM projects WHERE id = ?').run(id);
  logActivity('delete', 'project', existing.title, req.admin.email);
  res.json({ ok: true });
});

// ---------------------------------------------------------------------------
// TEAMS CRUD & REORDER
// ---------------------------------------------------------------------------
adminRouter.get('/teams', (req, res) => {
  const rows = db.prepare('SELECT * FROM teams ORDER BY sort_order ASC, id ASC').all();
  res.json({ teams: rows.map(formatTeamRow) });
});

adminRouter.post('/teams', (req, res) => {
  const b = req.body || {};
  const name = String(b.name || '').trim();
  if (!name) return res.status(400).json({ error: 'Team name is required.' });
  const maxSort = db.prepare('SELECT COALESCE(MAX(sort_order), -1) AS m FROM teams').get().m;
  const slug = ensureUniqueSlug('teams', b.slug || name);

  const insert = db
    .prepare(
      `INSERT INTO teams (name, slug, booth, description, lead_name, contact_email, social_links_json, sort_order, published)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      name,
      slug,
      String(b.booth || ''),
      String(b.description || ''),
      String(b.leadName || ''),
      String(b.contactEmail || ''),
      JSON.stringify(b.socialLinks || {}),
      b.sortOrder !== undefined ? Number(b.sortOrder) : maxSort + 1,
      b.published === false ? 0 : 1
    );

  const created = db.prepare('SELECT * FROM teams WHERE id = ?').get(Number(insert.lastInsertRowid));
  logActivity('create', 'team', created.name, req.admin.email);
  res.status(201).json({ team: formatTeamRow(created) });
});

adminRouter.put('/teams/reorder', (req, res) => {
  const orderedIds = Array.isArray(req.body?.orderedIds) ? req.body.orderedIds : [];
  const stmt = db.prepare("UPDATE teams SET sort_order = ?, updated_at = datetime('now') WHERE id = ?");
  orderedIds.forEach((id, idx) => stmt.run(idx, Number(id)));
  logActivity('reorder', 'team', `${orderedIds.length} teams`, req.admin.email);
  res.json({ ok: true });
});

adminRouter.put('/teams/:id', (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM teams WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Team not found.' });
  const b = req.body || {};
  const name = b.name !== undefined ? String(b.name).trim() : existing.name;
  if (!name) return res.status(400).json({ error: 'Team name cannot be empty.' });
  const slug = b.slug !== undefined ? ensureUniqueSlug('teams', b.slug || name, id) : existing.slug;

  db.prepare(
    `UPDATE teams SET
      name = ?, slug = ?, booth = ?, description = ?, lead_name = ?,
      contact_email = ?, social_links_json = ?, sort_order = ?, published = ?,
      updated_at = datetime('now')
     WHERE id = ?`
  ).run(
    name,
    slug,
    b.booth !== undefined ? String(b.booth) : existing.booth,
    b.description !== undefined ? String(b.description) : existing.description,
    b.leadName !== undefined ? String(b.leadName) : existing.lead_name,
    b.contactEmail !== undefined ? String(b.contactEmail) : existing.contact_email,
    b.socialLinks !== undefined ? JSON.stringify(b.socialLinks) : existing.social_links_json,
    b.sortOrder !== undefined ? Number(b.sortOrder) : existing.sort_order,
    b.published !== undefined ? (b.published ? 1 : 0) : existing.published,
    id
  );

  // Sync team_name onto linked projects when team is renamed
  if (name !== existing.name) {
    db.prepare('UPDATE projects SET team_name = ? WHERE team_id = ?').run(name, id);
  }

  const updated = db.prepare('SELECT * FROM teams WHERE id = ?').get(id);
  logActivity('update', 'team', updated.name, req.admin.email);
  res.json({ team: formatTeamRow(updated) });
});

adminRouter.delete('/teams/:id', (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM teams WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Team not found.' });
  db.prepare('DELETE FROM teams WHERE id = ?').run(id);
  logActivity('delete', 'team', existing.name, req.admin.email);
  res.json({ ok: true });
});

// ---------------------------------------------------------------------------
// TEAM MEMBERS CRUD & REORDER
// ---------------------------------------------------------------------------
adminRouter.get('/members', (req, res) => {
  const rows = db
    .prepare('SELECT * FROM team_members ORDER BY is_leader DESC, sort_order ASC, id ASC')
    .all();
  res.json({ members: rows.map(formatMemberRow) });
});

adminRouter.post('/members', (req, res) => {
  const b = req.body || {};
  const name = String(b.name || '').trim();
  if (!name) return res.status(400).json({ error: 'Member name is required.' });
  const maxSort = db.prepare('SELECT COALESCE(MAX(sort_order), -1) AS m FROM team_members').get().m;

  const insert = db
    .prepare(
      `INSERT INTO team_members (
        team_id, name, role, designation, bio, avatar_url,
        is_leader, social_links_json, contact, sort_order, published
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      b.teamId ? Number(b.teamId) : null,
      name,
      String(b.role || ''),
      String(b.designation || ''),
      String(b.bio || ''),
      String(b.avatarUrl || ''),
      b.isLeader ? 1 : 0,
      JSON.stringify(b.socialLinks || {}),
      String(b.contact || ''),
      b.sortOrder !== undefined ? Number(b.sortOrder) : maxSort + 1,
      b.published === false ? 0 : 1
    );

  const created = db
    .prepare('SELECT * FROM team_members WHERE id = ?')
    .get(Number(insert.lastInsertRowid));
  logActivity('create', 'member', created.name, req.admin.email);
  res.status(201).json({ member: formatMemberRow(created) });
});

adminRouter.put('/members/reorder', (req, res) => {
  const orderedIds = Array.isArray(req.body?.orderedIds) ? req.body.orderedIds : [];
  const stmt = db.prepare(
    "UPDATE team_members SET sort_order = ?, updated_at = datetime('now') WHERE id = ?"
  );
  orderedIds.forEach((id, idx) => stmt.run(idx, Number(id)));
  logActivity('reorder', 'member', `${orderedIds.length} members`, req.admin.email);
  res.json({ ok: true });
});

adminRouter.put('/members/:id', (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM team_members WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Member not found.' });
  const b = req.body || {};
  const name = b.name !== undefined ? String(b.name).trim() : existing.name;
  if (!name) return res.status(400).json({ error: 'Member name cannot be empty.' });

  db.prepare(
    `UPDATE team_members SET
      team_id = ?, name = ?, role = ?, designation = ?, bio = ?,
      avatar_url = ?, is_leader = ?, social_links_json = ?, contact = ?,
      sort_order = ?, published = ?, updated_at = datetime('now')
     WHERE id = ?`
  ).run(
    b.teamId === undefined ? existing.team_id : b.teamId ? Number(b.teamId) : null,
    name,
    b.role !== undefined ? String(b.role) : existing.role,
    b.designation !== undefined ? String(b.designation) : existing.designation,
    b.bio !== undefined ? String(b.bio) : existing.bio,
    b.avatarUrl !== undefined ? String(b.avatarUrl) : existing.avatar_url,
    b.isLeader !== undefined ? (b.isLeader ? 1 : 0) : existing.is_leader,
    b.socialLinks !== undefined ? JSON.stringify(b.socialLinks) : existing.social_links_json,
    b.contact !== undefined ? String(b.contact) : existing.contact,
    b.sortOrder !== undefined ? Number(b.sortOrder) : existing.sort_order,
    b.published !== undefined ? (b.published ? 1 : 0) : existing.published,
    id
  );

  const updated = db.prepare('SELECT * FROM team_members WHERE id = ?').get(id);
  logActivity('update', 'member', updated.name, req.admin.email);
  res.json({ member: formatMemberRow(updated) });
});

adminRouter.delete('/members/:id', (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM team_members WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Member not found.' });
  db.prepare('DELETE FROM team_members WHERE id = ?').run(id);
  logActivity('delete', 'member', existing.name, req.admin.email);
  res.json({ ok: true });
});

// ---------------------------------------------------------------------------
// WEBSITE CONTENT MANAGEMENT (Atomic per-section updates)
// ---------------------------------------------------------------------------
adminRouter.get('/content', (req, res) => {
  const rows = db.prepare('SELECT key, value_json, updated_at FROM site_content').all();
  const content = {};
  rows.forEach((r) => {
    content[r.key] = parseJsonSafe(r.value_json, null);
  });
  res.json({ content });
});

adminRouter.put('/content/:key', (req, res) => {
  const key = String(req.params.key || '').trim();
  const allowedKeys = new Set([
    'school',
    'event',
    'navigation',
    'about',
    'sections',
    'gallery',
    'footer',
    'categories',
    'stats',
    'announcements',
    'faqs',
    'contact',
  ]);
  if (!allowedKeys.has(key)) {
    return res.status(400).json({ error: `Unsupported content section "${key}".` });
  }
  const value = req.body?.value;
  if (value === undefined) {
    return res.status(400).json({ error: 'Missing content value payload.' });
  }
  db.prepare(
    `INSERT INTO site_content (key, value_json, updated_at)
     VALUES (?, ?, datetime('now'))
     ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_at = datetime('now')`
  ).run(key, JSON.stringify(value));

  logActivity('update', 'content', key, req.admin.email);
  res.json({ key, value });
});
