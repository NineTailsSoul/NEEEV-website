/**
 * ============================================================================
 * NEEV ANNUAL FUNCTION — CENTRAL SITE CONFIGURATION
 * ============================================================================
 * Default configuration seeded into SQLite on initial launch.
 * Once running, every section below can be edited live via /admin/content.
 */

export const siteConfig = {
  school: {
    name: 'CM SHRI School',
    campus: 'Sector 11, Rohini, Delhi',
    shortBadge: 'CM SHRI // ROHINI-11',
    logoPath: null,
  },

  event: {
    name: 'NEEV',
    editionLabel: 'ANNUAL INNOVATION & ENTREPRENEURSHIP SHOWCASE',
    heroHeadline: ['Where Student Ideas', 'Become Working', 'Ventures.'],
    heroSubheadline:
      'Explore student-founded startups, engineering prototypes, and sustainability ventures built by the young innovators of CM SHRI School, Sector 11, Rohini.',
    eventDate: 'NEEV Annual Function',
    venue: 'CM SHRI School, Sector 11, Rohini',
    ctaPrimary: 'Explore Projects',
    ctaSecondary: 'Meet the Teams',
    heroVisual: '/images/exhibition-hero.jpg',
  },

  navigation: [
    { label: 'About', href: '#about' },
    { label: 'Featured', href: '#featured' },
    { label: 'Projects', href: '#projects' },
    { label: 'Teams', href: '#teams' },
    { label: 'Gallery', href: '#gallery' },
  ],

  about: {
    eyebrow: '01 // ABOUT THE SHOWCASE',
    heading: 'Built by students. Engineered for real-world impact.',
    description:
      'NEEV at CM SHRI School, Sector 11, Rohini brings together student entrepreneurs, engineers, and designers presenting validated prototypes—from modular agritech rovers and AI developer tools to clean-air purifiers, local skill platforms, and zero-waste eco-ventures.',
    pillars: [
      {
        index: '01',
        title: 'Applied Problem-Solving',
        description:
          'Teams tackle urgent real-world challenges across Delhi-NCR—from agricultural stubble & air pollution to local employment and sustainable school stationery.',
      },
      {
        index: '02',
        title: 'Cross-Disciplinary Craft',
        description:
          'Students combine robotics, computer vision, desktop software, filtration hardware, and eco-craftsmanship with lean ₹20,000 startup execution models.',
      },
      {
        index: '03',
        title: 'Young Entrepreneurship',
        description:
          'Every venture is backed by clear unit economics, market validation surveys, modular roadmaps, and direct alignment with UN Sustainable Development Goals.',
      },
    ],
  },

  sections: {
    featured: {
      eyebrow: '02 // SPOTLIGHT VENTURES',
      heading: 'Featured Innovations',
      subheading:
        'Spotlighted student startups demonstrating robotics, AI automation, and accessible clean-air engineering.',
    },
    explore: {
      eyebrow: '03 // EXHIBITION INDEX',
      heading: 'Explore All Projects',
      subheading:
        'Filter by track, search teams or student founders, and open any venture to inspect its full dossier and presentation deck.',
    },
    teams: {
      eyebrow: '04 // STUDENT FOUNDERS',
      heading: 'Participating Teams',
      subheading:
        'Meet the student CEOs, engineers, designers, and researchers behind every NEEV venture.',
    },
    gallery: {
      eyebrow: '05 // EXHIBITION HIGHLIGHTS',
      heading: 'Showcase & Prototype Visuals',
      subheading:
        'Visual highlights across our robotics, AI software, clean-tech, and sustainable craft tracks.',
    },
  },

  gallery: [
    {
      id: 'gal-01',
      title: 'Scam Shield — Hindi-First AI Call Protector',
      category: 'AI & Software',
      caption: 'Pre-call risk warnings and real-time simple Hindi fraud alerts with zero call recording.',
      image: '/images/scam-shield-cover.jpg',
      span: 'lg:col-span-2 lg:row-span-2',
    },
    {
      id: 'gal-02',
      title: 'DHARA360 — Soil Scanner & Agri-Rover',
      category: 'Hardware & Robotics',
      caption: 'Detachable 3-prong handheld soil probe paired with a solar-hybrid selective rover.',
      image: '/images/dhara360-cover.jpg',
      span: 'lg:col-span-1 lg:row-span-1',
    },
    {
      id: 'gal-03',
      title: 'SixGen — Youth Innovation Ecosystem',
      category: 'AI & Software',
      caption: '6 unified startup pillars guarded by timestamped Smart Digital NDAs.',
      image: '/images/sixgen-cover.jpg',
      span: 'lg:col-span-1 lg:row-span-1',
    },
    {
      id: 'gal-04',
      title: 'GLORA — Modular Agri-Rover Concept',
      category: 'Hardware & Robotics',
      caption: 'One affordable modular rover platform for WeedX, SoilBot, and SpraySmart.',
      image: '/images/proj-robotics-rover.jpg',
      span: 'lg:col-span-1 lg:row-span-1',
    },
    {
      id: 'gal-05',
      title: 'MadSkill — Record Once, Teach Any AI',
      category: 'AI & Software',
      caption: 'Desktop HUD turning workflows into reusable SKILL.md instruction files.',
      image: '/images/proj-ai-vision.jpg',
      span: 'lg:col-span-1 lg:row-span-1',
    },
  ],

  footer: {
    note: 'NEEV Annual Function Innovation & Entrepreneurship Showcase — Managed via NEEV CMS.',
    copyright: 'CM SHRI School, Sector 11, Rohini, Delhi',
  },
};
