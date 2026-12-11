import assert from 'node:assert/strict';
import express from 'express';
import { initDatabaseSchema } from '../server/db.ts';
import { seedSystemMetadata } from '../server/seed.ts';
import { initPinAuthDefaults, DEFAULT_INITIAL_PIN } from '../server/services/pinAuthService.ts';
import { apiRouter } from '../server/routes.ts';

async function runPinAuthTests() {
  console.log('Running EIOS PIN Authentication & Settings Verification Suite...');

  initDatabaseSchema();
  initPinAuthDefaults({ clearSessionsOnBoot: true });
  seedSystemMetadata();

  const app = express();
  app.use(express.json());
  app.use('/api/v1', apiRouter);

  const server = app.listen(0, '127.0.0.1');
  await new Promise<void>((resolve) => server.once('listening', resolve));
  const port = (server.address() as { port: number }).port;
  const baseUrl = `http://127.0.0.1:${port}/api/v1`;

  let sessionCookie = '';

  const req = async (
    route: string,
    opts: { method?: string; body?: unknown; withAuth?: boolean } = {}
  ) => {
    const headers: Record<string, string> = { 'X-EIOS-Role': 'CFO' };
    if (opts.body !== undefined) headers['Content-Type'] = 'application/json';
    if (opts.withAuth && sessionCookie) headers['Cookie'] = sessionCookie;
    const res = await fetch(`${baseUrl}${route}`, {
      method: opts.method || 'GET',
      headers,
      body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
    });
    const setCookie = res.headers.get('set-cookie');
    const json = await res.json().catch(() => ({}));
    return { status: res.status, json, setCookie };
  };

  try {
    // 1. Initial auth status should be PIN enabled & unauthenticated
    const s1 = await req('/auth/status');
    assert.equal(s1.status, 200);
    assert.equal(s1.json.pinEnabled, true);
    assert.equal(s1.json.authenticated, false);
    assert.equal(s1.json.isDefaultPin, true);

    // 2. Protected route must reject with 401 PIN_REQUIRED when locked
    const unauthContext = await req('/context');
    assert.equal(unauthContext.status, 401);
    assert.equal(unauthContext.json.code, 'PIN_REQUIRED');

    const unauthSettings = await req('/settings');
    assert.equal(unauthSettings.status, 401);

    // 3. Invalid PIN format rejected with 400
    const badFmt = await req('/auth/login', { method: 'POST', body: { pin: 'abc' } });
    assert.equal(badFmt.status, 400);

    // 4. Wrong PIN rejected with 401
    const wrongPin = await req('/auth/login', { method: 'POST', body: { pin: '999999' } });
    assert.equal(wrongPin.status, 401);
    assert.equal(wrongPin.json.code, 'INVALID_PIN');

    // 5. Correct default PIN logs in and sets HttpOnly session cookie
    const loginOk = await req('/auth/login', {
      method: 'POST',
      body: { pin: DEFAULT_INITIAL_PIN },
    });
    assert.equal(loginOk.status, 200);
    assert.equal(loginOk.json.authenticated, true);
    assert.ok(loginOk.setCookie && loginOk.setCookie.includes('eios_session='));
    assert.ok(loginOk.setCookie.includes('HttpOnly'));
    sessionCookie = loginOk.setCookie.split(';')[0];

    // 6. Authenticated request to /context and /settings succeeds
    const authContext = await req('/context', { withAuth: true });
    assert.equal(authContext.status, 200);
    const settingsRes = await req('/settings', { withAuth: true });
    assert.equal(settingsRes.status, 200);
    assert.equal(settingsRes.json.settings.pinEnabled, true);
    assert.equal(settingsRes.json.settings.isDefaultPin, true);

    // 7. Change PIN in Settings -> updates hash, clears isDefaultPin
    const changeBadCurrent = await req('/settings/pin', {
      method: 'PUT',
      withAuth: true,
      body: { action: 'change_pin', currentPin: '000000', newPin: '482910', confirmPin: '482910' },
    });
    assert.equal(changeBadCurrent.status, 401);

    const changeOk = await req('/settings/pin', {
      method: 'PUT',
      withAuth: true,
      body: {
        action: 'change_pin',
        currentPin: DEFAULT_INITIAL_PIN,
        newPin: '482910',
        confirmPin: '482910',
      },
    });
    assert.equal(changeOk.status, 200);
    assert.equal(changeOk.json.settings.isDefaultPin, false);
    assert.equal(changeOk.json.settings.pinLength, 6);

    // 8. Update policy and general app settings
    const policyOk = await req('/settings/pin', {
      method: 'PUT',
      withAuth: true,
      body: { action: 'update_policy', autoLockMinutes: 30, maxFailedAttempts: 3 },
    });
    assert.equal(policyOk.status, 200);
    assert.equal(policyOk.json.settings.autoLockMinutes, 30);
    assert.equal(policyOk.json.settings.maxFailedAttempts, 3);

    const appOk = await req('/settings/app', {
      method: 'PUT',
      withAuth: true,
      body: { appTitle: 'PT EIOS Nusantara', appSubtitle: 'Executive Finance & Economic Suite', defaultCurrency: 'USD' },
    });
    assert.equal(appOk.status, 200);
    assert.equal(appOk.json.settings.appTitle, 'PT EIOS Nusantara');

    // 9. Logout revokes session -> 401 again
    const logoutOk = await req('/auth/logout', { method: 'POST', withAuth: true });
    assert.equal(logoutOk.status, 200);
    const afterLogout = await req('/context', { withAuth: true });
    assert.equal(afterLogout.status, 401);

    // 10. Old default PIN no longer works; new custom PIN works
    const oldPinFail = await req('/auth/login', {
      method: 'POST',
      body: { pin: DEFAULT_INITIAL_PIN },
    });
    assert.equal(oldPinFail.status, 401);

    const newPinOk = await req('/auth/login', {
      method: 'POST',
      body: { pin: '482910' },
    });
    assert.equal(newPinOk.status, 200);
    sessionCookie = newPinOk.setCookie!.split(';')[0];

    // 11. Disabling PIN requires current PIN; once disabled, /context works without cookie
    const disableWrong = await req('/settings/pin', {
      method: 'PUT',
      withAuth: true,
      body: { action: 'toggle_pin', enabled: false, currentPin: '111111' },
    });
    assert.equal(disableWrong.status, 401);

    const disableOk = await req('/settings/pin', {
      method: 'PUT',
      withAuth: true,
      body: { action: 'toggle_pin', enabled: false, currentPin: '482910' },
    });
    assert.equal(disableOk.status, 200);
    assert.equal(disableOk.json.settings.pinEnabled, false);

    const openContext = await req('/context', { withAuth: false });
    assert.equal(openContext.status, 200);

    // 12. Re-enable PIN & restore clean default state for fresh dev DB
    const reEnableOk = await req('/settings/pin', {
      method: 'PUT',
      withAuth: true,
      body: { action: 'toggle_pin', enabled: true },
    });
    assert.equal(reEnableOk.status, 200);
    assert.equal(reEnableOk.json.settings.pinEnabled, true);

    console.log('ALL EIOS PIN AUTHENTICATION & SETTINGS TESTS PASSED!');
  } finally {
    server.close();
  }
}

runPinAuthTests().catch((err) => {
  console.error('PIN auth test failed:', err);
  process.exit(1);
});
