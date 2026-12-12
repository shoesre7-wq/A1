import { Router, Request, Response } from 'express';
import { dbPath } from '../db.ts';
import { writeAuditLog } from '../engines.ts';
import { createRateLimiter, resolveValidatedRole } from '../middleware/security.ts';
import {
  clearFailedPinAttempts,
  clearSessionCookie,
  countActiveSessions,
  createAuthSession,
  extractSessionToken,
  getAppSettingsSnapshot,
  getClientKey,
  getLockoutRemainingSeconds,
  recordFailedPinAttempt,
  revokeOtherSessions,
  revokeSessionToken,
  setPinEnabled,
  setSessionCookie,
  updateGeneralAppSettings,
  updateSecurityPolicy,
  updateStoredPin,
  validatePinFormat,
  validateSessionToken,
  verifyCurrentPin,
} from '../services/pinAuthService.ts';

let desktopShutdownHandler: (() => void) | null = null;

export function registerDesktopShutdownHandler(handler: () => void): void {
  desktopShutdownHandler = handler;
}

export const authPublicRouter = Router();
export const settingsRouter = Router();

const pinLoginLimiter = createRateLimiter('pin-login', 20, 60_000);

// ---------------------------------------------------------------------------
// PUBLIC AUTH ROUTES (/api/v1/auth/*)
// ---------------------------------------------------------------------------
authPublicRouter.get('/status', (req: Request, res: Response) => {
  const settings = getAppSettingsSnapshot();
  const token = extractSessionToken(req);
  const authenticated = !settings.pinEnabled || validateSessionToken(token, false);
  const lockRemainingSeconds = getLockoutRemainingSeconds(getClientKey(req));

  res.json({
    pinEnabled: settings.pinEnabled,
    authenticated,
    isDefaultPin: settings.isDefaultPin,
    pinLength: settings.pinLength,
    autoLockMinutes: settings.autoLockMinutes,
    maxFailedAttempts: settings.maxFailedAttempts,
    lockRemainingSeconds,
    appTitle: settings.appTitle,
    appSubtitle: settings.appSubtitle,
    defaultCurrency: settings.defaultCurrency,
    defaultRole: settings.defaultRole,
    desktopMode: process.env.EIOS_DESKTOP_MODE === '1',
  });
});

authPublicRouter.post('/login', pinLoginLimiter, (req: Request, res: Response) => {
  const settings = getAppSettingsSnapshot();
  const clientKey = getClientKey(req);
  const actorRole = resolveValidatedRole(req).role;

  if (!settings.pinEnabled) {
    return res.json({
      authenticated: true,
      pinEnabled: false,
      isDefaultPin: settings.isDefaultPin,
    });
  }

  const remainingLock = getLockoutRemainingSeconds(clientKey);
  if (remainingLock > 0) {
    return res.status(429).json({
      error: `Terlalu banyak percobaan PIN salah. Coba lagi dalam ${remainingLock} detik.`,
      code: 'PIN_LOCKED_OUT',
      retryAfterSeconds: remainingLock,
    });
  }

  const format = validatePinFormat(req.body?.pin);
  if (!format.valid) {
    return res.status(400).json({ error: format.error, code: 'INVALID_PIN_FORMAT' });
  }

  if (!verifyCurrentPin(format.pin)) {
    const attempt = recordFailedPinAttempt(clientKey, settings.maxFailedAttempts);
    try {
      writeAuditLog({
        actorRole,
        action: 'PIN_LOGIN_FAILED',
        objectType: 'AppSecurity',
        objectId: 'PIN_AUTH',
        reason:
          attempt.lockedSeconds > 0
            ? `Login PIN gagal dan memicu kunci sementara ${attempt.lockedSeconds} detik`
            : `Percobaan login PIN salah (sisa ${attempt.attemptsRemaining} percobaan)`,
      });
    } catch {
      // Never block auth response if audit logging fails
    }

    if (attempt.lockedSeconds > 0) {
      return res.status(429).json({
        error: `PIN salah berulang kali. Login dikunci sementara selama ${attempt.lockedSeconds} detik.`,
        code: 'PIN_LOCKED_OUT',
        retryAfterSeconds: attempt.lockedSeconds,
      });
    }

    return res.status(401).json({
      error: `PIN salah. Sisa ${attempt.attemptsRemaining} percobaan sebelum jeda keamanan.`,
      code: 'INVALID_PIN',
      attemptsRemaining: attempt.attemptsRemaining,
    });
  }

  clearFailedPinAttempts(clientKey);
  const token = createAuthSession(String(req.headers['user-agent'] || ''));
  setSessionCookie(res, token, req);

  try {
    writeAuditLog({
      actorRole,
      action: 'PIN_LOGIN_SUCCESS',
      objectType: 'AppSecurity',
      objectId: 'PIN_AUTH',
      reason: 'Autentikasi PIN login berhasil dan sesi aktif dibuat.',
    });
  } catch {
    // Ignore audit log errors
  }

  return res.json({
    authenticated: true,
    pinEnabled: true,
    isDefaultPin: settings.isDefaultPin,
    autoLockMinutes: settings.autoLockMinutes,
    sessionToken: token,
  });
});

authPublicRouter.post('/logout', (req: Request, res: Response) => {
  const token = extractSessionToken(req);
  const actorRole = resolveValidatedRole(req).role;
  revokeSessionToken(token);
  clearSessionCookie(res, req);

  try {
    writeAuditLog({
      actorRole,
      action: 'PIN_SESSION_LOCKED',
      objectType: 'AppSecurity',
      objectId: 'PIN_AUTH',
      reason: 'Sesi aplikasi dikunci / logout oleh pengguna.',
    });
  } catch {
    // Ignore audit errors
  }

  return res.json({ authenticated: false, message: 'Aplikasi berhasil dikunci.' });
});

// ---------------------------------------------------------------------------
// PROTECTED APPLICATION SETTINGS ROUTES (/api/v1/settings/*)
// ---------------------------------------------------------------------------
settingsRouter.get('/', (_req: Request, res: Response) => {
  const settings = getAppSettingsSnapshot();
  const isBun = typeof (globalThis as any).Bun !== 'undefined';

  res.json({
    settings,
    security: {
      activeSessions: countActiveSessions(),
      lockoutSeconds: 30,
    },
    runtime: {
      engine: isBun ? `Bun ${(globalThis as any).Bun?.version || ''}`.trim() : `Node.js ${process.version}`,
      desktopMode: process.env.EIOS_DESKTOP_MODE === '1',
      platform: process.platform,
      dbPath,
      geminiConfigured: Boolean(
        process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'
      ),
    },
  });
});

settingsRouter.put('/pin', (req: Request, res: Response) => {
  const actorRole = resolveValidatedRole(req).role;
  const action = String(req.body?.action || '').trim();
  const settings = getAppSettingsSnapshot();

  try {
    if (action === 'change_pin') {
      const currentPin = String(req.body?.currentPin ?? '').trim();
      const newPinCheck = validatePinFormat(req.body?.newPin);
      const confirmPin = String(req.body?.confirmPin ?? '').trim();

      if (settings.hasPinConfigured && !verifyCurrentPin(currentPin)) {
        return res.status(401).json({ error: 'PIN saat ini tidak sesuai.' });
      }
      if (!newPinCheck.valid) {
        return res.status(400).json({ error: newPinCheck.error });
      }
      if (newPinCheck.pin !== confirmPin) {
        return res.status(400).json({ error: 'Konfirmasi PIN baru tidak cocok.' });
      }
      if (settings.hasPinConfigured && currentPin === newPinCheck.pin && !settings.isDefaultPin) {
        return res.status(400).json({ error: 'PIN baru harus berbeda dari PIN saat ini.' });
      }

      updateStoredPin(newPinCheck.pin);
      writeAuditLog({
        actorRole,
        action: 'PIN_CHANGED',
        objectType: 'AppSettings',
        objectId: 'PIN_AUTH',
        reason: `PIN login diperbarui (${newPinCheck.pin.length} digit) melalui Pengaturan Aplikasi.`,
      });

      return res.json({
        message: 'PIN login berhasil diperbarui.',
        settings: getAppSettingsSnapshot(),
      });
    }

    if (action === 'toggle_pin') {
      const enabled = Boolean(req.body?.enabled);

      if (!enabled && settings.pinEnabled) {
        const currentPin = String(req.body?.currentPin ?? '').trim();
        if (!verifyCurrentPin(currentPin)) {
          return res.status(401).json({
            error: 'Masukkan PIN saat ini yang benar untuk menonaktifkan kunci PIN login.',
          });
        }
        setPinEnabled(false);
        writeAuditLog({
          actorRole,
          action: 'PIN_DISABLED',
          objectType: 'AppSettings',
          objectId: 'PIN_AUTH',
          reason: 'Kunci PIN login dinonaktifkan melalui Pengaturan Aplikasi.',
        });
        return res.json({
          message: 'Kunci PIN login dinonaktifkan.',
          settings: getAppSettingsSnapshot(),
        });
      }

      if (enabled) {
        const optionalNewPin = String(req.body?.newPin ?? '').trim();
        if (optionalNewPin) {
          const check = validatePinFormat(optionalNewPin);
          if (!check.valid) {
            return res.status(400).json({ error: check.error });
          }
          const confirmPin = String(req.body?.confirmPin ?? optionalNewPin).trim();
          if (check.pin !== confirmPin) {
            return res.status(400).json({ error: 'Konfirmasi PIN baru tidak cocok.' });
          }
          updateStoredPin(check.pin);
        }

        setPinEnabled(true);

        // Ensure current caller stays authenticated smoothly after re-enabling PIN
        let token = extractSessionToken(req);
        if (!validateSessionToken(token, false)) {
          token = createAuthSession(String(req.headers['user-agent'] || ''));
          setSessionCookie(res, token, req);
        }

        writeAuditLog({
          actorRole,
          action: 'PIN_ENABLED',
          objectType: 'AppSettings',
          objectId: 'PIN_AUTH',
          reason: 'Kunci PIN login diaktifkan melalui Pengaturan Aplikasi.',
        });

        return res.json({
          message: 'Kunci PIN login berhasil diaktifkan.',
          settings: getAppSettingsSnapshot(),
          sessionToken: token || undefined,
        });
      }

      return res.json({
        message: 'Status kunci PIN tidak berubah.',
        settings: getAppSettingsSnapshot(),
      });
    }

    if (action === 'update_policy') {
      const updated = updateSecurityPolicy({
        autoLockMinutes: req.body?.autoLockMinutes,
        maxFailedAttempts: req.body?.maxFailedAttempts,
      });
      writeAuditLog({
        actorRole,
        action: 'PIN_POLICY_UPDATED',
        objectType: 'AppSettings',
        objectId: 'PIN_POLICY',
        newValue: {
          autoLockMinutes: updated.autoLockMinutes,
          maxFailedAttempts: updated.maxFailedAttempts,
        },
        reason: 'Kebijakan auto-lock dan batas percobaan PIN diperbarui.',
      });
      return res.json({
        message: 'Kebijakan keamanan PIN berhasil disimpan.',
        settings: updated,
      });
    }

    if (action === 'revoke_other_sessions') {
      const currentToken = extractSessionToken(req);
      const removed = revokeOtherSessions(currentToken);
      writeAuditLog({
        actorRole,
        action: 'PIN_SESSIONS_REVOKED',
        objectType: 'AppSecurity',
        objectId: 'AUTH_SESSIONS',
        reason: `Memutuskan ${removed} sesi login lainnya.`,
      });
      return res.json({
        message:
          removed > 0
            ? `${removed} sesi lain berhasil diputuskan.`
            : 'Tidak ada sesi lain yang aktif saat ini.',
        activeSessions: countActiveSessions(),
      });
    }

    return res.status(400).json({ error: `Aksi pengaturan PIN tidak dikenal: '${action}'.` });
  } catch (err: any) {
    return res.status(400).json({ error: err?.message || 'Gagal memperbarui pengaturan PIN.' });
  }
});

settingsRouter.put('/app', (req: Request, res: Response) => {
  const actorRole = resolveValidatedRole(req).role;
  try {
    const updated = updateGeneralAppSettings({
      appTitle: req.body?.appTitle,
      appSubtitle: req.body?.appSubtitle,
      defaultCurrency: req.body?.defaultCurrency,
      defaultRole: req.body?.defaultRole,
    });
    writeAuditLog({
      actorRole,
      action: 'APP_SETTINGS_UPDATED',
      objectType: 'AppSettings',
      objectId: 'GENERAL',
      newValue: {
        appTitle: updated.appTitle,
        defaultCurrency: updated.defaultCurrency,
        defaultRole: updated.defaultRole,
      },
      reason: 'Preferensi umum aplikasi diperbarui melalui Pengaturan Aplikasi.',
    });
    return res.json({
      message: 'Pengaturan aplikasi berhasil disimpan.',
      settings: updated,
    });
  } catch (err: any) {
    return res.status(400).json({ error: err?.message || 'Gagal menyimpan pengaturan aplikasi.' });
  }
});

settingsRouter.post('/shutdown', (_req: Request, res: Response) => {
  if (!desktopShutdownHandler) {
    return res.status(400).json({
      error: 'Fitur matikan server hanya tersedia pada mode aplikasi desktop (.exe).',
    });
  }
  res.json({ message: 'Server desktop EIOS sedang dimatikan dengan aman...' });
  setTimeout(() => {
    desktopShutdownHandler?.();
  }, 250);
});
