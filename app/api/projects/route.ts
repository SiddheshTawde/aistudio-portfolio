import { NextRequest, NextResponse } from 'next/server';
import { getDb, mapProjectRow } from '@/lib/db/sqlite';
import { isOwnerAuthorized } from '@/lib/auth/owner';
import {
  projectPayloadSchema,
  sanitizeExternalUrl,
  slugifyTitle,
} from '@/lib/validation';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const db = getDb();
    const rows = db
      .prepare(
        'SELECT * FROM projects ORDER BY sort_order ASC, is_core DESC, id ASC'
      )
      .all() as Parameters<typeof mapProjectRow>[0][];

    return NextResponse.json({ projects: rows.map(mapProjectRow) });
  } catch (error) {
    console.error('Failed to fetch projects:', error);
    return NextResponse.json(
      { error: 'Unable to load projects.' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  if (!isOwnerAuthorized(req)) {
    return NextResponse.json(
      { error: 'Owner unlock required to add projects.' },
      { status: 401 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: 'Invalid JSON request body.' },
      { status: 400 }
    );
  }

  const parsed = projectPayloadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: 'Please check the project fields.',
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const db = getDb();
  const now = new Date().toISOString();

  const baseSlug = slugifyTitle(data.title);
  let slug = baseSlug;
  let counter = 2;
  const checkSlug = db.prepare('SELECT id FROM projects WHERE slug = ?');
  while (checkSlug.get(slug)) {
    slug = `${baseSlug}-${counter}`;
    counter += 1;
  }

  try {
    const insert = db.prepare(`
      INSERT INTO projects (
        slug, title, subtitle, organization, period, role_focus,
        summary, challenge, architecture, outcomes_json, tech_stack_json,
        live_url, repo_url, is_core, featured, sort_order, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?)
    `);

    const result = insert.run(
      slug,
      data.title,
      data.subtitle,
      data.organization,
      data.period,
      data.roleFocus.join(','),
      data.summary,
      data.challenge,
      data.architecture,
      JSON.stringify(data.outcomes),
      JSON.stringify(data.techStack),
      sanitizeExternalUrl(data.liveUrl),
      sanitizeExternalUrl(data.repoUrl),
      data.featured ? 1 : 0,
      data.sortOrder ?? 100,
      now,
      now
    );

    const created = db
      .prepare('SELECT * FROM projects WHERE id = ?')
      .get(Number(result.lastInsertRowid)) as Parameters<typeof mapProjectRow>[0];

    return NextResponse.json(
      { project: mapProjectRow(created) },
      { status: 201 }
    );
  } catch (error) {
    console.error('Failed to create project:', error);
    return NextResponse.json(
      { error: 'Unable to save project.' },
      { status: 500 }
    );
  }
}
