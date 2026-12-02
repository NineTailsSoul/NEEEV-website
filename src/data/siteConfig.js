/**
 * ============================================================================
 * NEEV ANNUAL FUNCTION — CENTRAL SITE CONFIGURATION
 * ============================================================================
 * Edit this file to customize school branding, event copy, section headings,
 * exhibition metadata, and gallery highlights without touching component code.
 *
 * NOTE: Copy marked with [Placeholder] is demonstration text meant to be
 * replaced with your official event details, dates, and descriptions.
 */

export const siteConfig = {
  school: {
    name: 'CM SHRI School',
    campus: 'Sector 11, Rohini, Delhi',
    shortBadge: 'CM SHRI // ROHINI-11',
    // Optional: set logoPath to '/images/school-logo.jpg' once you add your official logo file
    logoPath: null,
  },

  event: {
    name: 'NEEV',
    editionLabel: 'ANNUAL INNOVATION SHOWCASE // EDITABLE EDITION',
    // Replace with your official tagline or theme once finalized
    heroHeadline: ['Where Student Ideas', 'Become Working', 'Prototypes.'],
    heroSubheadline:
      '[Placeholder] An annual student technology, entrepreneurship, and problem-solving showcase presented by the young innovators of CM SHRI School, Sector 11, Rohini.',
    eventDate: '[Event Date Placeholder]',
    venue: '[School Auditorium / Exhibition Hall Placeholder]',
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
      '[Placeholder] NEEV is the flagship innovation exhibition at CM SHRI School, Sector 11, Rohini—bringing together student builders, researchers, and designers to demonstrate functional prototypes across software, hardware, sustainability, and civic innovation.',
    pillars: [
      {
        index: '01',
        title: 'Applied Problem-Solving',
        description:
          '[Placeholder] Projects start with real campus, neighbourhood, or global challenges and move from research to working demonstrations.',
      },
      {
        index: '02',
        title: 'Cross-Disciplinary Craft',
        description:
          '[Placeholder] Student teams combine coding, electronics, industrial design, and sustainable materials into tangible solutions.',
      },
      {
        index: '03',
        title: 'Young Entrepreneurship',
        description:
          '[Placeholder] Every booth presents a clear problem statement, scalable architecture, and measurable community or SDG alignment.',
      },
    ],
  },

  sections: {
    featured: {
      eyebrow: '02 // SPOTLIGHT PROTOTYPES',
      heading: 'Featured Innovations',
      subheading:
        'Selected demonstration builds highlighting depth of engineering, design clarity, and measurable impact.',
    },
    explore: {
      eyebrow: '03 // EXHIBITION INDEX',
      heading: 'Explore All Projects',
      subheading:
        'Filter by innovation track, search by keyword or team member, and open any card for full technical documentation.',
    },
    teams: {
      eyebrow: '04 // STUDENT BUILDERS',
      heading: 'Participating Teams',
      subheading:
        'The student cohorts behind the prototypes. Select any team to inspect their complete project dossier.',
    },
    gallery: {
      eyebrow: '05 // EXHIBITION HIGHLIGHTS',
      heading: 'Showcase & Lab Previews',
      subheading:
        '[Placeholder] Replace these demonstration visuals with live photography from prototype testing, booth setups, and NEEV event day.',
    },
  },

  gallery: [
    {
      id: 'gal-01',
      title: 'Main Exhibition Floor Concept',
      category: 'Showcase',
      caption: '[Placeholder] Central demonstration plinths and live prototype zones.',
      image: '/images/exhibition-hero.jpg',
      span: 'lg:col-span-2 lg:row-span-2',
    },
    {
      id: 'gal-02',
      title: 'Autonomous Navigation Rig',
      category: 'Hardware Lab',
      caption: '[Placeholder] LiDAR and obstacle-mapping test bench.',
      image: '/images/proj-robotics-rover.jpg',
      span: 'lg:col-span-1 lg:row-span-1',
    },
    {
      id: 'gal-03',
      title: 'Microgrid Telemetry Prototype',
      category: 'Green Tech',
      caption: '[Placeholder] Solar load-balancing demonstration hardware.',
      image: '/images/proj-green-solar.jpg',
      span: 'lg:col-span-1 lg:row-span-1',
    },
    {
      id: 'gal-04',
      title: 'Edge Vision & Diagnostics',
      category: 'AI & Software',
      caption: '[Placeholder] Real-time optical inference unit under calibration.',
      image: '/images/proj-ai-vision.jpg',
      span: 'lg:col-span-1 lg:row-span-1',
    },
    {
      id: 'gal-05',
      title: 'Tactile Accessibility Hardware',
      category: 'Social Impact',
      caption: '[Placeholder] Refreshable Braille learning interface prototype.',
      image: '/images/proj-braille-pad.jpg',
      span: 'lg:col-span-1 lg:row-span-1',
    },
  ],

  footer: {
    note: '[Placeholder] NEEV Student Innovation Showcase — Demonstration Build. All project data is managed locally in src/data/projects.js.',
    copyright: 'CM SHRI School, Sector 11, Rohini, Delhi',
  },
};
