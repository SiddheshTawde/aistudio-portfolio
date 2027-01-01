export type RoleFocus = 'base' | 'frontend' | 'fullstack' | 'ai';

export type ProjectCategory = 'frontend' | 'fullstack' | 'ai';

export type ShowcaseFilter = 'all' | ProjectCategory;

export interface Project {
  id: number;
  slug: string;
  title: string;
  subtitle: string;
  organization: string;
  period: string;
  roleFocus: ProjectCategory[];
  summary: string;
  challenge: string;
  architecture: string;
  outcomes: string[];
  techStack: string[];
  liveUrl: string | null;
  repoUrl: string | null;
  isCore: boolean;
  featured: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectPayload {
  title: string;
  subtitle: string;
  organization: string;
  period: string;
  roleFocus: ProjectCategory[];
  summary: string;
  challenge: string;
  architecture: string;
  outcomes: string[];
  techStack: string[];
  liveUrl?: string | null;
  repoUrl?: string | null;
  featured?: boolean;
  sortOrder?: number;
}

export interface ContactPayload {
  name: string;
  email: string;
  subject: string;
  message: string;
  roleFocus: RoleFocus;
}

export interface ContactConfirmation {
  id: number;
  name: string;
  createdAt: string;
}

export interface ContactMessage {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  roleFocus: RoleFocus;
  createdAt: string;
}

export interface OwnerStatus {
  mode: 'env' | 'claimed' | 'unconfigured';
  authenticated: boolean;
}

export interface OwnerSessionResponse {
  token: string;
  expiresAt: string;
  mode: 'env' | 'claimed';
}

export interface TailoredExperienceItem {
  id: string;
  role: string;
  company: string;
  context: string;
  location: string;
  period: string;
  bullets: string[];
}

export interface TailoredSkillGroup {
  category: string;
  items: string[];
}

export interface TailoredResumeData {
  targetRole: string;
  headline: string;
  summary: string;
  matchedKeywords: string[];
  experience: TailoredExperienceItem[];
  skills: TailoredSkillGroup[];
}

export interface GenerateResumeResponse {
  tailoredResume: TailoredResumeData;
  pdfBase64: string;
  filename: string;
  bulletsIncluded: number;
  pageCount: number;
}
