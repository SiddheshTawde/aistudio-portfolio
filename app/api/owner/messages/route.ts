import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db/sqlite';
import { isOwnerAuthorized } from '@/lib/auth/owner';
import type { ContactMessage, RoleFocus } from '@/lib/types';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

interface ContactMessageRow {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  role_focus: string;
  created_at: string;
}

const VALID_ROLES = new Set<RoleFocus>(['base', 'frontend', 'fullstack', 'ai']);

export async function GET(req: NextRequest) {
  if (!isOwnerAuthorized(req)) {
    return NextResponse.json(
      { error: 'Owner unlock required to view messages.' },
      { status: 401 }
    );
  }

  try {
    const db = getDb();
    const rows = db
      .prepare(
        'SELECT id, name, email, subject, message, role_focus, created_at FROM contact_messages ORDER BY id DESC'
      )
      .all() as ContactMessageRow[];

    const messages: ContactMessage[] = rows.map((row) => ({
      id: row.id,
      name: row.name,
      email: row.email,
      subject: row.subject,
      message: row.message,
      roleFocus: VALID_ROLES.has(row.role_focus as RoleFocus)
        ? (row.role_focus as RoleFocus)
        : 'base',
      createdAt: row.created_at,
    }));

    return NextResponse.json({ messages });
  } catch (error) {
    console.error('Failed to fetch contact messages:', error);
    return NextResponse.json(
      { error: 'Unable to load messages.' },
      { status: 500 }
    );
  }
}
