import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { db } from '../db.ts';

export const DEFAULT_INITIAL_PIN = '123456';
export const SESSION_COOKIE_NAME = 'eios_session';
const LOCKOUT_DURATION_MS = 30_000;
const ALLOWED_TIMEOUTS = new Set([0, 5, 15, 30, 60]);
const ALLOWED_MAX_ATTEMPTS = new Set([3, 5, 10]);

export interface AppSettingsSnapshot {
  pinEnabled: boolean;
  hasPinConfigured: boolean;
  isDefaultPin: boolean;
  pinLength: number;
  autoLockMinutes: number;
  maxFailedAttempts: number;
  appTitle: string;
  appSubtitle: string;
  defaultCurrency: 'IDR' | 'USD';
  defaultRole: string;
  pinUpdatedAt: string | null;
}

interface FailedAttemptState {
  count: number;
  lockedUntil: number;
}

const failedAttemptsByClient = new Map<string, FailedAttemptState>();

function getSetting(key: string): { value: string; updated_at: string } | undefined {
  return db
    .prepare(`SELECT value, updated_at FROM app_settings WHERE key = ?`)
    .get(key) as { value: string; updated_at: string } | undefined;
}

function setSetting(key: string, value: string): void {
  db.prepare(`
    INSERT INTO app_settings (key, value, updated_at)
    VALUES (?, ?, ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at
  `).run(key, value, new Date().toISOString());
}

export function validatePinFormat(pin: unknown): { valid: boolean; pin: string; error?: string } {
  const cleaned = String(pin ?? '').trim();
  if (!/^\d{4,8}$/.test(cleaned)) {
    return {
      valid: false,
      pin: cleaned,
      error: 'PIN harus terdiri dari 4 hingga 8 digit angka (0–9).',
    };
  }
  return { valid: true, pin: cleaned };
}

export function hashPin(pin: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(pin, salt, 64).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

export function verifyPinHash(pin: string, storedHash: string): boolean {
  const parts = storedHash.split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') {
    return false;
  }
  const [, salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  try {
    const derived = crypto.scryptSync(pin, salt, 64);
    const expected = Buffer.from(expectedHex, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

export function initPinAuthDefaults(options: { clearSessionsOnBoot?: boolean } = {}): void {
  const defaults: Array<[string, string]> = [
    ['pin_enabled', 'true'],
    ['pin_hash', hashPin(DEFAULT_INITIAL_PIN)],
    ['pin_is_default', 'true'],
    ['pin_length', String(DEFAULT_INITIAL_PIN.length)],
    ['auto_lock_minutes', '15'],
    ['max_failed_attempts', '5'],
    ['app_title', 'EIOS Platform'],
    ['app_subtitle', 'Enterprise Intelligence OS'],
    ['default_currency', 'IDR'],
    ['default_role', 'CFO'],
  ];

  const now = new Date().toISOString();
  const insertStmt = db.prepare(
    `INSERT OR IGNORE INTO app_settings (key, value, updated_at) VALUES (?, ?, ?)`
  );

  db.exec('BEGIN');
  try {
    for (const [key, value] of defaults) {
      insertStmt.run(key, value, now);
    }
    if (options.clearSessionsOnBoot) {
      db.exec(`DELETE FROM auth_sessions`);
    }
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

function getEnvAdminPin(): string | null {
  const raw = process.env.EIOS_ADMIN_PIN?.trim();
  if (!raw) return null;
  const check = validatePinFormat(raw);
  return check.valid ? check.pin : null;
}

export function getAppSettingsSnapshot(): AppSettingsSnapshot {
  const envPin = getEnvAdminPin();
  const pinHashRow = getSetting('pin_hash');
  const pinEnabled = envPin ? true : (getSetting('pin_enabled')?.value ?? 'true') === 'true';
  const isDefaultPin = envPin ? false : (getSetting('pin_is_default')?.value ?? 'true') === 'true';
  const pinLengthRaw = envPin ? envPin.length : Number(getSetting('pin_length')?.value ?? '6');
  const autoLockRaw = Number(getSetting('auto_lock_minutes')?.value ?? '15');
  const maxAttemptsRaw = Number(getSetting('max_failed_attempts')?.value ?? '5');
  const appTitle = getSetting('app_title')?.value || 'EIOS Platform';
  const appSubtitle = getSetting('app_subtitle')?.value || 'Enterprise Intelligence OS';
  const defaultCurrency = getSetting('default_currency')?.value === 'USD' ? 'USD' : 'IDR';
  const defaultRole = getSetting('default_role')?.value || 'CFO';

  return {
    pinEnabled,
    hasPinConfigured: Boolean(envPin || pinHashRow?.value),
    isDefaultPin,
    pinLength: Number.isFinite(pinLengthRaw) && pinLengthRaw >= 4 && pinLengthRaw <= 8 ? pinLengthRaw : 6,
    autoLockMinutes: ALLOWED_TIMEOUTS.has(autoLockRaw) ? autoLockRaw : 15,
    maxFailedAttempts: ALLOWED_MAX_ATTEMPTS.has(maxAttemptsRaw) ? maxAttemptsRaw : 5,
    appTitle,
    appSubtitle,
    defaultCurrency,
    defaultRole,
    pinUpdatedAt: pinHashRow?.updated_at ?? null,
  };
}

export function verifyCurrentPin(pin: string): boolean {
  const envPin = getEnvAdminPin();
  if (envPin) {
    const a = crypto.createHash('sha256').update(pin).digest();
    const b = crypto.createHash('sha256').update(envPin).digest();
    return crypto.timingSafeEqual(a, b);
  }
  const hashRow = getSetting('pin_hash');
  if (!hashRow?.value) return false;
  return verifyPinHash(pin, hashRow.value);
}

export function updateStoredPin(newPin: string): void {
  const check = validatePinFormat(newPin);
  if (!check.valid) {
    throw new Error(check.error);
  }
  setSetting('pin_hash', hashPin(check.pin));
  setSetting('pin_is_default', 'false');
  setSetting('pin_length', String(check.pin.length));
}

export function setPinEnabled(enabled: boolean): void {
  setSetting('pin_enabled', enabled ? 'true' : 'false');
}

export function updateSecurityPolicy(params: {
  autoLockMinutes?: number;
  maxFailedAttempts?: number;
}): AppSettingsSnapshot {
  if (params.autoLockMinutes !== undefined) {
    const mins = Number(params.autoLockMinutes);
    if (!ALLOWED_TIMEOUTS.has(mins)) {
      throw new Error('Auto-lock timeout harus salah satu dari: 0 (tidak pernah), 5, 15, 30, atau 60 menit.');
    }
    setSetting('auto_lock_minutes', String(mins));
  }
  if (params.maxFailedAttempts !== undefined) {
    const maxA = Number(params.maxFailedAttempts);
    if (!ALLOWED_MAX_ATTEMPTS.has(maxA)) {
      throw new Error('Batas percobaan gagal harus 3, 5, atau 10 kali.');
    }
    setSetting('max_failed_attempts', String(maxA));
  }
  return getAppSettingsSnapshot();
}

export function updateGeneralAppSettings(params: {
  appTitle?: string;
  appSubtitle?: string;
  defaultCurrency?: string;
  defaultRole?: string;
}): AppSettingsSnapshot {
  if (params.appTitle !== undefined) {
    const cleaned = String(params.appTitle).trim().slice(0, 60);
    if (!cleaned) throw new Error('Judul aplikasi tidak boleh kosong.');
    setSetting('app_title', cleaned);
  }
  if (params.appSubtitle !== undefined) {
    const cleaned = String(params.appSubtitle).trim().slice(0, 100);
    setSetting('app_subtitle', cleaned || 'Enterprise Intelligence OS');
  }
  if (params.defaultCurrency !== undefined) {
    const cur = String(params.defaultCurrency).toUpperCase();
    if (cur !== 'IDR' && cur !== 'USD') {
      throw new Error('Mata uang default harus IDR atau USD.');
    }
    setSetting('default_currency', cur);
  }
  if (params.defaultRole !== undefined) {
    const role = String(params.defaultRole).trim().slice(0, 40);
    if (role) setSetting('default_role', role);
  }
  return getAppSettingsSnapshot();
}

function hashSessionToken(rawToken: string): string {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

export function extractSessionTokenWithSource(req: Request): {
  token: string | null;
  source: 'bearer' | 'header' | 'cookie' | null;
} {
  const authHeader = req.headers.authorization;
  if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
    const bearerToken = authHeader.slice(7).trim();
    if (bearerToken.length >= 32) {
      return { token: bearerToken, source: 'bearer' };
    }
  }
  const headerToken = req.headers['x-eios-session'];
  if (typeof headerToken === 'string' && headerToken.trim().length >= 32) {
    return { token: headerToken.trim(), source: 'header' };
  }
  const cookieHeader = req.headers.cookie;
  if (!cookieHeader) return { token: null, source: null };
  for (const part of cookieHeader.split(';')) {
    const [rawName, ...rest] = part.trim().split('=');
    if (rawName === SESSION_COOKIE_NAME) {
      try {
        const val = decodeURIComponent(rest.join('=').trim());
        if (val.length >= 32) return { token: val, source: 'cookie' };
      } catch {
        // Ignore malformed cookie encoding
      }
    }
  }
  return { token: null, source: null };
}

export function extractSessionToken(req: Request): string | null {
  return extractSessionTokenWithSource(req).token;
}

function isSecureRequest(req?: Request): boolean {
  if (!req) return process.env.EIOS_DESKTOP_MODE !== '1' && process.env.NODE_ENV === 'production';
  const forwardedProto = String(req.headers['x-forwarded-proto'] || '')
    .split(',')[0]
    .trim()
    .toLowerCase();
  return Boolean(req.secure || forwardedProto === 'https');
}

export function setSessionCookie(res: Response, token: string, req?: Request): void {
  const cookieAttrs = isSecureRequest(req)
    ? 'HttpOnly; Secure; SameSite=None; Partitioned; Path=/'
    : 'HttpOnly; SameSite=Lax; Path=/';
  res.setHeader('Set-Cookie', `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}; ${cookieAttrs}`);
}

export function clearSessionCookie(res: Response, req?: Request): void {
  const cookieAttrs = isSecureRequest(req)
    ? 'HttpOnly; Secure; SameSite=None; Partitioned; Path=/; Max-Age=0'
    : 'HttpOnly; SameSite=Lax; Path=/; Max-Age=0';
  res.setHeader('Set-Cookie', `${SESSION_COOKIE_NAME}=; ${cookieAttrs}`);
}

export function createAuthSession(userAgent?: string): string {
  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashSessionToken(rawToken);
  const now = new Date().toISOString();
  db.prepare(`
    INSERT INTO auth_sessions (token_hash, created_at, last_active_at, user_agent)
    VALUES (?, ?, ?, ?)
  `).run(tokenHash, now, now, (userAgent || '').slice(0, 180));
  return rawToken;
}

export function validateSessionToken(rawToken: string | null, touch = true): boolean {
  if (!rawToken) return false;
  const tokenHash = hashSessionToken(rawToken);
  const row = db
    .prepare(`SELECT token_hash, last_active_at FROM auth_sessions WHERE token_hash = ?`)
    .get(tokenHash) as { token_hash: string; last_active_at: string } | undefined;

  if (!row) return false;

  const settings = getAppSettingsSnapshot();
  if (settings.autoLockMinutes > 0) {
    const lastActiveMs = Date.parse(row.last_active_at);
    const maxIdleMs = settings.autoLockMinutes * 60_000;
    if (Number.isFinite(lastActiveMs) && Date.now() - lastActiveMs > maxIdleMs) {
      db.prepare(`DELETE FROM auth_sessions WHERE token_hash = ?`).run(tokenHash);
      return false;
    }
  }

  if (touch) {
    db.prepare(`UPDATE auth_sessions SET last_active_at = ? WHERE token_hash = ?`).run(
      new Date().toISOString(),
      tokenHash
    );
  }
  return true;
}

export function revokeSessionToken(rawToken: string | null): void {
  if (!rawToken) return;
  const tokenHash = hashSessionToken(rawToken);
  db.prepare(`DELETE FROM auth_sessions WHERE token_hash = ?`).run(tokenHash);
}

export function revokeOtherSessions(keepRawToken: string | null): number {
  if (!keepRawToken) {
    const res = db.prepare(`DELETE FROM auth_sessions`).run();
    return Number(res.changes || 0);
  }
  const keepHash = hashSessionToken(keepRawToken);
  const res = db.prepare(`DELETE FROM auth_sessions WHERE token_hash != ?`).run(keepHash);
  return Number(res.changes || 0);
}

export function countActiveSessions(): number {
  const settings = getAppSettingsSnapshot();
  if (settings.autoLockMinutes > 0) {
    const cutoffIso = new Date(Date.now() - settings.autoLockMinutes * 60_000).toISOString();
    db.prepare(`DELETE FROM auth_sessions WHERE last_active_at < ?`).run(cutoffIso);
  }
  const row = db.prepare(`SELECT COUNT(*) as cnt FROM auth_sessions`).get() as { cnt: number };
  return row?.cnt ?? 0;
}

export function getClientKey(req: Request): string {
  return req.ip || req.socket.remoteAddress || 'local';
}

export function getLockoutRemainingSeconds(clientKey: string): number {
  const state = failedAttemptsByClient.get(clientKey);
  if (!state || state.lockedUntil <= Date.now()) {
    return 0;
  }
  return Math.ceil((state.lockedUntil - Date.now()) / 1000);
}

export function recordFailedPinAttempt(clientKey: string, maxAttempts: number): {
  attemptsRemaining: number;
  lockedSeconds: number;
} {
  const now = Date.now();
  const prev = failedAttemptsByClient.get(clientKey);
  const currentCount = prev && prev.lockedUntil <= now ? prev.count + 1 : 1;

  if (currentCount >= maxAttempts) {
    failedAttemptsByClient.set(clientKey, {
      count: 0,
      lockedUntil: now + LOCKOUT_DURATION_MS,
    });
    return {
      attemptsRemaining: 0,
      lockedSeconds: Math.ceil(LOCKOUT_DURATION_MS / 1000),
    };
  }

  failedAttemptsByClient.set(clientKey, {
    count: currentCount,
    lockedUntil: 0,
  });
  return {
    attemptsRemaining: Math.max(0, maxAttempts - currentCount),
    lockedSeconds: 0,
  };
}

export function clearFailedPinAttempts(clientKey: string): void {
  failedAttemptsByClient.delete(clientKey);
}

const STATE_CHANGING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

function passesCookieCsrfCheck(req: Request): boolean {
  if (!STATE_CHANGING_METHODS.has(req.method.toUpperCase())) {
    return true;
  }
  if (req.headers['x-requested-with'] || req.headers['x-eios-role']) {
    return true;
  }
  const origin = req.headers.origin;
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || '')
    .split(',')[0]
    .trim()
    .toLowerCase();
  if (typeof origin === 'string' && host) {
    try {
      return new URL(origin).host.toLowerCase() === host;
    } catch {
      return false;
    }
  }
  return false;
}

export function requirePinAuth(req: Request, res: Response, next: NextFunction) {
  const settings = getAppSettingsSnapshot();
  if (!settings.pinEnabled) {
    return next();
  }

  const { token, source } = extractSessionTokenWithSource(req);
  if (validateSessionToken(token, true)) {
    if (source === 'cookie' && !passesCookieCsrfCheck(req)) {
      return res.status(403).json({
        error: 'Permintaan ditolak karena validasi asal sesi gagal.',
        code: 'CSRF_CHECK_FAILED',
      });
    }
    return next();
  }

  return res.status(401).json({
    error: 'Aplikasi terkunci. Silakan masukkan PIN untuk melanjutkan.',
    code: 'PIN_REQUIRED',
  });
}
