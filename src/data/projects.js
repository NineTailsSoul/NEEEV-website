/**
 * ============================================================================
 * NEEV ANNUAL FUNCTION — STUDENT PROJECTS & PRESENTATIONS DATA
 * ============================================================================
 * Extracted directly from student project presentations in ~/neeev.
 * Seeded into SQLite on initial startup and editable via /admin/projects.
 */

export const PROJECT_CATEGORIES = [
  'All',
  'Hardware & Robotics',
  'AI & Software',
  'Sustainability & Green Tech',
  'Social Innovation',
];

export const projects = [
  {
    id: 1,
    code: 'NEEV-01',
    slug: 'scam-shield',
    title: 'Scam Shield',
    tagline:
      'ScamShield is the only scam protector that warns you before you pick up AND understands what the caller says during the call, in simple Hindi words anyone can follow.',
    category: 'AI & Software',
    tags: ['AI Call Safety', 'Hindi Alerts', 'Digital Arrest Protection', '1930 Helpline', 'Privacy-First'],
    featured: true,
    accent: 'orange',
    booth: 'Booth A-01',
    teamName: 'Team ScamShield',
    members: [
      { name: 'Tarun', role: 'Founder & Chief Executive Officer', designation: 'Founder & CEO', isLeader: true },
      { name: 'Aryan', role: 'Chief Financial Officer', designation: 'CFO', isLeader: false },
      { name: 'Keshav', role: 'Chief Operating Officer', designation: 'COO', isLeader: false },
      { name: 'Aurro Prasad Raut', role: 'Marketing Head', designation: 'Marketing Head', isLeader: false },
      { name: 'Rajneesh', role: 'Human Resources Head', designation: 'HR', isLeader: false },
    ],
    objectives:
      'Protect Indian families, elderly parents, and small shopkeepers from phone scams and digital arrest intimidation through pre-call warnings and live, permission-based Hindi safety alerts.',
    problemStatement:
      'Every day, lakhs of Indians receive fraudulent calls and messages pretending to be from banks, courier companies, or the police. People lose savings in minutes—especially elderly and less-educated users—while existing caller-ID tools warn too late or only in English.',
    proposedSolution:
      'A three-stage AI scam protection platform (before, during, and after calls) featuring suspicious-number detection before pickup, permission-based live AI transcription, instant fraud pattern warnings in simple Hindi, post-call risk explanations, and one-tap 1930 cybercrime helpline reporting.',
    description:
      'At prototype stage ScamShield runs on speakerphone without keeping any call recordings—speech is converted into text transiently to detect OTP requests, fake bank threats, urgent payment demands, and digital arrest intimidation ("Koi police video call par arrest nahi karti"). At scale, ScamShield integrates directly inside a dedicated phone dialer and telecom networks so protection works automatically without opening an external app.',
    keyFeatures: [
      'Before-call suspicious number check & warning before answering',
      'Permission-based live AI conversation analysis (zero call audio stored)',
      'Real-time alerts & plain-Hindi explanations tailored for parents & shopkeepers',
      'Post-call risk summary with one-tap reporting to the national 1930 helpline',
    ],
    outcomes:
      'Field survey of 20 users found 98% received scam calls/messages, 100% wanted pre-call warnings and Hindi alerts, 80% would install it for family, and 70% approved permission-based AI call analysis.',
    achievements:
      'Designed an accessible ₹20,000 prototype roadmap scaling to a 100-family pilot, ₹199/month Family Plan (up to 3 phones), B2B telecom/bank licensing, and Beta Bachao community awareness drives.',
    futureScope:
      'Complete built-in phone dialer ecosystem eliminating speakerphone limitations via direct telecom and handset manufacturer partnerships.',
    techStack: ['Speech-to-Text AI', 'Hindi NLP Scam Classifier', 'Suspicious Number DB', 'Custom Phone Dialer', '1930 Helpline Flow'],
    sdgs: [
      'SDG 8: Decent Work & Economic Growth',
      'SDG 9: Industry, Innovation & Infrastructure',
      'SDG 10: Reduced Inequalities',
      'SDG 16: Peace, Justice & Strong Institutions',
      'SDG 17: Partnerships for the Goals',
    ],
    coverImage: '/images/scam-shield-cover.jpg',
    galleryImages: ['/images/scam-shield-cover.jpg', '/images/proj-ai-vision.jpg'],
    videoUrl: '',
    links: { demo: '', github: '', presentation: '' },
    presentationFile: {
      storedName: 'scamshield-aryan.pdf',
      originalName: 'Scam shield aryan.pdf',
      mimeType: 'application/pdf',
      extension: '.pdf',
    },
  },
  {
    id: 2,
    code: 'NEEV-02',
    slug: 'madskill-teach-any-ai',
    title: 'MadSkill',
    tagline:
      'Record once. Teach any AI. Turn real screen activity, clicks, and keystrokes into reusable SKILL.md files.',
    category: 'AI & Software',
    tags: ['AI Agents', 'Desktop App', 'Developer Tools', 'Workflow Capture'],
    featured: true,
    accent: 'orange',
    booth: 'Booth A-02',
    teamName: 'Team MadSkill',
    members: [
      { name: 'Harsh Sharma', role: 'Founder & Product Architecture', designation: 'Founder', isLeader: true },
      { name: 'Uday Rathore', role: 'Chief Marketing Officer', designation: 'CMO', isLeader: false },
      { name: 'Zoha Khair', role: 'Chief Financial Officer', designation: 'CFO', isLeader: false },
      { name: 'Bhoomi Jain', role: 'Product & Research', designation: 'Co-Builder', isLeader: false },
    ],
    objectives:
      'Eliminate repetitive manual prompt writing by letting developers, teams, students, and educators demonstrate a workflow once and export a structured SKILL.md file.',
    problemStatement:
      'AI cannot watch how you work—users waste time re-typing identical multi-step instructions into every chat, writing skill documentation by hand is slow and misses steps, and institutional know-how stays trapped in people’s heads.',
    proposedSolution:
      'A desktop application featuring a compact, draggable floating HUD (Record, Pause, Stop) that captures live desktop interactions—clicks and keystrokes—and compiles them into one portable SKILL.md file.',
    description:
      'MadSkill follows a 4-step Record → Capture → Generate → Reuse pipeline. Built as a real desktop application with React 18, TypeScript, Vite, Tailwind CSS 4, shadcn/ui, Motion animations, and a native desktop recorder bridge running alongside a separate draggable HUD window.',
    keyFeatures: [
      '4-step workflow: Record, Capture real clicks/keystrokes, Generate SKILL.md, Reuse anywhere',
      'Separate draggable floating HUD with instant Record, Pause, and Stop controls',
      'Demonstrate, don’t describe—prevents missed steps from manual instruction writing',
      'Built for developers, power users, teams, students, and educators',
    ],
    outcomes:
      'Functional desktop prototype bridging live OS event capture with clean AI-readable SKILL.md generation.',
    achievements:
      'Targets the fast-growing enterprise AI agent workflow market with a universal Markdown skill format.',
    futureScope:
      'Team skill sharing libraries, cross-platform recorder adapters, and one-click export to major AI coding assistants.',
    techStack: ['React 18', 'TypeScript', 'Vite', 'Tailwind CSS 4', 'shadcn/ui', 'Motion', 'Desktop Recorder Bridge'],
    sdgs: ['SDG 4: Quality Education', 'SDG 8: Decent Work & Growth', 'SDG 9: Industry & Innovation'],
    coverImage: '/images/proj-ai-vision.jpg',
    galleryImages: ['/images/proj-ai-vision.jpg'],
    videoUrl: '',
    links: { demo: '', github: '', presentation: '' },
    presentationFile: {
      storedName: 'madskill-harsh.pdf',
      originalName: 'harsh.pdf',
      mimeType: 'application/pdf',
      extension: '.pdf',
    },
  },
  {
    id: 3,
    code: 'NEEV-03',
    slug: 'ecobreathe-air-purifier',
    title: 'EcoBreathe',
    tagline:
      'Clean air shouldn’t be a luxury — affordable portable air purifier with H13 HEPA, antibacterial bio layer, and bamboo casing.',
    category: 'Sustainability & Green Tech',
    tags: ['Clean Air', 'PM2.5', 'HEPA', 'Bamboo Hardware', 'Delhi AQI'],
    featured: true,
    accent: 'lime',
    booth: 'Booth A-03',
    teamName: 'Team NEEV Stormers',
    members: [
      { name: 'Mohit', role: 'Chief Executive Officer', designation: 'CEO', isLeader: true },
      { name: 'Monu', role: 'Chief Operations Officer', designation: 'COO', isLeader: false },
      { name: 'Devyani', role: 'Chief Financial Officer', designation: 'CFO', isLeader: false },
      { name: 'Piyush', role: 'Marketing Head', designation: 'Marketing Head', isLeader: false },
      { name: 'Ayush', role: 'HR Head', designation: 'HR Head', isLeader: false },
    ],
    objectives:
      'Make indoor PM2.5 air purification affordable, repair-friendly, and energy-conscious for middle- and lower-income households across Delhi-NCR.',
    problemStatement:
      'Every winter, Delhi-NCR residents face severe PM2.5 spikes that penetrate deep into the lungs and bloodstream. Commercial purifiers remain out of reach due to high upfront prices, costly recurring filter replacements, and electricity consumption.',
    proposedSolution:
      'A portable 360-degree air purifier housed in sustainable bamboo that pairs a reusable pre-filter, activated carbon layer, antibacterial biological treatment layer, H13 HEPA filter, and live PM2.5 sensor with smart display controls.',
    description:
      'EcoBreathe draws polluted air through 360-degree side inlets powered by a top centrifugal fan. Air passes sequentially through four maintainable stages—Pre-Filter, Activated Carbon, Bio Layer, and H13 HEPA—while an onboard PM2.5 sensor and control display monitor real-time indoor air quality.',
    keyFeatures: [
      '4-stage purification: Washable Pre-Filter, Activated Carbon, Bio Layer & H13 HEPA',
      'Sustainable wooden/bamboo outer casing with 360-degree air intake',
      'Onboard PM2.5 sensor with live control board & display feedback',
      'Repair-friendly modular filters engineered for low running cost',
    ],
    outcomes:
      'Designed an accessible hardware architecture tailored specifically for everyday Delhi households.',
    achievements:
      'Backed by regional AQI tracking (Diwali & winter peaks) and respiratory health research.',
    futureScope:
      'AI companion app integration, automatic fan-speed regulation from live PM2.5 levels, and scalable community production.',
    techStack: ['PM2.5 Sensor', 'H13 HEPA Filter', 'Antibacterial Bio Layer', 'Activated Carbon', 'Centrifugal Fan', 'Bamboo Casing'],
    sdgs: ['SDG 3: Good Health', 'SDG 11: Sustainable Cities', 'SDG 13: Climate Action'],
    coverImage: '/images/proj-air-scrub.jpg',
    galleryImages: ['/images/proj-air-scrub.jpg'],
    videoUrl: '',
    links: { demo: '', github: '', presentation: '' },
    presentationFile: {
      storedName: 'ecobreathe-mohit.pdf',
      originalName: 'mohit.pdf',
      mimeType: 'application/pdf',
      extension: '.pdf',
    },
  },
  {
    id: 4,
    code: 'NEEV-04',
    slug: 'glora-modular-agri-rover',
    title: 'GLORA',
    tagline:
      'One affordable modular agricultural rover built to grow with farmers—handling weeding, soil monitoring, and precision spraying.',
    category: 'Hardware & Robotics',
    tags: ['Robotics', 'Precision Agriculture', 'OpenCV', 'ESP32', 'IoT'],
    featured: false,
    accent: 'lime',
    booth: 'Booth B-01',
    teamName: 'Team techFarmers',
    members: [
      { name: 'Dipesh', role: 'Project Lead & Architecture', designation: 'Team Lead', isLeader: true },
      { name: 'techFarmers Mechanical Team', role: 'Chassis & Modular Attachments', designation: 'Hardware Division', isLeader: false },
      { name: 'techFarmers Electronics & AI Team', role: 'ESP32, Soil Sensors, OpenCV & Dashboard', designation: 'AI & Embedded Division', isLeader: false },
    ],
    objectives:
      'Combine multiple agricultural field operations onto one shared, repairable, and affordable robotic base tailored for small and medium farms across Delhi, Haryana, and Uttar Pradesh.',
    problemStatement:
      'Farmers in Delhi-NCR and neighbouring states face rising groundwater stress, short 15–25 day windows between paddy harvest and wheat sowing that drive stubble burning, and high costs for single-purpose farm machinery.',
    proposedSolution:
      'A modular 4-wheel agricultural rover using a shared chassis, ESP32 controller, and laptop OpenCV/YOLO vision pipeline with interchangeable attachments: WeedX, SoilBot, SpraySmart, HarvestMate, and StubbleBot.',
    description:
      'GLORA works through a 5-stage Sensing → Processing → Decision → Action → Monitoring loop. Camera modules and soil probes feed field data to a Python/OpenCV vision processor, while an ESP32 coordinates DC drive motors, servo weeding arms, and targeted spray pumps—streaming live status and moisture/pH readings to a Farmer Dashboard.',
    keyFeatures: [
      'WeedX: Camera-assisted weed detection and mechanical removal',
      'SoilBot: Real-time soil moisture monitoring and experimental pH readings',
      'SpraySmart: Target-triggered precision water spraying demonstration',
      'Expandable HarvestMate (fruit picking) & StubbleBot (residue collection) modules',
    ],
    outcomes:
      'Working milestone prototype integrating WeedX, SoilBot, and SpraySmart on a common repairable platform with live dashboard telemetry.',
    achievements:
      'Partner roadmap structured for Farmer Producer Organisations (FPOs), Custom Hiring Centres, and agricultural demonstration farms.',
    futureScope:
      'Add HarvestMate fruit-picking arm, StubbleBot post-harvest residue collector, and autonomous field navigation.',
    techStack: ['Python', 'OpenCV / YOLO', 'ESP32', 'Soil Moisture & pH Sensors', 'Motor Drivers', 'Farmer Dashboard'],
    sdgs: ['SDG 2: Zero Hunger', 'SDG 9: Industry & Innovation', 'SDG 12: Responsible Consumption', 'SDG 13: Climate Action'],
    coverImage: '/images/proj-robotics-rover.jpg',
    galleryImages: ['/images/proj-robotics-rover.jpg', '/images/proj-hydro-farm.jpg'],
    videoUrl: '',
    links: { demo: '', github: '', presentation: '' },
    presentationFile: {
      storedName: 'glora-design-dipesh.pdf',
      originalName: 'GLORA_DESIGN(dipesh).pdf',
      mimeType: 'application/pdf',
      extension: '.pdf',
    },
  },
  {
    id: 5,
    code: 'NEEV-05',
    slug: 'dhara360-soil-scanner-rover',
    title: 'DHARA360',
    tagline:
      'Intelligence for Every Acre — portable detachable soil scanner paired with a selective solar-hybrid agricultural rover.',
    category: 'Hardware & Robotics',
    tags: ['Agri-Rover', 'Soil Scanner', 'ESP32', 'NPK / pH / EC', 'Class XI'],
    featured: false,
    accent: 'lime',
    booth: 'Booth B-02',
    teamName: 'Team DHARA360',
    members: [
      { name: 'Sonu', role: 'Chief Executive Officer (Leadership & Coordination)', designation: 'CEO', isLeader: true },
      { name: 'Shivam', role: 'Chief Technology Officer (Robotics, Hardware, App & Automation)', designation: 'CTO', isLeader: false },
      { name: 'Srishti', role: 'Chief Financial Officer (Budget, Expenses & Profitability)', designation: 'CFO', isLeader: false },
      { name: 'Aaradhya', role: 'Chief Marketing Officer (Branding & Customer Research)', designation: 'CMO', isLeader: false },
      { name: 'Anshika', role: 'Chief Research Officer (Research & Product Validation)', designation: 'CRO', isLeader: false },
    ],
    objectives:
      'Make precision soil monitoring and selective farm automation accessible to small farmers and cooperatives without requiring expensive equipment ownership.',
    problemStatement:
      'Soil conditions vary across a farm while water and capital remain limited, preventing small farmers from frequently verifying moisture, nutrients, and budget-aligned intervention plans.',
    proposedSolution:
      'A detachable handheld 3-prong soil probe (5–15 cm depth) and a compact dual-mode 4-wheel rover (40 × 30 × 25 cm, 3–4 kg) built around an ESP32 controller, solar-hybrid battery, ultrasonic obstacle detection, field-view camera, and companion mobile app.',
    description:
      'DHARA360 follows a MOVE → SCAN → COMPARE → ACT → VERIFY cycle. Farmers can detach the handheld scanner for spot checks, steer the rover from the mobile app, or select marked field zones for supervised autonomous scanning—recording before-and-after measurements alongside budget and water limits.',
    keyFeatures: [
      'Dual hardware system: Detachable handheld soil scanner + selective 4-wheel agri-rover',
      'ESP32 brain with L298N motor driver, 4 DC gear motors, camera module & ultrasonic sensor',
      'Hybrid 12V (7–10Ah) battery + 12V 10W solar panel for extended field operation',
      'Service-first pricing: ₹99 basic scan, ₹249 multi-zone visit & ₹20,000 prototype allocation',
    ],
    outcomes:
      'Completed mechanical specs, sensor wiring architecture, and ₹20,000 prototype budget (Scanner ₹7,000; Rover ₹5,000; Controls ₹2,500; Mount ₹2,000; Testing ₹2,500; Pilot ₹1,000).',
    achievements:
      'Structured low-cost service-first cooperative access model for Class XI / NEEV 2026 showcase.',
    futureScope:
      'Field validation of autonomous zone navigation plus laboratory calibration of planned NPK, pH, and EC soil probes.',
    techStack: ['ESP32', 'NPK / pH / EC Soil Probe', 'Ultrasonic Sensor', 'Camera Module', 'L298N Driver', '12V 10W Solar Hybrid'],
    sdgs: ['SDG 2: Zero Hunger', 'SDG 9: Industry & Innovation', 'SDG 12: Responsible Consumption', 'SDG 15: Life on Land'],
    coverImage: '/images/dhara360-cover.jpg',
    galleryImages: ['/images/dhara360-cover.jpg', '/images/proj-green-solar.jpg'],
    videoUrl: '',
    links: { demo: '', github: '', presentation: '' },
    presentationFile: {
      storedName: 'dhara360-shivam.pdf',
      originalName: 'shivam.pdf',
      mimeType: 'application/pdf',
      extension: '.pdf',
    },
  },
  {
    id: 6,
    code: 'NEEV-06',
    slug: 'sixgen-youth-innovation-ecosystem',
    title: 'SixGen',
    tagline:
      'We Don’t Inherit the Future, We Engineer It — a unified youth entrepreneurship platform uniting 6 startup pillars under Smart NDA protection.',
    category: 'AI & Software',
    tags: ['Startup Ecosystem', 'Smart NDA', 'Team Matchmaking', 'Student Founders', 'IP Guidance'],
    featured: false,
    accent: 'orange',
    booth: 'Booth B-03',
    teamName: 'Team SixGen',
    members: [
      {
        name: 'SixGen Core Team',
        role: 'Platform Architects & Student Innovators',
        designation: 'DBRA CM Shri School (Sec-11, Rohini)',
        isLeader: true,
      },
    ],
    objectives:
      'Empower students and young founders to safely turn ideas into working startups inside one connected hub instead of juggling disconnected legal, funding, internship, and networking sites.',
    problemStatement:
      'Young people have high entrepreneurial intent (GEM 2025: 27.8%) but stall due to lack of teammates, mentorship, grant visibility (72% grant navigation friction), and fear of idea theft (80% in internal peer pilot surveys).',
    proposedSolution:
      'A unified 6-pillar platform integrating: (1) Pitch Directory & Teaser-to-Smart-NDA access, (2) Innovation Hubs & Team Matchmaker with contracts, (3) Paid 30-day Micro-Internships with Escrow Wallet, (4) Government Scheme Calculator (SISFS, Mudra), (5) Time-Bank Skill Swap Mentorship, and (6) IP & Provisional Patent Help Desk (SIPP).',
    description:
      'SixGen protects founder IP using a 4-stage flow—Public Teaser Pitch, Request Detailed Access, timestamped binding Smart Digital NDA signature, and Protected Room unlock for code repos and financials. Backed by an ultra-lean ₹11,200 initial setup budget and ₹5,000/month operational burn targeting a working school-lab prototype within 75 days.',
    keyFeatures: [
      '6 unified startup pillars from NDA-protected pitching & team matchmaking to escrow gigs',
      '4-step Idea Protection & Security Architecture guarding code repos & financial plans',
      '3-question Government Scheme Calculator routing founders to SISFS, Mudra & SIPP grants',
      'Phased 3-stage rollout: Months 1–3 Foundation, Months 4–6 Escrow Hubs, Months 7+ Deal-Flow',
    ],
    outcomes:
      'Built full 6-pillar platform architecture, security workflow, 75-day school-lab build plan, and unit economics model (₹11,200 setup capital, ₹5,000/mo burn).',
    achievements:
      'Grounded in DPIIT Startup India frameworks, SIPP IP facilitation guidelines, NEP experiential learning policy, and peer focus-group validation.',
    futureScope:
      'Launch Phase 1 Teaser Pitch Directory and Scheme Calculator within 75 days, expanding to Time-Bank Skill Credits and Investor Deal-Flow Rooms.',
    techStack: ['Web Platform', 'Smart Digital NDA', 'In-App Escrow Wallet', 'Scheme Calculator Engine', 'Time-Bank Credit Ledger'],
    sdgs: ['SDG 4: Quality Education', 'SDG 8: Decent Work & Growth', 'SDG 9: Industry & Innovation', 'SDG 17: Partnerships for the Goals'],
    coverImage: '/images/sixgen-cover.jpg',
    galleryImages: ['/images/sixgen-cover.jpg', '/images/proj-ai-vision.jpg'],
    videoUrl: '',
    links: { demo: '', github: '', presentation: '' },
    presentationFile: {
      storedName: 'sixgen.pdf',
      originalName: 'sixgen.pdf',
      mimeType: 'application/pdf',
      extension: '.pdf',
    },
  },
  {
    id: 7,
    code: 'NEEV-07',
    slug: 'facilto-local-skills-platform',
    title: 'FACILTO',
    tagline:
      'Local skills, one platform — connecting households with verified electricians, plumbers, and skilled professionals with transparent pricing.',
    category: 'Social Innovation',
    tags: ['Local Services', 'Employment', 'DTU SEVA', 'Skill Verification'],
    featured: false,
    accent: 'orange',
    booth: 'Booth C-01',
    teamName: 'Team Suvidha Kendra',
    members: [
      { name: 'Ayush', role: 'Chief Financial Officer & Team Leader', designation: 'CFO / Team Leader', isLeader: true },
      { name: 'Krishan Pratap Singh', role: 'Project Manager', designation: 'Project Manager', isLeader: false },
      { name: 'Uvais', role: 'Chief Marketing Officer', designation: 'CMO', isLeader: false },
      { name: 'Moksh', role: 'Operations & Product Development', designation: 'Operations Associate', isLeader: false },
      { name: 'Mudit', role: 'Market Research & Insights', designation: 'Research Lead', isLeader: false },
    ],
    objectives:
      'Bridge the gap between households seeking reliable nearby services and skilled independent workers seeking digital visibility and steady employment.',
    problemStatement:
      'Customers face unclear service charges and uncertainty when searching for local electricians, plumbers, or mechanics, while skilled independent technicians lack digital profiles and consistent customer reach.',
    proposedSolution:
      'An integrated local-services hub offering a 4-step Select → Discover → Compare → Connect experience featuring verified worker profiles, upfront estimated service charges, and location-radius discovery.',
    description:
      'Developed by Team Suvidha Kendra for NEEV & the DTU SEVA Innovation Challenge, FACILTO empowers independent technicians with digital skill portfolios while keeping access simple for families. The platform roadmap combines ad-led local business growth with transparent commission and pro subscription streams on a ₹20,000 seed prototype budget.',
    keyFeatures: [
      '4-step discovery flow: Select service, Discover nearby, Review & Compare, Direct Request',
      'Proposed identity & skill verification with upfront estimated charges',
      'Dedicated digital portfolios helping independent workers gain employment',
      '4-phase roadmap expanding to ratings, emergency directory & compliant tele-health',
    ],
    outcomes:
      'Completed market positioning analysis against Urban Company, Justdial, and Google Maps plus a ₹20,000 prototype allocation plan.',
    achievements:
      'Designed for the DTU SEVA Innovation Challenge & NEEV showcase with clear equity and team execution structure.',
    futureScope:
      'Multilingual Indian language support, real-time worker availability indicators, skill certification partnerships, and regulated doctor consultations.',
    techStack: ['Web Platform UI', 'Area Radius Discovery', 'Verification Workflow', 'Transparent Pricing Engine'],
    sdgs: ['SDG 8: Decent Work & Growth', 'SDG 9: Industry & Innovation', 'SDG 10: Reduced Inequalities'],
    coverImage: '/images/proj-traffic-grid.jpg',
    galleryImages: ['/images/proj-traffic-grid.jpg'],
    videoUrl: '',
    links: { demo: '', github: '', presentation: '' },
    presentationFile: {
      storedName: 'facilto-krishna.pdf',
      originalName: 'facilto krishna.pdf',
      mimeType: 'application/pdf',
      extension: '.pdf',
    },
  },
  {
    id: 8,
    code: 'NEEV-08',
    slug: 'bloomline-eco-stationery',
    title: 'BLOOMLINE',
    tagline:
      'Write today, grow tomorrow — 100% biodegradable, pocket-friendly ₹10 plantable pens, pencils, bookmarks, and recycled notebooks.',
    category: 'Sustainability & Green Tech',
    tags: ['Zero Plastic', 'Plantable Stationery', 'Eco-Startup', 'Recycled Paper'],
    featured: false,
    accent: 'lime',
    booth: 'Booth C-02',
    teamName: 'Team Bloomline',
    members: [
      { name: 'Komal', role: 'Chief Executive Officer', designation: 'CEO', isLeader: true },
      { name: 'Simran', role: 'Chief Financial Officer', designation: 'CFO', isLeader: false },
      { name: 'Shikha Yadav', role: 'Marketing Head', designation: 'Marketing Head', isLeader: false },
      { name: 'Anjali', role: 'Chief Operations Officer', designation: 'COO', isLeader: false },
      { name: 'Geeta', role: 'HR Head', designation: 'HR Head', isLeader: false },
    ],
    objectives:
      'Replace single-use plastic student pens and wooden pencils with affordable ₹10 plantable stationery that turns everyday school writing into new plants.',
    problemStatement:
      'Millions of plastic pens end up in landfills every year taking 400+ years to decompose, tree felling feeds standard stationery, and existing eco-friendly pens cost ₹30–₹50—too expensive for school students.',
    proposedSolution:
      'Recycled-newspaper seed pens and pencils tipped with biodegradable seed capsules (Tulsi, Marigold, Tomato) plus plantable seed-paper bookmarks and ₹99 Eco-Gift Boxes sourced via a lean zero-manufacturing model.',
    description:
      'BLOOMLINE validated demand directly within the school and local market: 88% of surveyed students want plastic-free stationery, 84% agreed to purchase plantable pens/pencils at ₹10, local stationery shops agreed to trial display stands, and school event coordinators confirmed demand for ₹99 Eco-Gift Kits.',
    keyFeatures: [
      'Pocket-friendly ₹10 single seed pens & pencils (Tulsi, Marigold, Tomato)',
      '₹50 Exam Booster Packs & ₹99 Eco-Gift Boxes for school seminars and events',
      'Plantable seed-paper bookmarks & recycled notebooks in custom kraft packaging',
      'Lean ₹20,000 budget projecting ₹29,500 revenue and ₹9,500 net profit in 3 months',
    ],
    outcomes:
      '88% student interest and 84% purchase intent validated alongside local stationery retail stand trials.',
    achievements:
      'Projected 3-month impact of 1,000+ single-use plastic pens prevented from landfills and 500+ new plants grown at students’ homes.',
    futureScope:
      'Expand distribution to 5+ neighbouring Delhi schools and launch custom school-logo recycled diaries.',
    techStack: ['100% Recycled Newspaper', 'Biodegradable Seed Capsules', 'Seed-Paper Craft', 'Eco Kraft Branding'],
    sdgs: ['SDG 12: Responsible Consumption', 'SDG 13: Climate Action', 'SDG 15: Life on Land'],
    coverImage: '/images/proj-hydro-farm.jpg',
    galleryImages: ['/images/proj-hydro-farm.jpg'],
    videoUrl: '',
    links: { demo: '', github: '', presentation: '' },
    presentationFile: {
      storedName: 'bloomline-komal.pdf',
      originalName: 'blooming komal.pdf',
      mimeType: 'application/pdf',
      extension: '.pdf',
    },
  },
  {
    id: 9,
    code: 'NEEV-09',
    slug: 'craft-and-bloom-upcycled-crafts',
    title: 'Craft & Bloom',
    tagline:
      'Crafted with creativity, rooted in nature — turning leftover fabric and waste into handmade accessories with plantable seed-paper packaging.',
    category: 'Social Innovation',
    tags: ['Upcycling', 'Handmade Crafts', 'Seed Packaging', 'Class 11-B'],
    featured: false,
    accent: 'orange',
    booth: 'Booth C-03',
    teamName: 'Craft Crew (11-B)',
    members: [
      { name: 'Kashvi', role: 'Chief Executive Officer', designation: 'CEO · Class 11-B', isLeader: true },
      { name: 'Preeti', role: 'Chief Financial Officer', designation: 'CFO · Class 11-B', isLeader: false },
      { name: 'Shristi', role: 'Marketing Head', designation: 'Marketing · Class 11-B', isLeader: false },
      { name: 'Priya', role: 'Chief Operations Officer', designation: 'COO · Class 11-B', isLeader: false },
      { name: 'Prachi', role: 'HR Head', designation: 'HR Head · Class 11-B', isLeader: false },
    ],
    objectives:
      'Turn discarded fabric scraps and reusable materials into purposeful, customised everyday accessories while eliminating single-use plastic packaging.',
    problemStatement:
      'Non-biodegradable plastic packaging piles up from everyday purchases, leftover fabric and yarn scraps are routinely thrown away, and mass-made accessories lack uniqueness and sustainability.',
    proposedSolution:
      'Handmade scrunchies, mini pouches, keychains, and crochet gifts crafted from leftover textiles and paired with plantable seed-embedded paper tags and packaging.',
    description:
      'Craft & Bloom (Class 11-B) blends traditional craftsmanship with zero-waste design. Customers can order customised colours and gift sets via Instagram, WhatsApp Business, and school fairs—supported by a structured ₹20,000 startup investment plan covering raw materials, tools, eco-packaging, marketing, and business reserves.',
    keyFeatures: [
      'Multi-purpose handmade mini pouches, crochet flowers, scrunchies & keychains',
      'Personalised colours, embroidery patterns, and custom gift sets',
      'Seed-embedded biodegradable paper tags that customers can plant after use',
      'Omnichannel reach via WhatsApp Business, Instagram, school fairs & local delivery',
    ],
    outcomes:
      'Created functional upcycled product line samples and a complete ₹20,000 seed investment & distribution plan.',
    achievements:
      'Reduces plastic packaging & textile waste while promoting student craftsmanship and eco-awareness.',
    futureScope:
      'Scale customised corporate/school gift boxes and expand local courier delivery beyond school exhibitions.',
    techStack: ['Upcycled Fabric & Yarn', 'Seed-Embedded Paper', 'Handmade Crochet', 'WhatsApp & Instagram Commerce'],
    sdgs: ['SDG 8: Decent Work & Growth', 'SDG 12: Responsible Consumption', 'SDG 15: Life on Land'],
    coverImage: '/images/craft-bloom-cover.png',
    galleryImages: ['/images/craft-bloom-cover.png', '/images/craft-bloom-problem.png'],
    videoUrl: '',
    links: { demo: '', github: '', presentation: '' },
    presentationFile: {
      storedName: 'craft-crew-11b.pptx',
      originalName: 'Craft crew ... neev activity .. 11-B.pptx',
      mimeType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      extension: '.pptx',
    },
  },
];

export function getProjectBySlug(slug) {
  return projects.find((project) => project.slug === slug);
}
