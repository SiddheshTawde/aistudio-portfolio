import type { ProjectCategory, RoleFocus } from '@/lib/types';

export const RESUME_PDF_PATH =
  '/assets/aistudio/Siddhesh_Tawde_-_Resume__Base__feeac6cb.pdf';

export const RESUME_PDF_FILENAME = 'Siddhesh_Tawde_-_Resume_Base.pdf';

export const PROFILE = {
  name: 'Siddhesh Tawde',
  headline: 'Senior Software Engineer',
  specialty: 'Front-End, Full-Stack & Applied AI',
  location: 'Mumbai, India',
  phone: '+91 9769381889',
  email: 'siddheshtawde35@gmail.com',
  linkedinUrl: 'https://linkedin.com/in/tawdesiddhesh',
  linkedinLabel: 'linkedin.com/in/tawdesiddhesh',
  githubUrl: 'https://github.com/SiddheshTawde',
  githubLabel: 'github.com/SiddheshTawde',
  education: {
    degree: 'Bachelor of Engineering, Computer Engineering',
    institution: 'University of Mumbai',
    period: 'Jun 2012 – May 2017',
    score: 'CGPA 5.59',
  },
};

export interface RoleFocusMeta {
  id: RoleFocus;
  label: string;
  shortLabel: string;
  headline: string;
  summary: string;
  emphasisNote: string;
  metrics: { value: string; label: string; context: string }[];
}

export const ROLE_FOCUS_OPTIONS: RoleFocusMeta[] = [
  {
    id: 'base',
    label: 'General',
    shortLabel: 'All',
    headline: 'Building resilient web platforms from architecture to AI workflows.',
    summary:
      'Senior software engineer with 8+ years of experience building web platforms for banking, semiconductor and SaaS products. Deep expertise in React, TypeScript and micro-frontend architecture, with full-stack delivery in Node.js, Python (FastAPI) and AWS. Builds AI agents and AI-assisted workflows that automate design verification, accessibility fixes and code review.',
    emphasisNote:
      'Showing full balanced experience across front-end architecture, back-end APIs, cloud delivery, and applied AI.',
    metrics: [
      { value: '8+', label: 'Years experience', context: 'Banking, semiconductor & SaaS' },
      { value: '19', label: 'Micro-frontends', context: 'Composed via Module Federation' },
      { value: '45%', label: 'Faster builds', context: 'Vite 8 (Rolldown) migration' },
      { value: '12 hrs', label: 'Saved weekly', context: 'Automated AI review agents' },
    ],
  },
  {
    id: 'frontend',
    label: 'Front-End Lead',
    shortLabel: 'Front-End',
    headline: 'Micro-frontend systems, design systems, and measurable UI speed.',
    summary:
      'Senior front-end engineer specializing in React, TypeScript, Turborepo monorepos, and Module Federation at enterprise scale. Crafts accessible UI libraries with shadcn/ui, Radix, and Tailwind CSS v4 while pushing build performance with Vite 8 and automated E2E confidence via Playwright and Vitest.',
    emphasisNote:
      'Highlighting micro-frontend architecture, design systems, visualization performance, and automated UI testing.',
    metrics: [
      { value: '19', label: 'Micro-frontends', context: '7 apps in a Turborepo monorepo' },
      { value: '35%', label: 'Less UI effort', context: 'Shield, shadcn/ui & Tailwind v4' },
      { value: '100K+', label: 'Data points', context: 'Interactive D3.js rendering' },
      { value: '80%', label: 'E2E coverage', context: 'Doubled from 40% via Playwright' },
    ],
  },
  {
    id: 'fullstack',
    label: 'Full-Stack Engineer',
    shortLabel: 'Full-Stack',
    headline: 'End-to-end delivery from responsive interfaces to serverless APIs.',
    summary:
      'Full-stack engineer bridging React and Next.js interfaces with Node.js, Express, Python FastAPI, REST/GraphQL APIs, and AWS infrastructure. Experienced hardening containerized front ends with CSP/HSTS, streamlining CI/CD pipelines on GitLab CI, and shipping reliable cloud products serving 10,000+ users.',
    emphasisNote:
      'Highlighting API design, AWS serverless backends, container security, and CI/CD pipeline engineering.',
    metrics: [
      { value: '1M+', label: 'Monthly requests', context: 'Node.js & AWS Lambda at 99.9%' },
      { value: '35%', label: 'Faster p95 APIs', context: 'FastAPI, REST & GraphQL tuning' },
      { value: '50%', label: 'Faster media', context: 'Amazon S3 upload & delivery' },
      { value: '40%', label: 'Shorter CI', context: 'Jenkins to GitLab CI migration' },
    ],
  },
  {
    id: 'ai',
    label: 'Applied AI Engineer',
    shortLabel: 'Applied AI',
    headline: 'Practical AI agents that accelerate engineering teams safely.',
    summary:
      'Senior software engineer pairing production web engineering with applied AI delivery. Implements AI-assisted workflows (GitHub Copilot, Claude Code, MCP) and builds custom agents that check UI against Figma designs, remediate accessibility gaps, and review merge requests inside enterprise banking delivery.',
    emphasisNote:
      'Highlighting AI agent engineering, CRAFT delivery workflows, and developer productivity automation.',
    metrics: [
      { value: '12 hrs', label: 'Saved weekly', context: 'UI, a11y & MR review agents' },
      { value: '30%', label: 'Faster merge cycle', context: 'CRAFT AI-assisted delivery' },
      { value: '45%', label: 'Build speedup', context: 'Faster feedback loops for teams' },
      { value: '30%', label: 'Faster tests', context: 'Vitest 4 automated verification' },
    ],
  },
];

export interface ExperienceBullet {
  text: string;
  tags: ProjectCategory[];
}

export interface ExperienceRole {
  id: string;
  role: string;
  company: string;
  context: string;
  location: string;
  period: string;
  bullets: ExperienceBullet[];
}

export const EXPERIENCE_ROLES: ExperienceRole[] = [
  {
    id: 'tcs',
    role: 'IT Analyst',
    company: 'Tata Consultancy Services',
    context: 'Client: U.S. Bank, Small and Medium Business (SMB) Banking Portal',
    location: 'Mumbai',
    period: 'Mar 2024 – Present',
    bullets: [
      {
        text: 'Build a Turborepo monorepo of 7 React and TypeScript applications, using Module Federation to compose a host shell with 19 micro-frontends across multiple teams.',
        tags: ['frontend', 'fullstack'],
      },
      {
        text: 'Upgraded Vite apps to Vite 8 (Rolldown) and Vitest 4, cutting production build times by 45% and test runtime by 30%.',
        tags: ['frontend', 'ai'],
      },
      {
        text: 'Designed reusable UI with the Shield design system, shadcn/ui, Radix and Tailwind CSS v4, reducing feature UI development effort by 35%.',
        tags: ['frontend'],
      },
      {
        text: 'Adopted the CRAFT AI-assisted delivery framework (GitHub Copilot, Claude Code) on the portal for planning, API contracts, build and review, shortening design-to-merge cycle time by 30%.',
        tags: ['ai', 'fullstack'],
      },
      {
        text: 'Built AI agents that check UI against Figma designs and responsive layouts, fix accessibility gaps and review merge requests, saving about 12 engineering hours per week.',
        tags: ['ai', 'frontend'],
      },
      {
        text: 'Hardened the front end with Content Security Policy, HSTS and runtime configuration in non-root Docker images, so one image deploys to every environment.',
        tags: ['fullstack'],
      },
      {
        text: 'Contributed to the move from Jenkins to GitLab CI with per-app pipelines, SonarQube and container scanning, reducing average pipeline time by 40%.',
        tags: ['fullstack', 'ai'],
      },
    ],
  },
  {
    id: 'infosys',
    role: 'Senior Associate Consultant',
    company: 'Infosys',
    context: 'Client: Applied Materials, Semiconductor Engineering Software',
    location: 'Pune',
    period: 'Jan 2022 – Feb 2024',
    bullets: [
      {
        text: 'Developed React, Redux and TypeScript interfaces for semiconductor equipment software used by 500+ engineers worldwide.',
        tags: ['frontend'],
      },
      {
        text: 'Built interactive D3.js visualizations for equipment and process data, rendering 100K+ data points and reducing analysis time by 40%.',
        tags: ['frontend'],
      },
      {
        text: 'Designed Python FastAPI services and integrated REST and GraphQL APIs, improving p95 response time by 35%.',
        tags: ['fullstack'],
      },
      {
        text: 'Introduced Playwright end-to-end tests for critical workflows, raising automated coverage from 40% to 80% and cutting regression effort by 60%.',
        tags: ['frontend', 'ai'],
      },
      {
        text: 'Partnered with global product and engineering teams to turn requirements into releases, resolving customer-reported defects 25% faster.',
        tags: ['fullstack'],
      },
    ],
  },
  {
    id: 'optimum-output',
    role: 'Senior Software Developer',
    company: 'Optimum Output',
    context: 'Product: TheBPR, a cloud platform for visual Standard Operating Procedures',
    location: 'Mumbai',
    period: 'May 2018 – Dec 2021',
    bullets: [
      {
        text: 'Built core product features in React, Next.js, Redux and Material UI for visual SOP authoring, approvals and version history, supporting 10,000+ users.',
        tags: ['frontend', 'fullstack'],
      },
      {
        text: 'Developed serverless back-end APIs with Node.js, Express and AWS Lambda, handling 1M+ requests per month at 99.9% availability.',
        tags: ['fullstack'],
      },
      {
        text: 'Implemented photo and video upload and delivery on Amazon S3, reducing media load time by 50%.',
        tags: ['fullstack'],
      },
      {
        text: 'Delivered role-based access control and QR-code access to procedures, cutting customer onboarding time by 30%.',
        tags: ['fullstack', 'frontend'],
      },
      {
        text: 'Translated Figma designs into responsive interfaces across desktop, tablet and mobile, and mentored 3 junior developers.',
        tags: ['frontend'],
      },
    ],
  },
];

export interface SkillGroup {
  id: string;
  title: string;
  items: string[];
  tags: ProjectCategory[];
}

export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: 'frontend',
    title: 'Front end',
    items: [
      'React',
      'Next.js',
      'Redux',
      'TanStack (Query, Router, Table)',
      'Zustand',
      'Module Federation',
      'D3.js',
      'Tailwind CSS',
      'shadcn/ui',
      'Radix',
      'Material UI',
    ],
    tags: ['frontend'],
  },
  {
    id: 'ai',
    title: 'Applied AI',
    items: [
      'AI agents',
      'AI-assisted software delivery',
      'GitHub Copilot',
      'Claude Code',
      'Model Context Protocol (MCP)',
    ],
    tags: ['ai'],
  },
  {
    id: 'backend',
    title: 'Back end and APIs',
    items: ['Node.js', 'Express.js', 'FastAPI', 'REST', 'GraphQL', 'OpenAPI'],
    tags: ['fullstack'],
  },
  {
    id: 'languages',
    title: 'Languages',
    items: ['TypeScript', 'JavaScript (ES6+)', 'Python', 'HTML5', 'CSS', 'SCSS'],
    tags: ['frontend', 'fullstack', 'ai'],
  },
  {
    id: 'cloud',
    title: 'Cloud and DevOps',
    items: ['AWS Lambda', 'Amazon S3', 'Docker', 'Nginx', 'GitLab CI', 'Turborepo'],
    tags: ['fullstack'],
  },
  {
    id: 'testing',
    title: 'Testing and quality',
    items: ['Vitest', 'Jest', 'Playwright', 'SonarQube', 'Biome', 'ESLint'],
    tags: ['frontend', 'ai'],
  },
  {
    id: 'tools',
    title: 'Tools',
    items: ['Vite', 'Webpack', 'Git', 'Jira', 'Figma'],
    tags: ['frontend', 'fullstack', 'ai'],
  },
];
