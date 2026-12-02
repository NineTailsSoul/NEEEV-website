# NEEV Annual Function — Project Showcase & CMS

Full-stack React + Vite + Express + SQLite showcase and content management system built for **CM SHRI School, Sector 11, Rohini, Delhi**.

## Quick Start

```bash
npm install
npm run dev
```

This runs both:
- **CMS API & SQLite Database** (`http://localhost:3001`)
- **Frontend Showcase & Admin Panel** (`http://localhost:5173`)

For local Wi-Fi phone preview:

```bash
npm run dev:host
```

For production build + single-server run:

```bash
npm run build
npm start
```

## Accessing the Admin Panel

1. Open `/admin` (or click **Admin** in the footer).
2. On first launch, create your initial administrator email and password (stored with salted `scrypt` hashing in `server/data/neev.db`, protected by `HttpOnly` signed session cookies).
3. Alternatively, copy `.env.example` to `.env` to configure `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `SESSION_SECRET`.

## CMS Capabilities

- **Dashboard Overview (`/admin`):** Live project, team, member, presentation, and activity statistics.
- **Projects (`/admin/projects`):** Full CRUD, featured toggle, publish/draft/hidden states, drag/arrow ordering, team & member assignment, cover/gallery image uploads, video & external links, and PPT/PPTX/PDF presentation attachments.
- **Teams & Members (`/admin/teams`):** Manage teams, leaders, profile photos, roles, designations, bios, reorder, and publish/hide profiles.
- **Website Content (`/admin/content`):** Edit school branding, hero headlines, About pillars, section headings, statistics counters, navigation items, footer, contact info, announcements, FAQs, and gallery highlights.
- **Media & Presentations (`/admin/media`):** Upload, validate (JPG/PNG/WEBP/GIF up to 10 MB; PDF/PPT/PPTX up to 35 MB), preview PDFs/images, replace files, associate with projects, or delete.
