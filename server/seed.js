import fs from 'node:fs';
import path from 'node:path';
import { UPLOADS_DIR, db, slugify } from './db.js';
import { siteConfig } from '../src/data/siteConfig.js';
import { projects, PROJECT_CATEGORIES } from '../src/data/projects.js';

export function seedInitialData() {
  const contentCount = db.prepare('SELECT COUNT(*) AS count FROM site_content').get().count;

  if (contentCount === 0) {
    const initialSections = {
      school: siteConfig.school,
      event: siteConfig.event,
      navigation: siteConfig.navigation.map((item) => ({ ...item, visible: true })),
      about: siteConfig.about,
      sections: {
        ...siteConfig.sections,
        faqs: {
          eyebrow: '06 // VISITOR GUIDE',
          heading: 'Frequently Asked Questions',
          subheading: 'Helpful event information for visitors, parents, students, and judges.',
        },
      },
      gallery: siteConfig.gallery.map((g, idx) => ({
        ...g,
        published: true,
        sortOrder: idx,
      })),
      footer: siteConfig.footer,
      categories: PROJECT_CATEGORIES.filter((c) => c !== 'All'),
      stats: {
        useAutoCounts: true,
        customStats: [],
      },
      announcements: [],
      faqs: [],
      contact: {
        email: '',
        phone: '',
        address: `${siteConfig.school.name}, ${siteConfig.school.campus}`,
        importantLinks: [],
      },
    };

    const insertContent = db.prepare(
      'INSERT OR IGNORE INTO site_content (key, value_json) VALUES (?, ?)'
    );
    for (const [key, value] of Object.entries(initialSections)) {
      insertContent.run(key, JSON.stringify(value));
    }
  }

  const projectCount = db.prepare('SELECT COUNT(*) AS count FROM projects').get().count;
  if (projectCount === 0) {
    const insertTeam = db.prepare(`
      INSERT INTO teams (name, slug, booth, description, lead_name, sort_order, published)
      VALUES (?, ?, ?, ?, ?, ?, 1)
    `);
    const insertMember = db.prepare(`
      INSERT INTO team_members (team_id, name, role, designation, is_leader, sort_order, published)
      VALUES (?, ?, ?, ?, ?, ?, 1)
    `);
    const insertProject = db.prepare(`
      INSERT INTO projects (
        code, slug, title, tagline, category, tags_json, team_id, team_name,
        featured, status, visibility, sort_order, accent, booth,
        objectives, problem_statement, proposed_solution, description,
        key_features_json, outcomes, achievements, future_scope,
        tech_stack_json, sdgs_json, cover_image, gallery_images_json,
        video_url, links_json, member_ids_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'published', 'public', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const insertMedia = db.prepare(`
      INSERT INTO media_files (
        original_name, stored_name, mime_type, extension, category,
        size_bytes, url, project_id, published
      ) VALUES (?, ?, ?, ?, 'presentation', ?, ?, ?, 1)
    `);

    projects.forEach((p, idx) => {
      const teamSlug = slugify(p.teamName);
      const leadMember = p.members.find((m) => m.isLeader) || p.members[0];
      const teamRes = insertTeam.run(
        p.teamName,
        teamSlug,
        p.booth || '',
        `Student innovation team behind ${p.title}.`,
        leadMember?.name || '',
        idx
      );
      const teamId = Number(teamRes.lastInsertRowid);

      const memberIds = p.members.map((m, mIdx) => {
        const memRes = insertMember.run(
          teamId,
          m.name,
          m.role || '',
          m.designation || (mIdx === 0 ? 'Team Lead' : 'Team Member'),
          m.isLeader ? 1 : 0,
          mIdx
        );
        return Number(memRes.lastInsertRowid);
      });

      const projRes = insertProject.run(
        p.code,
        p.slug,
        p.title,
        p.tagline,
        p.category,
        JSON.stringify(p.tags || p.techStack.slice(0, 3)),
        teamId,
        p.teamName,
        p.featured ? 1 : 0,
        idx,
        p.accent || 'orange',
        p.booth || '',
        p.objectives || '',
        p.problemStatement,
        p.proposedSolution,
        p.description,
        JSON.stringify(p.keyFeatures || []),
        p.outcomes || '',
        p.achievements || '',
        p.futureScope || '',
        JSON.stringify(p.techStack || []),
        JSON.stringify(p.sdgs || []),
        p.coverImage || '',
        JSON.stringify(p.galleryImages || []),
        p.videoUrl || '',
        JSON.stringify(p.links || {}),
        JSON.stringify(memberIds)
      );
      const projectId = Number(projRes.lastInsertRowid);

      if (p.presentationFile) {
        const diskPath = path.join(
          UPLOADS_DIR,
          'presentations',
          p.presentationFile.storedName
        );
        if (fs.existsSync(diskPath)) {
          const stat = fs.statSync(diskPath);
          insertMedia.run(
            p.presentationFile.originalName,
            p.presentationFile.storedName,
            p.presentationFile.mimeType,
            p.presentationFile.extension,
            stat.size,
            `/uploads/presentations/${p.presentationFile.storedName}`,
            projectId
          );
        }
      }
    });
  }
}
