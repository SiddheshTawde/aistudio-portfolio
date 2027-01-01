import crypto from 'node:crypto';
import type { NextRequest } from 'next/server';
import { getDb } from '@/lib/db/sqlite';

const OWNER_HASH_KEY = 'owner_passcode_hash';
const SESSION_TTL_MS = 24 * 60 * 60 * 1000;

export function hashPasscode(passcode: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(passcode, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPasscodeHash(passcode: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  const expected = Buffer.from(keyHex, 'hex');
  const actual = crypto.scryptSync(passcode, salt, expected.length);
  if (expected.length !== actual.length) return false;
  return crypto.timingSafeEqual(expected, actual);
}

function constantTimeEquals(a: string, b: string): boolean {
  const digestA = crypto.createHash('sha256').update(a).digest();
  const digestB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(digestA, digestB);
}

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function getOwnerMode(): 'env' | 'claimed' | 'unconfigured' {
  const envPasscode = process.env.PORTFOLIO_ADMIN_PASSCODE?.trim();
  if (envPasscode && envPasscode.length > 0) {
    return 'env';
  }

  const db = getDb();
  const row = db
    .prepare('SELECT value FROM app_settings WHERE key = ?')
    .get(OWNER_HASH_KEY) as { value: string } | undefined;

  return row?.value ? 'claimed' : 'unconfigured';
}

export function verifyOwnerPasscode(passcode: string): 'env' | 'claimed' | null {
  const envPasscode = process.env.PORTFOLIO_ADMIN_PASSCODE?.trim();
  if (envPasscode && envPasscode.length > 0) {
    return constantTimeEquals(passcode, envPasscode) ? 'env' : null;
  }

  const db = getDb();
  const row = db
    .prepare('SELECT value FROM app_settings WHERE key = ?')
    .get(OWNER_HASH_KEY) as { value: string } | undefined;

  if (!row?.value) return null;
  return verifyPasscodeHash(passcode, row.value) ? 'claimed' : null;
}

export function claimOwnerPasscode(passcode: string): boolean {
  if (process.env.PORTFOLIO_ADMIN_PASSCODE?.trim()) {
    return false;
  }

  const db = getDb();
  const now = new Date().toISOString();
  const hash = hashPasscode(passcode);

  const result = db
    .prepare(
      'INSERT OR IGNORE INTO app_settings (key, value, updated_at) VALUES (?, ?, ?)'
    )
    .run(OWNER_HASH_KEY, hash, now);

  return result.changes === 1;
}

export function createOwnerSession(): { token: string; expiresAt: string } {
  const db = getDb();
  const token = crypto.randomBytes(32).toString('base64url');
  const tokenHash = hashToken(token);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + SESSION_TTL_MS).toISOString();

  // Opportunistically clean expired sessions
  db.prepare('DELETE FROM owner_sessions WHERE expires_at <= ?').run(
    now.toISOString()
  );

  db.prepare(
    'INSERT INTO owner_sessions (token_hash, created_at, expires_at) VALUES (?, ?, ?)'
  ).run(tokenHash, now.toISOString(), expiresAt);

  return { token, expiresAt };
}

export function isOwnerAuthorized(req: NextRequest): boolean {
  const header = req.headers.get('authorization');
  if (!header || !header.startsWith('Bearer ')) {
    return false;
  }
  const token = header.slice('Bearer '.length).trim();
  if (!token) return false;

  const db = getDb();
  const tokenHash = hashToken(token);
  const now = new Date().toISOString();
  const row = db
    .prepare(
      'SELECT expires_at FROM owner_sessions WHERE token_hash = ? AND expires_at > ?'
    )
    .get(tokenHash, now) as { expires_at: string } | undefined;

  return Boolean(row);
}

export function revokeOwnerSession(req: NextRequest): void {
  const header = req.headers.get('authorization');
  if (!header || !header.startsWith('Bearer ')) return;
  const token = header.slice('Bearer '.length).trim();
  if (!token) return;

  const db = getDb();
  db.prepare('DELETE FROM owner_sessions WHERE token_hash = ?').run(
    hashToken(token)
  );
}
