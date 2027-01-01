import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db/sqlite';
import { contactPayloadSchema } from '@/lib/validation';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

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

  const parsed = contactPayloadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: 'Please check the highlighted form fields.',
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  try {
    const db = getDb();
    const now = new Date().toISOString();
    const { name, email, subject, message, roleFocus } = parsed.data;

    const result = db
      .prepare(`
        INSERT INTO contact_messages (name, email, subject, message, role_focus, created_at)
        VALUES (?, ?, ?, ?, ?, ?)
      `)
      .run(name, email, subject, message, roleFocus, now);

    return NextResponse.json(
      {
        confirmation: {
          id: Number(result.lastInsertRowid),
          name,
          createdAt: now,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Failed to store contact message:', error);
    return NextResponse.json(
      { error: 'Unable to send your message right now. Please email directly.' },
      { status: 500 }
    );
  }
}
