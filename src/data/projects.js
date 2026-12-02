/**
 * ============================================================================
 * NEEV ANNUAL FUNCTION — PROJECT & TEAM DATA
 * ============================================================================
 * To add, edit, or remove a student project:
 * 1. Duplicate or update any object in the `projects` array below.
 * 2. Place custom project images inside `public/images/` and reference them
 *    as `/images/your-file.jpg` (or use external image/YouTube URLs).
 * 3. Keep `slug` unique and URL-safe (lowercase with hyphens).
 * 4. Set `featured: true` on up to 3 projects to highlight them in the
 *    Featured Innovations section on the homepage.
 *
 * NOTE: The 9 entries below are demonstration sample projects ready to be
 * replaced with actual CM SHRI student projects.
 */

export const PROJECT_CATEGORIES = [
  'All',
  'AI & Software',
  'Hardware & Robotics',
  'Sustainability & Green Tech',
  'Social Innovation',
];

export const projects = [
  {
    id: 1,
    code: 'NEEV-01',
    slug: 'drishti-edge-vision',
    title: 'Drishti Edge Vision',
    tagline: 'Offline optical hazard and obstacle recognition unit for campus and urban navigation.',
    category: 'AI & Software',
    featured: true,
    accent: 'orange',
    booth: 'Booth A-01 [Demo]',
    teamName: 'Team TensorGrid [Sample]',
    members: [
      { name: 'Aarav Sharma', role: 'Computer Vision & Model Quantization' },
      { name: 'Diya Verma', role: 'Embedded Inference & UI' },
      { name: 'Kabir Mehta', role: 'Enclosure & Field Testing' },
    ],
    problemStatement:
      'Cloud-dependent assistive vision tools fail in basements, crowded corridors, or low-connectivity zones and introduce latency when real-time spatial alerts are critical.',
    proposedSolution:
      'A lightweight, offline edge-AI optical module that runs quantized object detection locally and delivers directional audio and haptic cues in under 80 milliseconds.',
    description:
      'Drishti Edge Vision combines a compact wide-angle camera module with an on-device neural accelerator. Because all processing happens locally without internet access, student researchers achieved predictable low-latency alerts while preserving complete visual privacy.',
    keyFeatures: [
      '100% offline object and stair-edge detection with zero cloud dependency',
      'Sub-80ms inference pipeline tuned for pedestrian-speed walking',
      'Dual-channel haptic wrist feedback and bone-conduction audio prompts',
      'Modular magnetic mount adaptable to backpacks or smart canes',
    ],
    techStack: ['Python', 'TensorFlow Lite', 'OpenCV', 'Raspberry Pi', '3D-Printed Enclosure'],
    sdgs: ['SDG 3: Good Health', 'SDG 10: Reduced Inequalities', 'SDG 11: Sustainable Cities'],
    coverImage: '/images/proj-ai-vision.jpg',
    galleryImages: ['/images/proj-ai-vision.jpg', '/images/exhibition-hero.jpg'],
    // Add a YouTube embed URL (e.g. 'https://www.youtube.com/embed/...') or local MP4 ('/videos/demo.mp4')
    videoUrl: '',
    links: {
      demo: '',
      github: '',
      presentation: '',
    },
  },
  {
    id: 2,
    code: 'NEEV-02',
    slug: 'aegis-autonomous-rover',
    title: 'Aegis Autonomous Rover',
    tagline: 'Compact LiDAR-guided inspection rover built for hazardous or tight-space mapping.',
    category: 'Hardware & Robotics',
    featured: true,
    accent: 'orange',
    booth: 'Booth B-02 [Demo]',
    teamName: 'Team MechaCore [Sample]',
    members: [
      { name: 'Rohan Nair', role: 'Chassis Mechanics & Motor Control' },
      { name: 'Ananya Gupta', role: 'SLAM & Path Planning' },
      { name: 'Vihaan Joshi', role: 'Telemetry Dashboard' },
    ],
    problemStatement:
      'Inspecting narrow utility ducts, post-disaster rubble gaps, or unsafe crawlspaces puts human responders at unnecessary risk.',
    proposedSolution:
      'An all-terrain, low-profile autonomous rover equipped with 360-degree LiDAR and environmental sensors that streams a live 2D occupancy map to an operator console.',
    description:
      'Designed with a matte anodized aluminum frame and independent suspension, Aegis navigates uneven surfaces autonomously while logging temperature, gas concentration, and obstacle geometry back to a browser telemetry screen.',
    keyFeatures: [
      'Real-time 2D SLAM spatial mapping via compact spinning LiDAR',
      'Autonomous waypoint navigation and dynamic obstacle avoidance',
      'Live gas, thermal, and battery telemetry over local Wi-Fi',
      'Hot-swappable battery pack engineered for quick exhibition demos',
    ],
    techStack: ['C++', 'ROS2', 'ESP32', '2D LiDAR', 'Custom PCB'],
    sdgs: ['SDG 9: Industry & Innovation', 'SDG 11: Sustainable Cities'],
    coverImage: '/images/proj-robotics-rover.jpg',
    galleryImages: ['/images/proj-robotics-rover.jpg'],
    videoUrl: '',
    links: {
      demo: '',
      github: '',
      presentation: '',
    },
  },
  {
    id: 3,
    code: 'NEEV-03',
    slug: 'solaris-microgrid-node',
    title: 'Solaris Microgrid Node',
    tagline: 'Predictive solar load-balancing controller for school labs and community classrooms.',
    category: 'Sustainability & Green Tech',
    featured: true,
    accent: 'lime',
    booth: 'Booth C-01 [Demo]',
    teamName: 'Team VoltCraft [Sample]',
    members: [
      { name: 'Ishaan Malhotra', role: 'Power Electronics & Sensing' },
      { name: 'Sanya Kapoor', role: 'Load Forecasting Logic' },
      { name: 'Devansh Khanna', role: 'Hardware Fabrication' },
    ],
    problemStatement:
      'Small rooftop solar setups frequently waste surplus daytime generation or drain backup batteries unevenly when non-essential loads stay connected during peak hours.',
    proposedSolution:
      'An intelligent DC/AC distribution node that monitors panel yield, battery health, and classroom demand to automatically prioritize essential circuits.',
    description:
      'Solaris Microgrid Node acts as an automated energy router between solar panels, battery storage, and classroom appliances. During the exhibition, visitors can simulate cloud cover and watch the controller smoothly rebalance power across circuits.',
    keyFeatures: [
      'Live current, voltage, and state-of-charge telemetry strip',
      'Priority-based circuit shedding during low generation windows',
      'Weather-aware charging schedule to extend battery cycle life',
      'Modular stackable unit designed for easy school lab deployment',
    ],
    techStack: ['Arduino', 'MQTT', 'INA219 Sensors', 'Solar PV', 'React Telemetry UI'],
    sdgs: ['SDG 7: Clean Energy', 'SDG 13: Climate Action'],
    coverImage: '/images/proj-green-solar.jpg',
    galleryImages: ['/images/proj-green-solar.jpg'],
    videoUrl: '',
    links: {
      demo: '',
      github: '',
      presentation: '',
    },
  },
  {
    id: 4,
    code: 'NEEV-04',
    slug: 'jalcheck-rapid-kit',
    title: 'JalCheck Rapid Kit',
    tagline: 'Handheld multi-parameter water safety analyzer for local community testing.',
    category: 'Social Innovation',
    featured: false,
    accent: 'orange',
    booth: 'Booth D-01 [Demo]',
    teamName: 'Team PurePulse [Sample]',
    members: [
      { name: 'Meera Iyer', role: 'Sensor Calibration & Chemistry' },
      { name: 'Arjun Bansal', role: 'Firmware & Display' },
    ],
    problemStatement:
      'Laboratory water testing takes days and costs too much for routine household or neighbourhood checks of turbidity, TDS, and pH anomalies.',
    proposedSolution:
      'A pocket-sized digital probe array that delivers an instant pass/caution safety score and logs geo-tagged readings for community awareness.',
    description:
      'JalCheck pairs optical turbidity, TDS, and pH electrodes inside a rugged handheld housing. Clear color-ring indicators make results understandable even without technical training.',
    keyFeatures: [
      'Instant 5-second multi-sensor reading for TDS, pH, and turbidity',
      'Color-coded safety ring for zero-jargon interpretation',
      'Offline memory storing up to 500 timestamped water samples',
      'Low-cost replaceable sensor tips built for student fieldwork',
    ],
    techStack: ['ESP32', 'Optical Turbidity Sensor', 'pH Probe', 'OLED UI'],
    sdgs: ['SDG 6: Clean Water & Sanitation', 'SDG 3: Good Health'],
    coverImage: '/images/proj-social-health.jpg',
    galleryImages: ['/images/proj-social-health.jpg'],
    videoUrl: '',
    links: {
      demo: '',
      github: '',
      presentation: '',
    },
  },
  {
    id: 5,
    code: 'NEEV-05',
    slug: 'verda-hydro-pod',
    title: 'Verda Hydro Pod',
    tagline: 'Closed-loop vertical hydroponics tower using 85% less water than soil beds.',
    category: 'Sustainability & Green Tech',
    featured: false,
    accent: 'lime',
    booth: 'Booth C-04 [Demo]',
    teamName: 'Team BioLoop [Sample]',
    members: [
      { name: 'Tanvi Saxena', role: 'Nutrient Automation & Botany' },
      { name: 'Reyansh Bhatia', role: 'Pump Control & Sensors' },
      { name: 'Neha Yadav', role: 'Enclosure & Documentation' },
    ],
    problemStatement:
      'Dense urban schools and apartments lack arable space and struggle with high water loss in traditional rooftop gardening.',
    proposedSolution:
      'An automated vertical hydroponic pod that recirculates nutrient-rich water and adjusts LED photoperiods based on plant growth stage.',
    description:
      'Verda Hydro Pod turns a 2x2 ft footprint into a year-round leafy-greens micro-farm. Automated EC and water-level sensors trigger micro-dosing pumps only when plants actually absorb nutrients.',
    keyFeatures: [
      'Recirculating mist-drip loop reducing water usage dramatically',
      'Automated full-spectrum lighting schedule for indoor classrooms',
      'Low-water and nutrient imbalance alert indicators',
      'Scalable modular tiers for school STEM biology labs',
    ],
    techStack: ['MicroPython', 'EC/TDS Probes', 'Peristaltic Pumps', 'LED Grow Array'],
    sdgs: ['SDG 2: Zero Hunger', 'SDG 12: Responsible Consumption'],
    coverImage: '/images/proj-hydro-farm.jpg',
    galleryImages: ['/images/proj-hydro-farm.jpg'],
    videoUrl: '',
    links: {
      demo: '',
      github: '',
      presentation: '',
    },
  },
  {
    id: 6,
    code: 'NEEV-06',
    slug: 'sparsh-braille-deck',
    title: 'Sparsh Braille Deck',
    tagline: 'Affordable electromechanical refreshable Braille learning pad for inclusive classrooms.',
    category: 'Social Innovation',
    featured: false,
    accent: 'orange',
    booth: 'Booth D-03 [Demo]',
    teamName: 'Team TactileLab [Sample]',
    members: [
      { name: 'Pranav Kulkarni', role: 'Actuator Mechanism Design' },
      { name: 'Kritika Sen', role: 'Curriculum Software & Audio' },
      { name: 'Yashvardhan Rao', role: 'PCB & Power Stage' },
    ],
    problemStatement:
      'Commercial refreshable Braille displays cost tens of thousands of rupees, keeping interactive digital reading out of reach for most school students.',
    proposedSolution:
      'A modular 6-cell tactile learning pad using low-cost micro-servos and 3D-printed cam pins paired with synchronized voice guidance.',
    description:
      'Sparsh Braille Deck converts plain text lessons into tactile dot patterns character by character while speaking phonetics aloud—giving visually impaired learners an interactive self-paced study companion.',
    keyFeatures: [
      'Cost-engineered actuator array using accessible off-the-shelf servos',
      'Synchronized audio pronunciation and quiz feedback mode',
      'USB/Bluetooth text input from any laptop or tablet',
      'Replaceable tactile pin cartridges for easy classroom maintenance',
    ],
    techStack: ['Arduino Mega', 'Micro-Servos', '3D Printing', 'Web Serial API'],
    sdgs: ['SDG 4: Quality Education', 'SDG 10: Reduced Inequalities'],
    coverImage: '/images/proj-braille-pad.jpg',
    galleryImages: ['/images/proj-braille-pad.jpg'],
    videoUrl: '',
    links: {
      demo: '',
      github: '',
      presentation: '',
    },
  },
  {
    id: 7,
    code: 'NEEV-07',
    slug: 'pravah-traffic-grid',
    title: 'Pravah Traffic Grid',
    tagline: 'Adaptive junction signal simulator prioritizing emergency corridors and queue density.',
    category: 'AI & Software',
    featured: false,
    accent: 'orange',
    booth: 'Booth A-04 [Demo]',
    teamName: 'Team UrbanFlow [Sample]',
    members: [
      { name: 'Siddharth Jain', role: 'Simulation Engine & RL Agent' },
      { name: 'Rhea Chauhan', role: 'Frontend Visualization' },
    ],
    problemStatement:
      'Fixed-timer traffic lights at urban intersections waste fuel and delay ambulances when one lane is empty while another is heavily congested.',
    proposedSolution:
      'A computer-vision density estimator and adaptive timing algorithm that dynamically balances green phases and clears emergency vehicle corridors.',
    description:
      'Pravah models multi-lane Rohini-style intersections in real time, comparing static signal timers against adaptive density control to measure reductions in average wait time and idling emissions.',
    keyFeatures: [
      'Dynamic green-phase allocation based on live lane queue density',
      'Priority green-wave corridor override for emergency sirens/vehicles',
      'Side-by-side simulation metrics comparing fixed vs. adaptive timing',
      'Interactive tabletop intersection scale model connected to the UI',
    ],
    techStack: ['JavaScript', 'YOLO Detection', 'WebSockets', 'Canvas Simulation'],
    sdgs: ['SDG 11: Sustainable Cities', 'SDG 13: Climate Action'],
    coverImage: '/images/proj-traffic-grid.jpg',
    galleryImages: ['/images/proj-traffic-grid.jpg'],
    videoUrl: '',
    links: {
      demo: '',
      github: '',
      presentation: '',
    },
  },
  {
    id: 8,
    code: 'NEEV-08',
    slug: 'vayu-bio-scrubber',
    title: 'Vayu Bio-Scrubber',
    tagline: 'Hybrid HEPA + microalgae air purification tower for high-AQI classroom environments.',
    category: 'Sustainability & Green Tech',
    featured: false,
    accent: 'lime',
    booth: 'Booth C-06 [Demo]',
    teamName: 'Team AeroGreen [Sample]',
    members: [
      { name: 'Aditi Mishra', role: 'Microalgae Culture & Testing' },
      { name: 'Karanveer Gill', role: 'Airflow Ducting & PM Sensors' },
    ],
    problemStatement:
      'Seasonal spikes in PM2.5 and elevated indoor CO2 levels inside closed classrooms reduce student concentration and respiratory comfort.',
    proposedSolution:
      'A two-stage cylindrical purifier combining mechanical particulate capture with a live photobioreactor column that absorbs CO2 and releases oxygen.',
    description:
      'Vayu Bio-Scrubber continuously logs PM2.5 and CO2 levels on its perimeter ring, adjusting fan RPM automatically while circulating air through a nutrient-fed spirulina column.',
    keyFeatures: [
      'Dual particulate filtration + biological CO2 scrubbing column',
      'Auto-throttling quiet brushless fan driven by live AQI sensors',
      'Visual telemetry ring showing real-time air quality status',
      'Designed with replaceable filter cartridges for winter peak months',
    ],
    techStack: ['PMS5003 Sensor', 'CO2 NDIR', 'Arduino', 'Acrylic Photobioreactor'],
    sdgs: ['SDG 3: Good Health', 'SDG 11: Sustainable Cities', 'SDG 13: Climate Action'],
    coverImage: '/images/proj-air-scrub.jpg',
    galleryImages: ['/images/proj-air-scrub.jpg'],
    videoUrl: '',
    links: {
      demo: '',
      github: '',
      presentation: '',
    },
  },
  {
    id: 9,
    code: 'NEEV-09',
    slug: 'sanket-gesture-glove',
    title: 'Sanket Gesture Glove',
    tagline: 'Wearable flex-sensor glove translating sign gestures into live speech and text.',
    category: 'Hardware & Robotics',
    featured: false,
    accent: 'orange',
    booth: 'Booth B-05 [Demo]',
    teamName: 'Team SignalWear [Sample]',
    members: [
      { name: 'Harshita Negi', role: 'Flex Sensor Array & Calibration' },
      { name: 'Nakul Arora', role: 'ML Gesture Classifier' },
      { name: 'Zoya Khan', role: 'Mobile Speech Synthesis App' },
    ],
    problemStatement:
      'Everyday communication barriers persist between sign-language users and non-signers in clinics, banks, and public transit counters.',
    proposedSolution:
      'An ergonomic smart glove combining five finger flex sensors and an IMU orientation chip to classify gestures and vocalize phrases instantly.',
    description:
      'Sanket Gesture Glove captures finger bend angles and wrist orientation at 50Hz, classifying trained sign vocabularies via a lightweight decision model and broadcasting spoken phrases through a paired device.',
    keyFeatures: [
      '5-channel flex sensing paired with 6-axis motion tracking',
      'Custom user calibration profile for different hand sizes',
      'Instant English and Hindi text-to-speech output support',
      'Rechargeable low-weight wrist module with 8-hour battery life',
    ],
    techStack: ['ESP32-BLE', 'IMU MPU6050', 'Flex Sensors', 'TinyML', 'Web Speech API'],
    sdgs: ['SDG 10: Reduced Inequalities', 'SDG 9: Industry & Innovation'],
    coverImage: '/images/proj-sign-glove.jpg',
    galleryImages: ['/images/proj-sign-glove.jpg'],
    videoUrl: '',
    links: {
      demo: '',
      github: '',
      presentation: '',
    },
  },
];

export function getProjectBySlug(slug) {
  return projects.find((project) => project.slug === slug);
}
