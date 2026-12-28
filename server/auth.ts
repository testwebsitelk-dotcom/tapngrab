import crypto from 'crypto';
import type { Request, Response, NextFunction } from 'express';
import { getDb, updateDb } from './store.ts';

const TOKEN_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 16
    ? process.env.SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

const TOKEN_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

function hashPassword(password: string, saltHex: string): string {
  return crypto.scryptSync(password, Buffer.from(saltHex, 'hex'), 64).toString('hex');
}

function constantTimeMatch(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function getEnvAdminPasscode(): string {
  return (process.env.ADMIN_PASSCODE || '').trim();
}

export async function isAdminConfigured(): Promise<{ configured: boolean; envLocked: boolean }> {
  const envPass = getEnvAdminPasscode();
  if (envPass.length > 0) {
    return { configured: true, envLocked: true };
  }
  const db = await getDb();
  return { configured: Boolean(db.adminAuth?.passwordHash), envLocked: false };
}

export async function claimInitialAdminPassword(password: string): Promise<{ ok: boolean; error?: string }> {
  if (getEnvAdminPasscode().length > 0) {
    return { ok: false, error: 'Admin passcode is managed by environment secrets.' };
  }
  if (!password || password.length < 8) {
    return { ok: false, error: 'Admin password must be at least 8 characters.' };
  }
  return updateDb((db) => {
    if (db.adminAuth?.passwordHash) {
      return { ok: false, error: 'Admin access has already been claimed.' };
    }
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = hashPassword(password, salt);
    db.adminAuth = {
      passwordHash: hash,
      passwordSalt: salt,
      claimedAt: new Date().toISOString(),
    };
    return { ok: true };
  });
}

export async function verifyAdminCredentials(password: string): Promise<boolean> {
  if (!password) return false;
  const envPass = getEnvAdminPasscode();
  if (envPass.length > 0) {
    return constantTimeMatch(password, envPass);
  }
  const db = await getDb();
  if (!db.adminAuth?.passwordHash || !db.adminAuth?.passwordSalt) {
    return false;
  }
  const derived = hashPassword(password, db.adminAuth.passwordSalt);
  return constantTimeMatch(derived, db.adminAuth.passwordHash);
}

export function issueAdminToken(): { token: string; expiresAt: string } {
  const exp = Date.now() + TOKEN_TTL_MS;
  const payload = Buffer.from(
    JSON.stringify({
      role: 'admin',
      domain: 'tapngrab.lk',
      nonce: crypto.randomBytes(8).toString('hex'),
      exp,
    }),
    'utf8'
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', TOKEN_SECRET).update(payload).digest('base64url');
  return {
    token: `${payload}.${sig}`,
    expiresAt: new Date(exp).toISOString(),
  };
}

export function verifyAdminToken(token: string | undefined): boolean {
  if (!token || typeof token !== 'string') return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  if (!payload || !sig) return false;
  const expectedSig = crypto.createHmac('sha256', TOKEN_SECRET).update(payload).digest('base64url');
  if (!constantTimeMatch(sig, expectedSig)) return false;
  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    if (decoded.role !== 'admin') return false;
    if (!decoded.exp || Date.now() > decoded.exp) return false;
    return true;
  } catch {
    return false;
  }
}

export function extractBearerToken(req: Request): string | undefined {
  const header = req.headers.authorization;
  if (!header) return undefined;
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) return undefined;
  return token.trim();
}

export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!verifyAdminToken(token)) {
    res.status(401).json({ error: 'Unauthorized. Valid admin authentication required for /admin.' });
    return;
  }
  next();
}
