import fs from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';
import type { Project, ProjectCategory } from '@/lib/types';

interface ProjectRow {
  id: number;
  slug: string;
  title: string;
  subtitle: string;
  organization: string;
  period: string;
  role_focus: string;
  summary: string;
  challenge: string;
  architecture: string;
  outcomes_json: string;
  tech_stack_json: string;
  live_url: string | null;
  repo_url: string | null;
  is_core: number;
  featured: number;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

const DEFAULT_DB_PATH = path.resolve(process.cwd(), 'data', 'app.sqlite');

function resolveDatabasePath(): string {
  const configured = process.env.SQLITE_PATH?.trim();
  if (!configured) return DEFAULT_DB_PATH;
  return path.isAbsolute(configured)
    ? configured
    : path.resolve(process.cwd(), configured);
}

const globalForSqlite = globalThis as unknown as {
  __portfolioSqlite?: Database.Database;
};

function initializeSchema(db: Database.Database): void {
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');

  db.exec(`
    CREATE TABLE IF NOT EXISTS projects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      subtitle TEXT NOT NULL,
      organization TEXT NOT NULL,
      period TEXT NOT NULL,
      role_focus TEXT NOT NULL,
      summary TEXT NOT NULL,
      challenge TEXT NOT NULL,
      architecture TEXT NOT NULL,
      outcomes_json TEXT NOT NULL,
      tech_stack_json TEXT NOT NULL,
      live_url TEXT,
      repo_url TEXT,
      is_core INTEGER NOT NULL DEFAULT 0,
      featured INTEGER NOT NULL DEFAULT 0,
      sort_order INTEGER NOT NULL DEFAULT 100,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS contact_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      subject TEXT NOT NULL,
      message TEXT NOT NULL,
      role_focus TEXT NOT NULL DEFAULT 'base',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS app_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS owner_sessions (
      token_hash TEXT PRIMARY KEY,
      created_at TEXT NOT NULL,
      expires_at TEXT NOT NULL
    );
  `);
}

const CORE_SEED_PROJECTS = [
  {
    slug: 'us-bank-smb-banking-portal',
    title: 'U.S. Bank SMB Banking Portal',
    subtitle: 'Micro-frontend platform, Shield UI & AI delivery agents',
    organization: 'Tata Consultancy Services · Client: U.S. Bank',
    period: 'Mar 2024 – Present',
    roleFocus: ['frontend', 'fullstack', 'ai'] as ProjectCategory[],
    summary:
      'Composed a multi-team banking host shell with 19 micro-frontends inside a Turborepo monorepo, modernized Vite build tooling, and introduced AI agents for Figma verification, accessibility fixes, and merge request reviews.',
    challenge:
      'Multiple engineering squads needed to ship small and medium business banking capabilities independently without drifting on UI consistency, slowing down CI builds, or increasing manual QA and security hardening overhead across environments.',
    architecture:
      'Structured 7 React and TypeScript applications in a Turborepo monorepo using Module Federation to compose a single host shell with 19 micro-frontends. Standardized UI primitives on the Shield design system, shadcn/ui, Radix, and Tailwind CSS v4. Upgraded bundlers to Vite 8 (Rolldown) and Vitest 4, hardened runtime delivery with Content Security Policy, HSTS, and non-root Docker images across GitLab CI per-app pipelines, and embedded CRAFT AI-assisted workflows using GitHub Copilot, Claude Code, and MCP agents.',
    outcomes: [
      'Cut production build times by 45% and test runtime by 30% via Vite 8 (Rolldown) and Vitest 4.',
      'Reduced feature UI development effort by 35% through Shield, shadcn/ui, Radix, and Tailwind CSS v4.',
      'Shortened design-to-merge cycle time by 30% with the CRAFT AI-assisted delivery framework.',
      'Saved approximately 12 engineering hours per week using custom UI, accessibility, and MR review agents.',
      'Reduced average CI pipeline runtime by 40% migrating from Jenkins to GitLab CI with SonarQube and container scanning.',
    ],
    techStack: [
      'React',
      'TypeScript',
      'Turborepo',
      'Module Federation',
      'Vite 8',
      'Vitest 4',
      'shadcn/ui',
      'Radix',
      'Tailwind CSS v4',
      'Docker',
      'GitLab CI',
      'Claude Code & MCP',
    ],
    liveUrl: null,
    repoUrl: null,
    isCore: 1,
    featured: 1,
    sortOrder: 1,
  },
  {
    slug: 'applied-materials-equipment-analytics',
    title: 'Semiconductor Equipment Analytics',
    subtitle: 'High-density D3.js telemetry UI & FastAPI services',
    organization: 'Infosys · Client: Applied Materials',
    period: 'Jan 2022 – Feb 2024',
    roleFocus: ['frontend', 'fullstack'] as ProjectCategory[],
    summary:
      'Engineered real-time diagnostic interfaces and interactive D3.js visualizations rendering 100K+ equipment data points for 500+ semiconductor engineers worldwide, backed by Python FastAPI REST and GraphQL services.',
    challenge:
      'Global hardware and process engineers needed to diagnose large volumes of semiconductor tool telemetry quickly without sluggish browser rendering, slow API responses, or brittle manual regression testing across releases.',
    architecture:
      'Built modular React, Redux, and TypeScript workspace views integrated with custom D3.js chart pipelines tuned to render 100K+ process points smoothly. Paired the front end with Python FastAPI services unifying REST and GraphQL endpoints, and established automated Playwright end-to-end test suites covering critical diagnostic workflows.',
    outcomes: [
      'Rendered 100K+ equipment and process data points interactively, cutting engineering analysis time by 40%.',
      'Improved p95 API response time by 35% across integrated FastAPI REST and GraphQL services.',
      'Raised automated Playwright end-to-end coverage from 40% to 80%, reducing regression effort by 60%.',
      'Resolved customer-reported defects 25% faster through close collaboration with global product teams.',
    ],
    techStack: [
      'React',
      'Redux',
      'TypeScript',
      'D3.js',
      'Python',
      'FastAPI',
      'REST',
      'GraphQL',
      'Playwright',
    ],
    liveUrl: null,
    repoUrl: null,
    isCore: 1,
    featured: 1,
    sortOrder: 2,
  },
  {
    slug: 'thebpr-visual-sop-platform',
    title: 'TheBPR Visual SOP Platform',
    subtitle: 'Cloud authoring SaaS, serverless Node APIs & S3 media',
    organization: 'Optimum Output · Product: TheBPR',
    period: 'May 2018 – Dec 2021',
    roleFocus: ['fullstack', 'frontend'] as ProjectCategory[],
    summary:
      'Led core product engineering for a visual Standard Operating Procedures platform supporting 10,000+ users with approvals, version history, QR onboarding, and serverless AWS Lambda APIs handling 1M+ monthly requests.',
    challenge:
      'Operations teams needed to author, approve, version, and distribute media-rich visual procedures reliably across desktop, tablet, and shop-floor mobile devices with fast media delivery and simple team onboarding.',
    architecture:
      'Developed core front-end workflows in React, Next.js, Redux, and Material UI backed by serverless Node.js, Express, and AWS Lambda APIs. Built direct photo and video upload and delivery pipelines on Amazon S3, implemented role-based access control with QR-code procedure sharing, and mentored three junior developers across responsive releases.',
    outcomes: [
      'Supported 10,000+ users with visual SOP authoring, approval workflows, and version history.',
      'Handled 1M+ API requests per month at 99.9% availability using Node.js, Express, and AWS Lambda.',
      'Reduced photo and video load time by 50% with optimized Amazon S3 upload and delivery pipelines.',
      'Cut customer onboarding time by 30% through role-based access control and QR-code access.',
    ],
    techStack: [
      'React',
      'Next.js',
      'Redux',
      'Material UI',
      'Node.js',
      'Express.js',
      'AWS Lambda',
      'Amazon S3',
      'Figma',
    ],
    liveUrl: null,
    repoUrl: null,
    isCore: 1,
    featured: 1,
    sortOrder: 3,
  },
];

function seedCoreProjects(db: Database.Database): void {
  const countRow = db
    .prepare('SELECT COUNT(*) AS count FROM projects WHERE is_core = 1')
    .get() as { count: number };

  if (countRow.count > 0) return;

  const now = new Date().toISOString();
  const insert = db.prepare(`
    INSERT OR IGNORE INTO projects (
      slug, title, subtitle, organization, period, role_focus,
      summary, challenge, architecture, outcomes_json, tech_stack_json,
      live_url, repo_url, is_core, featured, sort_order, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const transaction = db.transaction(() => {
    for (const project of CORE_SEED_PROJECTS) {
      insert.run(
        project.slug,
        project.title,
        project.subtitle,
        project.organization,
        project.period,
        project.roleFocus.join(','),
        project.summary,
        project.challenge,
        project.architecture,
        JSON.stringify(project.outcomes),
        JSON.stringify(project.techStack),
        project.liveUrl,
        project.repoUrl,
        project.isCore,
        project.featured,
        project.sortOrder,
        now,
        now
      );
    }
  });

  transaction();
}

export function getDb(): Database.Database {
  if (globalForSqlite.__portfolioSqlite) {
    return globalForSqlite.__portfolioSqlite;
  }

  const dbPath = resolveDatabasePath();
  const dir = path.dirname(dbPath);
  fs.mkdirSync(dir, { recursive: true });

  const db = new Database(dbPath);
  initializeSchema(db);
  seedCoreProjects(db);

  globalForSqlite.__portfolioSqlite = db;
  return db;
}

function safeParseJsonArray(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === 'string')
      : [];
  } catch {
    return [];
  }
}

export function mapProjectRow(row: ProjectRow): Project {
  const validCategories = new Set<ProjectCategory>([
    'frontend',
    'fullstack',
    'ai',
  ]);
  const roleFocus = row.role_focus
    .split(',')
    .map((entry) => entry.trim() as ProjectCategory)
    .filter((entry) => validCategories.has(entry));

  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    subtitle: row.subtitle,
    organization: row.organization,
    period: row.period,
    roleFocus: roleFocus.length > 0 ? roleFocus : ['frontend'],
    summary: row.summary,
    challenge: row.challenge,
    architecture: row.architecture,
    outcomes: safeParseJsonArray(row.outcomes_json),
    techStack: safeParseJsonArray(row.tech_stack_json),
    liveUrl: row.live_url,
    repoUrl: row.repo_url,
    isCore: row.is_core === 1,
    featured: row.featured === 1,
    sortOrder: row.sort_order,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
