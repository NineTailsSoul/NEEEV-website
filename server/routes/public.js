import express from 'express';
import { db, parseJsonSafe } from '../db.js';

export const publicRouter = express.Router();

export function formatMemberRow(row) {
  return {
    id: row.id,
    teamId: row.team_id,
    name: row.name,
    role: row.role || '',
    designation: row.designation || '',
    bio: row.bio || '',
    avatarUrl: row.avatar_url || '',
    isLeader: Boolean(row.is_leader),
    socialLinks: parseJsonSafe(row.social_links_json, {}),
    contact: row.contact || '',
    sortOrder: row.sort_order,
    published: Boolean(row.published),
  };
}

export function formatTeamRow(row) {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    booth: row.booth || '',
    description: row.description || '',
    leadName: row.lead_name || '',
    contactEmail: row.contact_email || '',
    socialLinks: parseJsonSafe(row.social_links_json, {}),
    sortOrder: row.sort_order,
    published: Boolean(row.published),
  };
}

export function formatProjectRow(row, membersById = new Map(), membersByTeamId = new Map(), presentationsByProject = new Map()) {
  const memberIds = parseJsonSafe(row.member_ids_json, []);
  let assignedMembers = memberIds
    .map((id) => membersById.get(id))
    .filter(Boolean);

  if (assignedMembers.length === 0 && row.team_id && membersByTeamId.has(row.team_id)) {
    assignedMembers = membersByTeamId.get(row.team_id);
  }

  return {
    id: row.id,
    code: row.code,
    slug: row.slug,
    title: row.title,
    tagline: row.tagline || '',
    category: row.category,
    tags: parseJsonSafe(row.tags_json, []),
    teamId: row.team_id,
    teamName: row.team_name || '',
    featured: Boolean(row.featured),
    status: row.status,
    visibility: row.visibility,
    sortOrder: row.sort_order,
    accent: row.accent || 'orange',
    booth: row.booth || '',
    objectives: row.objectives || '',
    problemStatement: row.problem_statement || '',
    proposedSolution: row.proposed_solution || '',
    description: row.description || '',
    keyFeatures: parseJsonSafe(row.key_features_json, []),
    outcomes: row.outcomes || '',
    achievements: row.achievements || '',
    futureScope: row.future_scope || '',
    techStack: parseJsonSafe(row.tech_stack_json, []),
    sdgs: parseJsonSafe(row.sdgs_json, []),
    coverImage: row.cover_image || '/images/exhibition-hero.jpg',
    galleryImages: parseJsonSafe(row.gallery_images_json, []),
    videoUrl: row.video_url || '',
    links: parseJsonSafe(row.links_json, {}),
    memberIds,
    members: assignedMembers,
    presentations: presentationsByProject.get(row.id) || [],
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

publicRouter.get('/bootstrap', (req, res) => {
  const contentRows = db.prepare('SELECT key, value_json FROM site_content').all();
  const content = {};
  contentRows.forEach((r) => {
    content[r.key] = parseJsonSafe(r.value_json, null);
  });

  // Filter published items within content collections
  if (Array.isArray(content.navigation)) {
    content.navigation = content.navigation.filter((n) => n.visible !== false);
  }
  if (Array.isArray(content.gallery)) {
    content.gallery = content.gallery
      .filter((g) => g.published !== false)
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  }
  if (Array.isArray(content.faqs)) {
    content.faqs = content.faqs
      .filter((f) => f.published !== false)
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  }
  if (Array.isArray(content.announcements)) {
    content.announcements = content.announcements.filter((a) => a.active === true);
  }

  const teamRows = db
    .prepare('SELECT * FROM teams WHERE published = 1 ORDER BY sort_order ASC, id ASC')
    .all();
  const teams = teamRows.map(formatTeamRow);

  const memberRows = db
    .prepare('SELECT * FROM team_members WHERE published = 1 ORDER BY is_leader DESC, sort_order ASC, id ASC')
    .all();
  const members = memberRows.map(formatMemberRow);

  const membersById = new Map(members.map((m) => [m.id, m]));
  const membersByTeamId = new Map();
  members.forEach((m) => {
    if (!m.teamId) return;
    if (!membersByTeamId.has(m.teamId)) membersByTeamId.set(m.teamId, []);
    membersByTeamId.get(m.teamId).push(m);
  });

  const presRows = db
    .prepare(
      "SELECT * FROM media_files WHERE category = 'presentation' AND published = 1 AND project_id IS NOT NULL ORDER BY uploaded_at DESC"
    )
    .all();
  const presentationsByProject = new Map();
  presRows.forEach((p) => {
    if (!presentationsByProject.has(p.project_id)) {
      presentationsByProject.set(p.project_id, []);
    }
    presentationsByProject.get(p.project_id).push({
      id: p.id,
      originalName: p.original_name,
      extension: p.extension,
      sizeBytes: p.size_bytes,
      url: p.url,
      downloadUrl: `/api/media/${p.id}/download`,
      previewUrl: p.extension === '.pdf' ? `/api/media/${p.id}/download?inline=1` : null,
      uploadedAt: p.uploaded_at,
    });
  });

  const projectRows = db
    .prepare(
      "SELECT * FROM projects WHERE status = 'published' AND visibility = 'public' ORDER BY sort_order ASC, id ASC"
    )
    .all();
  const projects = projectRows.map((row) =>
    formatProjectRow(row, membersById, membersByTeamId, presentationsByProject)
  );

  res.json({
    content,
    teams,
    members,
    projects,
  });
});
