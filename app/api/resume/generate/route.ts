import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getGeminiClient } from '@/lib/gemini';
import { generateOnePageResumePdf } from '@/lib/resume/generate-pdf';
import { EXPERIENCE_ROLES, PROFILE, SKILL_GROUPS } from '@/lib/resume-data';
import type { TailoredResumeData } from '@/lib/types';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const requestSchema = z.object({
  targetRole: z
    .string()
    .trim()
    .min(2, 'Please enter a target role title.')
    .max(120, 'Role title must be 120 characters or fewer.'),
  jobDescription: z
    .string()
    .trim()
    .max(8000, 'Job description must be 8,000 characters or fewer.')
    .optional()
    .default(''),
});

const tailoredResponseSchema = z.object({
  headline: z.string().min(3).max(120),
  summary: z.string().min(30).max(520),
  matchedKeywords: z.array(z.string().min(1).max(60)).max(12),
  experience: z
    .array(
      z.object({
        id: z.string(),
        bullets: z.array(z.string().min(10).max(260)).min(2).max(6),
      })
    )
    .length(EXPERIENCE_ROLES.length),
  skills: z
    .array(
      z.object({
        category: z.string().min(2).max(40),
        items: z.array(z.string().min(1).max(60)).min(1).max(14),
      })
    )
    .min(3)
    .max(7),
});

function buildSafeFilename(targetRole: string): string {
  const cleaned = targetRole
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 48);
  return `Siddhesh_Tawde_${cleaned || 'Tailored'}_Resume.pdf`;
}

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: 'Invalid JSON request body.' },
      { status: 400 }
    );
  }

  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          parsed.error.issues[0]?.message ??
          'Please enter a target role title.',
      },
      { status: 400 }
    );
  }

  const { targetRole, jobDescription } = parsed.data;

  let ai;
  try {
    ai = getGeminiClient();
  } catch {
    return NextResponse.json(
      {
        error:
          'GEMINI_API_KEY is not configured. Please add it in Settings -> Secrets to generate customized resumes.',
      },
      { status: 503 }
    );
  }

  const sourcePayload = {
    candidate: PROFILE,
    experience: EXPERIENCE_ROLES.map((r) => ({
      id: r.id,
      role: r.role,
      company: r.company,
      period: r.period,
      context: r.context,
      bullets: r.bullets.map((b) => b.text),
    })),
    skills: SKILL_GROUPS.map((g) => ({
      category: g.title,
      items: g.items,
    })),
  };

  const systemInstruction = `You are a precise technical resume editor customizing Siddhesh Tawde's verified resume to fit cleanly on EXACTLY ONE US Letter page for a specific target role and job description.

STRICT ACCURACY RULES:
1. ONLY use facts, technologies, metrics, employers, titles, and dates present in the provided SOURCE RESUME JSON.
2. NEVER invent, exaggerate, or fabricate skills, tools, employers, certifications, degrees, or metrics that are not in the source resume.
3. Return every experience entry using its exact "id" ("tcs", "infosys", "optimum-output") in reverse chronological order.
4. Select and lightly tighten the most relevant bullets for the target role/JD:
   - "tcs": 4 to 5 concise bullets
   - "infosys": 3 to 4 concise bullets
   - "optimum-output": 3 to 4 concise bullets
   Keep every bullet punchy (ideally 16-26 words) while preserving concrete metrics (e.g., 45%, 30%, 35%, 19 micro-frontends, 12 hrs/week, 100K+ data points, 1M+ req/mo).
5. Write a concise 1-line "headline" (e.g. "Senior Software Engineer | React, TypeScript & Micro-Frontends") reflecting the target role honestly based on Siddhesh's real experience.
6. Write a tight 2-to-3 sentence "summary" (max ~340 characters) emphasizing real experience matching the role/JD.
7. Reorder the "skills" categories and items so technologies matching the role/JD appear first. Only include real skills from the source resume. Keep categories compact (5 to 7 categories total).
8. In "matchedKeywords", list up to 8 genuine overlapping keywords/technologies between the target role/JD and Siddhesh's real resume.`;

  const userPrompt = [
    `TARGET ROLE: ${targetRole}`,
    jobDescription
      ? `JOB DESCRIPTION:\n${jobDescription}`
      : 'JOB DESCRIPTION: (Not provided — tailor directly to the target role title above.)',
    `SOURCE RESUME JSON:\n${JSON.stringify(sourcePayload)}`,
  ].join('\n\n');

  let rawOutputText: string | undefined;
  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction: systemInstruction,
      input: userPrompt,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            headline: {
              type: 'string',
              description: 'Concise 1-line role headline matching Siddhesh real strengths.',
            },
            summary: {
              type: 'string',
              description: '2-3 sentence tailored professional summary (under 360 chars).',
            },
            matchedKeywords: {
              type: 'array',
              items: { type: 'string' },
              description: 'Up to 8 overlapping verified keywords from the resume.',
            },
            experience: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  id: { type: 'string' },
                  bullets: {
                    type: 'array',
                    items: { type: 'string' },
                  },
                },
                required: ['id', 'bullets'],
              },
            },
            skills: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  category: { type: 'string' },
                  items: {
                    type: 'array',
                    items: { type: 'string' },
                  },
                },
                required: ['category', 'items'],
              },
            },
          },
          required: ['headline', 'summary', 'matchedKeywords', 'experience', 'skills'],
        },
      },
    });
    rawOutputText = interaction.output_text;
  } catch (err: unknown) {
    console.error('Gemini resume tailoring failed:', err);
    const status =
      typeof err === 'object' &&
      err !== null &&
      'status' in err &&
      typeof (err as { status?: unknown }).status === 'number'
        ? (err as { status: number }).status
        : 502;

    if (status === 400 || status === 403) {
      return NextResponse.json(
        {
          error:
            'Your Gemini API key could not be verified. Please check it in Settings -> Secrets.',
        },
        { status }
      );
    }
    if (status === 429) {
      return NextResponse.json(
        {
          error:
            'Gemini API rate limit reached. Please wait a moment and try again.',
        },
        { status: 429 }
      );
    }

    return NextResponse.json(
      {
        error:
          'Unable to tailor your resume right now. Please try again shortly.',
      },
      { status: 502 }
    );
  }

  if (!rawOutputText) {
    return NextResponse.json(
      { error: 'Received an empty response while tailoring your resume.' },
      { status: 502 }
    );
  }

  let parsedAiJson: unknown;
  try {
    parsedAiJson = JSON.parse(rawOutputText);
  } catch {
    return NextResponse.json(
      { error: 'Unable to parse tailored resume output. Please try again.' },
      { status: 502 }
    );
  }

  const validated = tailoredResponseSchema.safeParse(parsedAiJson);
  if (!validated.success) {
    return NextResponse.json(
      {
        error:
          'The tailored resume format was incomplete. Please try generating again.',
      },
      { status: 502 }
    );
  }

  // Merge strictly onto verified base role titles, companies, periods, and locations
  const mergedExperience = EXPERIENCE_ROLES.map((baseRole) => {
    const match = validated.data.experience.find((e) => e.id === baseRole.id);
    return {
      id: baseRole.id,
      role: baseRole.role,
      company: baseRole.company,
      context: baseRole.context,
      location: baseRole.location,
      period: baseRole.period,
      bullets: match?.bullets ?? baseRole.bullets.slice(0, 4).map((b) => b.text),
    };
  });

  const tailoredResume: TailoredResumeData = {
    targetRole,
    headline: validated.data.headline,
    summary: validated.data.summary,
    matchedKeywords: validated.data.matchedKeywords,
    experience: mergedExperience,
    skills: validated.data.skills,
  };

  try {
    const { bytes, bulletsIncluded } =
      await generateOnePageResumePdf(tailoredResume);
    const pdfBase64 = Buffer.from(bytes).toString('base64');
    const filename = buildSafeFilename(targetRole);

    return NextResponse.json({
      tailoredResume,
      pdfBase64,
      filename,
      bulletsIncluded,
      pageCount: 1,
    });
  } catch (err) {
    console.error('PDF generation failed:', err);
    return NextResponse.json(
      { error: 'Unable to build the 1-page PDF file. Please try again.' },
      { status: 500 }
    );
  }
}
