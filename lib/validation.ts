import { z } from 'zod';

export function sanitizeExternalUrl(raw?: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

const optionalUrlSchema = z
  .string()
  .trim()
  .max(500, 'URL must be 500 characters or fewer.')
  .optional()
  .nullable()
  .transform((val) => (val ? val : null))
  .refine(
    (val) => {
      if (!val) return true;
      return sanitizeExternalUrl(val) !== null;
    },
    { message: 'Only valid http:// or https:// URLs are allowed.' }
  );

export const projectCategorySchema = z.enum(['frontend', 'fullstack', 'ai']);

export const roleFocusSchema = z.enum(['base', 'frontend', 'fullstack', 'ai']);

export const projectPayloadSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, 'Title must be at least 2 characters.')
    .max(120, 'Title must be 120 characters or fewer.'),
  subtitle: z
    .string()
    .trim()
    .min(2, 'Subtitle must be at least 2 characters.')
    .max(160, 'Subtitle must be 160 characters or fewer.'),
  organization: z
    .string()
    .trim()
    .min(2, 'Organization or context is required.')
    .max(120, 'Organization must be 120 characters or fewer.'),
  period: z
    .string()
    .trim()
    .min(2, 'Timeframe is required.')
    .max(60, 'Timeframe must be 60 characters or fewer.'),
  roleFocus: z
    .array(projectCategorySchema)
    .min(1, 'Select at least one focus area.')
    .max(3),
  summary: z
    .string()
    .trim()
    .min(10, 'Summary must be at least 10 characters.')
    .max(600, 'Summary must be 600 characters or fewer.'),
  challenge: z
    .string()
    .trim()
    .min(10, 'Challenge description must be at least 10 characters.')
    .max(1500, 'Challenge description must be 1500 characters or fewer.'),
  architecture: z
    .string()
    .trim()
    .min(10, 'Architecture description must be at least 10 characters.')
    .max(1500, 'Architecture description must be 1500 characters or fewer.'),
  outcomes: z
    .array(z.string().trim().min(2).max(260))
    .min(1, 'Add at least one outcome.')
    .max(8, 'Keep outcomes to 8 items or fewer.'),
  techStack: z
    .array(z.string().trim().min(1).max(60))
    .min(1, 'Add at least one technology.')
    .max(20, 'Keep technologies to 20 items or fewer.'),
  liveUrl: optionalUrlSchema,
  repoUrl: optionalUrlSchema,
  featured: z.boolean().optional().default(false),
  sortOrder: z.number().int().min(0).max(999).optional().default(100),
});

export const contactPayloadSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Please enter your name.')
    .max(100, 'Name must be 100 characters or fewer.'),
  email: z
    .string()
    .trim()
    .email('Please enter a valid email address.')
    .max(160, 'Email must be 160 characters or fewer.'),
  subject: z
    .string()
    .trim()
    .min(2, 'Please include a brief subject or role title.')
    .max(140, 'Subject must be 140 characters or fewer.'),
  message: z
    .string()
    .trim()
    .min(10, 'Message must be at least 10 characters.')
    .max(3000, 'Message must be 3000 characters or fewer.'),
  roleFocus: roleFocusSchema.default('base'),
});

export const ownerPasscodeSchema = z.object({
  passcode: z
    .string()
    .min(6, 'Passcode must be at least 6 characters.')
    .max(128, 'Passcode must be 128 characters or fewer.'),
});

export const ownerLoginSchema = z.object({
  passcode: z
    .string()
    .min(1, 'Please enter your passcode.')
    .max(128, 'Passcode must be 128 characters or fewer.'),
});

export function slugifyTitle(title: string): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  return base || 'project';
}
