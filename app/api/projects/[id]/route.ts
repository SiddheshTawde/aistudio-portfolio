import { NextRequest, NextResponse } from 'next/server';
import { getDb, mapProjectRow } from '@/lib/db/sqlite';
import { isOwnerAuthorized } from '@/lib/auth/owner';
import { projectPayloadSchema, sanitizeExternalUrl } from '@/lib/validation';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function parseProjectId(rawId: string): number | null {
  if (!/^\d+$/.test(rawId)) return null;
  const num = Number.parseInt(rawId, 10);
  return Number.isSafeInteger(num) && num > 0 ? num : null;
}

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id: rawId } = await context.params;
  const id = parseProjectId(rawId);
  if (!id) {
    return NextResponse.json({ error: 'Invalid project ID.' }, { status: 400 });
  }

  try {
    const db = getDb();
    const row = db
      .prepare('SELECT * FROM projects WHERE id = ?')
      .get(id) as Parameters<typeof mapProjectRow>[0] | undefined;

    if (!row) {
      return NextResponse.json({ error: 'Project not found.' }, { status: 404 });
    }

    return NextResponse.json({ project: mapProjectRow(row) });
  } catch (error) {
    console.error('Failed to load project:', error);
    return NextResponse.json(
      { error: 'Unable to load project.' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!isOwnerAuthorized(req)) {
    return NextResponse.json(
      { error: 'Owner unlock required to edit projects.' },
      { status: 401 }
    );
  }

  const { id: rawId } = await context.params;
  const id = parseProjectId(rawId);
  if (!id) {
    return NextResponse.json({ error: 'Invalid project ID.' }, { status: 400 });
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
  const existing = db
    .prepare('SELECT id FROM projects WHERE id = ?')
    .get(id) as { id: number } | undefined;

  if (!existing) {
    return NextResponse.json({ error: 'Project not found.' }, { status: 404 });
  }

  try {
    const now = new Date().toISOString();
    db.prepare(`
      UPDATE projects SET
        title = ?,
        subtitle = ?,
        organization = ?,
        period = ?,
        role_focus = ?,
        summary = ?,
        challenge = ?,
        architecture = ?,
        outcomes_json = ?,
        tech_stack_json = ?,
        live_url = ?,
        repo_url = ?,
        featured = ?,
        sort_order = ?,
        updated_at = ?
      WHERE id = ?
    `).run(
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
      id
    );

    const updated = db
      .prepare('SELECT * FROM projects WHERE id = ?')
      .get(id) as Parameters<typeof mapProjectRow>[0];

    return NextResponse.json({ project: mapProjectRow(updated) });
  } catch (error) {
    console.error('Failed to update project:', error);
    return NextResponse.json(
      { error: 'Unable to update project.' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!isOwnerAuthorized(req)) {
    return NextResponse.json(
      { error: 'Owner unlock required to delete projects.' },
      { status: 401 }
    );
  }

  const { id: rawId } = await context.params;
  const id = parseProjectId(rawId);
  if (!id) {
    return NextResponse.json({ error: 'Invalid project ID.' }, { status: 400 });
  }

  try {
    const db = getDb();
    const row = db
      .prepare('SELECT id, is_core FROM projects WHERE id = ?')
      .get(id) as { id: number; is_core: number } | undefined;

    if (!row) {
      return NextResponse.json({ error: 'Project not found.' }, { status: 404 });
    }

    db.prepare('DELETE FROM projects WHERE id = ?').run(id);
    return NextResponse.json({ deletedId: id });
  } catch (error) {
    console.error('Failed to delete project:', error);
    return NextResponse.json(
      { error: 'Unable to delete project.' },
      { status: 500 }
    );
  }
}
