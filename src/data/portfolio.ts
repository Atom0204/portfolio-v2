import type { TechLogoKey } from '../components/TechLogoIcon';

export interface NavItem {
  id: string;
  label: string;
  index: string;
}

export interface Principle {
  id: string;
  number: string;
  title: string;
  summary: string;
  detail: string;
}

export type ProjectVisualKind =
  | 'node-graph'
  | 'telemetry'
  | 'halftone-grid'
  | 'cli-pipeline';

export type ProjectFilterGroup =
  | 'All'
  | 'Edge & IoT'
  | 'Full-Stack'
  | 'Backend & SaaS'
  | 'AI & ML';

export interface Project {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  category: string;
  filterGroup: Exclude<ProjectFilterGroup, 'All'>;
  year: string;
  visualKind: ProjectVisualKind;
  summary: string;
  problem: string;
  architecture: string[];
  stack: string[];
  repoUrl: string;
  demoUrl?: string;
  statusNote: string;
}

export type StackCategory =
  | 'All'
  | 'Frontend & Motion'
  | 'Backend & Security'
  | 'ML / AI & Vision'
  | 'Cloud & Data';

export interface StackItem {
  name: string;
  category: Exclude<StackCategory, 'All'>;
  context: string;
}

export interface TechBallItem {
  id: string;
  name: string;
  logo: TechLogoKey;
  category: Exclude<StackCategory, 'All'>;
  context: string;
  sizeWeight: number; // 0.85..1.18 relative radius multiplier
}

export interface ExperienceItem {
  company: string;
  role: string;
  period: string;
  location: string;
  highlights: string[];
}

export interface AchievementItem {
  title: string;
  date: string;
  detail: string;
  metric: string;
}

export interface ServiceEndpointRow {
  id: string;
  service: string;
  route: string;
  ownerSystem: 'SAHYATRI' | 'Nutri-Vision' | 'DigiFlute' | 'Math Solver';
  method: 'GET' | 'POST' | 'WS';
  p95Ms: number;
  accuracyOrSla: string;
  statusCode: number;
  lastChecked: string;
  fallbackActive: boolean;
  notes: string;
}

export interface PortfolioData {
  profile: {
    brand: string;
    name: string;
    role: string;
    universityLine: string;
    location: string;
    phone: string;
    availabilityLabel: string;
    email: string;
    heroHeadlineLead: string;
    heroHeadlineEmphasis: string;
    heroHeadlineTail: string;
    heroIntro: string;
    primaryCta: string;
    githubUrl: string;
    linkedinUrl: string;
    resumeUrl: string;
  };
  navItems: NavItem[];
  principles: Principle[];
  projectFilterCategories: ProjectFilterGroup[];
  projects: Project[];
  experience: ExperienceItem;
  education: {
    institution: string;
    location: string;
    degree: string;
    period: string;
    cgpa: string;
    coursework: string[];
  };
  achievements: AchievementItem[];
  stackCategories: StackCategory[];
  stackItems: StackItem[];
  techBalls: TechBallItem[];
  marqueeRows: {
    top: string[];
    bottom: string[];
  };
  appConsole: {
    title: string;
    subtitle: string;
    endpoints: ServiceEndpointRow[];
  };
  contact: {
    eyebrow: string;
    headingLead: string;
    headingEmphasis: string;
    headingTail: string;
    subheading: string;
    footerNote: string;
  };
}

export const PORTFOLIO_DATA: PortfolioData = {
  profile: {
    brand: 'SHIVAM.DEV',
    name: 'Shivam Kashyap',
    role: 'Software Developer · Backend, Full-Stack & AI/ML',
    universityLine: 'JIIT Noida · B.Tech ECE (2023–2027) · CGPA 8.5/10.0',
    location: 'Faridabad, Haryana, India',
    phone: '+91-8447892334',
    availabilityLabel: 'Open to SWE Roles',
    email: 'shivamkashyap0204@gmail.com',
    heroHeadlineLead: 'I engineer systems that ',
    heroHeadlineEmphasis: 'scale, respond,',
    heroHeadlineTail: ' and stay reliable under load.',
    heroIntro:
      'Software Developer with hands-on experience building multi-tenant REST APIs, full-stack TypeScript/React apps, and real-time Python CV/NLP pipelines. Strong foundations in DSA, RBAC security, and cloud deployment.',
    primaryCta: 'Explore selected work',
    githubUrl: 'https://github.com/Atom0204',
    linkedinUrl: 'https://linkedin.com/in/shivam020404',
    resumeUrl: '#proof',
  },
  navItems: [
    { id: 'intro', label: 'Intro', index: '01' },
    { id: 'proof', label: 'Proof', index: '02' },
    { id: 'work', label: 'Work', index: '03' },
    { id: 'stack', label: 'Stack', index: '04' },
    { id: 'contact', label: 'Contact', index: '05' },
  ],
  principles: [
    {
      id: 'isolation',
      number: '01',
      title: 'Strict tenant & API boundaries',
      summary:
        'Enterprise APIs stay predictable when authentication, scope-based RBAC, and quota guards are enforced at both route and database layers.',
      detail:
        'At DigiFlute, I built 20+ OWASP-aligned JWT/RBAC endpoints and strict workspace tenant isolation in PHP and MongoDB using SOLID patterns.',
    },
    {
      id: 'latency',
      number: '02',
      title: 'Low-latency inference & UI feedback',
      summary:
        'Whether streaming edge frames or animating browser transitions, async I/O and bounded buffers keep response times crisp.',
      detail:
        'From sub-100ms Raspberry Pi CV telemetry in SAHYATRI to sub-500ms microservice orchestration in Nutri-Vision, I profile real bottlenecks first.',
    },
    {
      id: 'resilience',
      number: '03',
      title: 'Graceful fallbacks over brittle demos',
      summary:
        'Third-party APIs time out and noisy inputs fail—structured logging, confidence scoring, and fallback paths keep apps usable.',
      detail:
        'I pair modular MVC/service architecture with unit tests, health-check endpoints, and accessible UI states for loading, empty, and error flows.',
    },
  ],
  projectFilterCategories: [
    'All',
    'Edge & IoT',
    'Full-Stack',
    'Backend & SaaS',
    'AI & ML',
  ],
  projects: [
    {
      id: 'sahyatri',
      index: '01',
      title: 'SAHYATRI',
      subtitle: 'Real-Time IoT & Computer Vision Monitoring System',
      category: 'Edge CV & IoT · BitBox 5.0 Winner',
      filterGroup: 'Edge & IoT',
      year: '2025',
      visualKind: 'node-graph',
      summary:
        'End-to-end real-time monitoring pipeline achieving 95% model accuracy across 1000+ test images, linking a Raspberry Pi inference node to a live web dashboard.',
      problem:
        'Running object detection on edge hardware often drops frames or stalls telemetry dashboards when network I/O blocks inference.',
      architecture: [
        'Integrated a YOLOv8 + OpenCV computer vision inference engine directly on Raspberry Pi via a multithreaded Python service.',
        'Achieved sub-100ms end-to-end latency using producer-consumer threading, frame buffering, and asynchronous I/O.',
        'Deployed a modular, fault-tolerant REST telemetry pipeline streaming live alerts from edge hardware to the web dashboard.',
      ],
      stack: ['Python', 'YOLOv8', 'OpenCV', 'Raspberry Pi', 'REST APIs'],
      repoUrl: 'https://github.com/Atom0204',
      statusNote: '1st Place among 50+ teams at BitBox 5.0 Intercollegiate Hackathon (Jan 2025)',
    },
    {
      id: 'nutri-vision',
      index: '02',
      title: 'Nutri-Vision',
      subtitle: 'Full-Stack Multi-Modal Nutrition Analysis Platform',
      category: 'Microservices & NLP · 500+ Users',
      filterGroup: 'Full-Stack',
      year: '2025',
      visualKind: 'telemetry',
      summary:
        'Full-stack nutrition platform backed by a FastAPI microservice orchestrating four external APIs into a unified JSON schema at sub-500ms response times.',
      problem:
        'Single nutrition APIs have coverage gaps across text, photo, and voice queries, leading to inconsistent meal parsing and brittle UX.',
      architecture: [
        'Orchestrated LogMeal, USDA FoodData Central, Nutritionix, and Edamam behind a unified FastAPI + Flask microservice contract.',
        'Built a hybrid NLP pipeline for food-item and quantity extraction with confidence scoring across text, image, and voice inputs.',
        'Implemented automatic fallback logic, structured logging, unit tests, and health-check endpoints serving 500+ users reliably.',
      ],
      stack: ['FastAPI', 'Flask', 'Python', 'NLP', 'REST APIs'],
      repoUrl: 'https://github.com/Atom0204',
      statusNote: 'Production-deployed full-stack platform · Sub-500ms p95 orchestration',
    },
    {
      id: 'digiflute-saas',
      index: '03',
      title: 'DigiFlute Tenant APIs',
      subtitle: 'Multi-Tenant SaaS Backend & OWASP RBAC Layer',
      category: 'Backend Internship · PHP + MongoDB',
      filterGroup: 'Backend & SaaS',
      year: '2026',
      visualKind: 'cli-pipeline',
      summary:
        'Developed 10–12 scalable RESTful APIs and 20+ RBAC-protected client endpoints powering workspace management, client handling, and product config.',
      problem:
        'Multi-tenant enterprise SaaS platforms risk cross-tenant data leakage and noisy-neighbor spikes without strict isolation and quotas.',
      architecture: [
        'Implemented stateless JWT authentication and scope-based Role-Based Access Control (RBAC) aligned with OWASP security standards.',
        'Designed database-level and API-layer tenant isolation with explicit quota enforcement for enterprise workspaces.',
        'Delivered maintainable CRUD workflows following SOLID principles, Git code reviews, and Agile sprint execution.',
      ],
      stack: ['PHP', 'MongoDB', 'JWT Auth', 'RBAC', 'RESTful APIs'],
      repoUrl: 'https://github.com/Atom0204',
      statusNote: 'Backend Developer Intern at DigiFlute (Jun 2026 – Jul 2026)',
    },
    {
      id: 'math-solver',
      index: '04',
      title: 'AI Math Expression Solver',
      subtitle: 'Handwritten Vision Segmentation & Symbolic Engine',
      category: 'Computer Vision & CNN · Flask + SymPy',
      filterGroup: 'AI & ML',
      year: '2025',
      visualKind: 'halftone-grid',
      summary:
        'Flask web application converting handwritten mathematical expressions into solved symbolic steps with 85% segmentation and 89% classification accuracy.',
      problem:
        'Handwritten equations vary wildly in stroke thickness, spacing, and symbol overlap, breaking naive OCR pipelines.',
      architecture: [
        'Built a custom OpenCV image-processing pipeline combining adaptive thresholding, morphological filtering, and contour detection.',
        'Trained a Convolutional Neural Network (CNN) classifier to recognize isolated digits, operators, and algebraic symbols.',
        'Connected parsed symbol sequences into SymPy for deterministic symbolic simplification and equation solving.',
      ],
      stack: ['Flask', 'OpenCV', 'CNN', 'SymPy', 'Python'],
      repoUrl: 'https://github.com/Atom0204',
      statusNote: '85% contour segmentation & 89% CNN symbol classification accuracy',
    },
  ],
  experience: {
    company: 'DigiFlute',
    role: 'Backend Developer Intern',
    period: 'Jun 2026 – Jul 2026',
    location: 'Multi-Tenant Enterprise SaaS',
    highlights: [
      'Developed 10–12 scalable RESTful APIs in PHP and MongoDB supporting workspace management, client handling, and product configuration modules.',
      'Implemented JWT authentication and scope-based Role-Based Access Control (RBAC) across 20+ client-facing endpoints aligned with OWASP standards.',
      'Designed strict tenant isolation and quota-enforcement mechanisms at database and API layers for enterprise reliability.',
      'Delivered secure CRUD workflows using SOLID principles, design patterns, code reviews, and Git-based Agile sprints.',
    ],
  },
  education: {
    institution: 'Jaypee Institute of Information Technology (JIIT)',
    location: 'Noida, Uttar Pradesh',
    degree: 'B.Tech — Electronics & Communication Engineering',
    period: 'Aug 2023 – May 2027',
    cgpa: '8.5 / 10.0',
    coursework: [
      'Data Structures & Algorithms',
      'Database Management Systems',
      'Object-Oriented Programming',
      'Operating Systems',
      'Machine Learning',
      'Computer Networks',
    ],
  },
  achievements: [
    {
      title: '1st Place — BitBox 5.0 Intercollegiate Hackathon',
      date: 'Jan 2025',
      detail: 'Led a 4-member engineering team to victory among 50+ competing teams with the SAHYATRI real-time CV/IoT system.',
      metric: '1 / 50+ Teams',
    },
    {
      title: 'LeetCode Algorithmic Problem Solving',
      date: 'Ongoing',
      detail: 'Solved 132+ Data Structures & Algorithms problems focusing on graphs, dynamic programming, and time-space complexity.',
      metric: '132+ Solved',
    },
    {
      title: 'Blockchain & Cryptocurrency Fundamentals',
      date: 'Udemy · 20+ hrs',
      detail: 'Completed coursework covering blockchain architecture, Ethereum, Solidity smart contracts, Web3, and DApps.',
      metric: 'Certified',
    },
    {
      title: 'Complete Data Science, ML & NLP Bootcamp',
      date: 'Udemy · 40+ hrs',
      detail: 'In-progress specialization spanning supervised/unsupervised learning, CNNs, RNNs, and Transformer NLP pipelines.',
      metric: 'In Progress',
    },
  ],
  stackCategories: [
    'All',
    'Frontend & Motion',
    'Backend & Security',
    'ML / AI & Vision',
    'Cloud & Data',
  ],
  stackItems: [
    {
      name: 'TypeScript & JavaScript',
      category: 'Frontend & Motion',
      context: 'Strict type contracts across React UI & Node services',
    },
    {
      name: 'React.js & Tailwind CSS',
      category: 'Frontend & Motion',
      context: 'Responsive web interfaces & tokenized design systems',
    },
    {
      name: 'HTML5, CSS3 & GSAP',
      category: 'Frontend & Motion',
      context: 'Interactive halftone Canvas 2D, SVG & scroll choreography',
    },
    {
      name: 'Node.js & Express.js',
      category: 'Backend & Security',
      context: 'RESTful services, async streams & API gateways',
    },
    {
      name: 'FastAPI & Flask',
      category: 'Backend & Security',
      context: 'Python microservices, health checks & ML inference APIs',
    },
    {
      name: 'PHP (Multi-Tenant SaaS)',
      category: 'Backend & Security',
      context: 'SOLID CRUD modules & enterprise workspace APIs',
    },
    {
      name: 'JWT & OWASP RBAC',
      category: 'Backend & Security',
      context: 'Scope-based access control, tenant isolation & quotas',
    },
    {
      name: 'Python, C & C++',
      category: 'ML / AI & Vision',
      context: 'Multithreaded edge pipelines & 132+ DSA solutions',
    },
    {
      name: 'PyTorch & TensorFlow',
      category: 'ML / AI & Vision',
      context: 'CNNs, deep learning workflows & model evaluation',
    },
    {
      name: 'OpenCV & YOLOv8',
      category: 'ML / AI & Vision',
      context: 'Real-time Raspberry Pi vision & contour segmentation',
    },
    {
      name: 'NLP, Scikit-Learn & SymPy',
      category: 'ML / AI & Vision',
      context: 'Hybrid entity extraction, confidence scoring & symbolic math',
    },
    {
      name: 'MongoDB, PostgreSQL & MySQL',
      category: 'Cloud & Data',
      context: 'Multi-tenant schemas, indexing & SQL query optimization',
    },
    {
      name: 'AWS & Docker',
      category: 'Cloud & Data',
      context: 'Containerized services & cloud application deployment',
    },
    {
      name: 'Git, CI/CD & Linux',
      category: 'Cloud & Data',
      context: 'Automated checks, SSH environments & Agile code reviews',
    },
  ],
  techBalls: [
    { id: 'ts', name: 'TypeScript', logo: 'typescript', category: 'Frontend & Motion', context: 'Strict type contracts across UI & APIs', sizeWeight: 1.12 },
    { id: 'js', name: 'JavaScript', logo: 'javascript', category: 'Frontend & Motion', context: 'Async browser runtimes & DOM engines', sizeWeight: 1.0 },
    { id: 'react', name: 'React.js', logo: 'react', category: 'Frontend & Motion', context: 'Composable component & hook architectures', sizeWeight: 1.16 },
    { id: 'tw', name: 'Tailwind CSS', logo: 'tailwind', category: 'Frontend & Motion', context: 'Tokenized responsive design systems', sizeWeight: 1.04 },
    { id: 'html', name: 'HTML5 / CSS3', logo: 'html5', category: 'Frontend & Motion', context: 'Semantic markup, Canvas 2D & GPU CSS', sizeWeight: 0.94 },
    { id: 'gsap', name: 'GSAP', logo: 'gsap', category: 'Frontend & Motion', context: 'ScrollTrigger & timeline motion choreography', sizeWeight: 1.02 },
    { id: 'node', name: 'Node.js', logo: 'nodejs', category: 'Backend & Security', context: 'REST APIs, streams & Express services', sizeWeight: 1.1 },
    { id: 'fastapi', name: 'FastAPI', logo: 'fastapi', category: 'Backend & Security', context: 'Async Python microservice orchestration', sizeWeight: 1.12 },
    { id: 'flask', name: 'Flask', logo: 'flask', category: 'Backend & Security', context: 'ML inference endpoints & MVC web apps', sizeWeight: 0.96 },
    { id: 'php', name: 'PHP', logo: 'php', category: 'Backend & Security', context: 'Multi-tenant SaaS RESTful CRUD modules', sizeWeight: 0.98 },
    { id: 'sec', name: 'JWT / RBAC', logo: 'security', category: 'Backend & Security', context: 'OWASP scope auth & tenant isolation', sizeWeight: 1.06 },
    { id: 'py', name: 'Python', logo: 'python', category: 'ML / AI & Vision', context: 'CV/NLP pipelines & multithreaded I/O', sizeWeight: 1.16 },
    { id: 'torch', name: 'PyTorch', logo: 'pytorch', category: 'ML / AI & Vision', context: 'Deep learning training & CNN evaluation', sizeWeight: 1.04 },
    { id: 'tf', name: 'TensorFlow', logo: 'tensorflow', category: 'ML / AI & Vision', context: 'Neural model architectures & inference', sizeWeight: 1.0 },
    { id: 'cv', name: 'OpenCV', logo: 'opencv', category: 'ML / AI & Vision', context: 'Contour segmentation & YOLOv8 edge vision', sizeWeight: 1.08 },
    { id: 'cpp', name: 'C / C++', logo: 'cpp', category: 'ML / AI & Vision', context: '132+ LeetCode DSA & systems foundations', sizeWeight: 0.94 },
    { id: 'mongo', name: 'MongoDB', logo: 'mongodb', category: 'Cloud & Data', context: 'Multi-tenant collections & quota schemas', sizeWeight: 1.08 },
    { id: 'pg', name: 'PostgreSQL', logo: 'postgresql', category: 'Cloud & Data', context: 'Relational modeling & SQL optimization', sizeWeight: 1.04 },
    { id: 'sql', name: 'MySQL', logo: 'mysql', category: 'Cloud & Data', context: 'Indexed queries & transactional schemas', sizeWeight: 0.92 },
    { id: 'docker', name: 'Docker', logo: 'docker', category: 'Cloud & Data', context: 'Reproducible containerized deployments', sizeWeight: 1.08 },
    { id: 'aws', name: 'AWS', logo: 'aws', category: 'Cloud & Data', context: 'Cloud hosting, storage & service ops', sizeWeight: 1.02 },
    { id: 'git', name: 'Git & CI', logo: 'git', category: 'Cloud & Data', context: 'Branch workflows & automated checks', sizeWeight: 0.96 },
    { id: 'linux', name: 'Linux', logo: 'linux', category: 'Cloud & Data', context: 'Shell tooling, processes & servers', sizeWeight: 0.94 },
  ],
  marqueeRows: {
    top: [
      'TypeScript',
      'React.js',
      'Node.js',
      'FastAPI',
      'PHP',
      'Python',
      'JWT & RBAC',
      'Tailwind CSS',
    ],
    bottom: [
      'MongoDB',
      'PostgreSQL',
      'YOLOv8',
      'OpenCV',
      'PyTorch',
      'Docker',
      'AWS',
      'Git & CI/CD',
    ],
  },
  appConsole: {
    title: 'Multi-Service API & Edge Pipeline Monitor',
    subtitle:
      'Live telemetry inspector for Shivam Kashyap’s production & hackathon services — run a health probe or inspect loading, empty, and upstream-fallback error states.',
    endpoints: [
      {
        id: 'ep-sahyatri',
        service: 'SAHYATRI Edge Node',
        route: '/api/v1/cv/stream-health',
        ownerSystem: 'SAHYATRI',
        method: 'WS',
        p95Ms: 84,
        accuracyOrSla: '95.0% CV acc',
        statusCode: 200,
        lastChecked: '2026-12-08 22:18 IST',
        fallbackActive: false,
        notes: 'Raspberry Pi YOLOv8 multithreaded buffer · 1000+ test images verified',
      },
      {
        id: 'ep-nutrivision',
        service: 'Nutri-Vision Gateway',
        route: '/api/v2/nutrition/analyze',
        ownerSystem: 'Nutri-Vision',
        method: 'POST',
        p95Ms: 312,
        accuracyOrSla: '500+ users',
        statusCode: 200,
        lastChecked: '2026-12-08 22:18 IST',
        fallbackActive: false,
        notes: 'FastAPI orchestrator (LogMeal + USDA + Nutritionix + Edamam)',
      },
      {
        id: 'ep-digiflute',
        service: 'DigiFlute Tenant Auth',
        route: '/api/v1/workspaces/rbac',
        ownerSystem: 'DigiFlute',
        method: 'GET',
        p95Ms: 42,
        accuracyOrSla: '20+ RBAC routes',
        statusCode: 200,
        lastChecked: '2026-12-08 22:17 IST',
        fallbackActive: false,
        notes: 'JWT scope validation + MongoDB tenant quota enforcement',
      },
      {
        id: 'ep-mathsolver',
        service: 'Math Solver CNN',
        route: '/api/v1/ocr/solve-expr',
        ownerSystem: 'Math Solver',
        method: 'POST',
        p95Ms: 194,
        accuracyOrSla: '89% CNN / 85% seg',
        statusCode: 200,
        lastChecked: '2026-12-08 22:16 IST',
        fallbackActive: false,
        notes: 'OpenCV contour segmentation + CNN + SymPy symbolic evaluation',
      },
    ],
  },
  contact: {
    eyebrow: '05 // NEXT STEP',
    headingLead: 'Need a ',
    headingEmphasis: 'full-stack & systems-minded',
    headingTail: ' developer?',
    subheading:
      'Based in Faridabad, India (B.Tech at JIIT Noida, CGPA 8.5). Reach out for software engineering internships, backend/full-stack roles, or technical collaborations.',
    footerNote: 'Shivam Kashyap · Built with React, TypeScript, GSAP, Lenis & Canvas 2D.',
  },
};
