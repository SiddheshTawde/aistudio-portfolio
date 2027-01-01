import { NextRequest, NextResponse } from 'next/server';
import {
  createOwnerSession,
  getOwnerMode,
  verifyOwnerPasscode,
} from '@/lib/auth/owner';
import { ownerLoginSchema } from '@/lib/validation';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const currentMode = getOwnerMode();
  if (currentMode === 'unconfigured') {
    return NextResponse.json(
      { error: 'No owner passcode has been configured yet.' },
      { status: 409 }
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

  const parsed = ownerLoginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Please enter your owner passcode.' },
      { status: 400 }
    );
  }

  const verifiedMode = verifyOwnerPasscode(parsed.data.passcode);
  if (!verifiedMode) {
    return NextResponse.json(
      { error: 'Incorrect passcode. Please try again.' },
      { status: 401 }
    );
  }

  const session = createOwnerSession();
  return NextResponse.json({
    token: session.token,
    expiresAt: session.expiresAt,
    mode: verifiedMode,
  });
}
