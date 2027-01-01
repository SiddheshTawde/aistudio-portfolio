import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db/sqlite';
import { isOwnerAuthorized } from '@/lib/auth/owner';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function parseMessageId(rawId: string): number | null {
  if (!/^\d+$/.test(rawId)) return null;
  const num = Number.parseInt(rawId, 10);
  return Number.isSafeInteger(num) && num > 0 ? num : null;
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!isOwnerAuthorized(req)) {
    return NextResponse.json(
      { error: 'Owner unlock required to delete messages.' },
      { status: 401 }
    );
  }

  const { id: rawId } = await context.params;
  const id = parseMessageId(rawId);
  if (!id) {
    return NextResponse.json({ error: 'Invalid message ID.' }, { status: 400 });
  }

  try {
    const db = getDb();
    const result = db
      .prepare('DELETE FROM contact_messages WHERE id = ?')
      .run(id);

    if (result.changes === 0) {
      return NextResponse.json({ error: 'Message not found.' }, { status: 404 });
    }

    return NextResponse.json({ deletedId: id });
  } catch (error) {
    console.error('Failed to delete contact message:', error);
    return NextResponse.json(
      { error: 'Unable to delete message.' },
      { status: 500 }
    );
  }
}
