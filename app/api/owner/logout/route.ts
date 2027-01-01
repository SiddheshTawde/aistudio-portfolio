import { NextRequest, NextResponse } from 'next/server';
import { revokeOwnerSession } from '@/lib/auth/owner';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  revokeOwnerSession(req);
  return NextResponse.json({ ok: true });
}
