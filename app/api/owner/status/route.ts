import { NextRequest, NextResponse } from 'next/server';
import { getOwnerMode, isOwnerAuthorized } from '@/lib/auth/owner';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const mode = getOwnerMode();
    const authenticated = isOwnerAuthorized(req);
    return NextResponse.json({ mode, authenticated });
  } catch (error) {
    console.error('Failed to read owner status:', error);
    return NextResponse.json(
      { error: 'Unable to verify owner status.' },
      { status: 500 }
    );
  }
}
