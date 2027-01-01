import { NextRequest, NextResponse } from 'next/server';
import {
  claimOwnerPasscode,
  createOwnerSession,
  getOwnerMode,
} from '@/lib/auth/owner';
import { ownerPasscodeSchema } from '@/lib/validation';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const mode = getOwnerMode();
  if (mode !== 'unconfigured') {
    return NextResponse.json(
      { error: 'Owner passcode is already configured.' },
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

  const parsed = ownerPasscodeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          parsed.error.flatten().fieldErrors.passcode?.[0] ??
          'Passcode must be at least 6 characters.',
      },
      { status: 400 }
    );
  }

  const claimed = claimOwnerPasscode(parsed.data.passcode);
  if (!claimed) {
    return NextResponse.json(
      { error: 'Owner passcode has already been set.' },
      { status: 409 }
    );
  }

  const session = createOwnerSession();
  return NextResponse.json(
    { token: session.token, expiresAt: session.expiresAt, mode: 'claimed' },
    { status: 201 }
  );
}
