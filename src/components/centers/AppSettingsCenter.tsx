import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  HardDrive,
  KeyRound,
  Lock,
  LogOut,
  Power,
  Save,
  Shield,
  ShieldCheck,
  ShieldOff,
  Sliders,
} from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { AppSettingsResponse, PERSONA_ROLES, PersonaRole } from '../../types/eios';
import { FeedbackBanner, KpiCard, LoadingState, PageHeader, Panel, StatusLabel } from '../ui/SharedPrimitives';

interface AppSettingsCenterProps {
  role: PersonaRole;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onLockNow: () => Promise<void> | void;
  onSettingsUpdated: () => Promise<void> | void;
  onApplyDefaults?: (defaults: { currency?: 'IDR' | 'USD'; role?: PersonaRole }) => void;
}

const TIMEOUT_OPTIONS = [
  { value: 0, label: 'Tidak pernah (manual)' },
  { value: 5, label: '5 menit tidak aktif' },
  { value: 15, label: '15 menit tidak aktif' },
  { value: 30, label: '30 menit tidak aktif' },
  { value: 60, label: '60 menit tidak aktif' },
];

const ATTEMPT_OPTIONS = [
  { value: 3, label: '3 kali salah (ketat)' },
  { value: 5, label: '5 kali salah (standar)' },
  { value: 10, label: '10 kali salah (longgar)' },
];

export function AppSettingsCenter({
  role,
  darkMode,
  onToggleDarkMode,
  onLockNow,
  onSettingsUpdated,
  onApplyDefaults,
}: AppSettingsCenterProps) {
  const [data, setData] = useState<AppSettingsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(null);

  // Toggle PIN state
  const [disablePromptOpen, setDisablePromptOpen] = useState(false);
  const [disableVerifyPin, setDisableVerifyPin] = useState('');
  const [toggleSubmitting, setToggleSubmitting] = useState(false);

  // Change PIN form state
  const [currentPin, setCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [showChangePins, setShowChangePins] = useState(false);
  const [changePinError, setChangePinError] = useState<string | null>(null);
  const [changeSubmitting, setChangeSubmitting] = useState(false);

  // Policy form state
  const [autoLockMinutes, setAutoLockMinutes] = useState<number>(15);
  const [maxFailedAttempts, setMaxFailedAttempts] = useState<number>(5);
  const [policySubmitting, setPolicySubmitting] = useState(false);

  // General app form state
  const [appTitle, setAppTitle] = useState('EIOS Platform');
  const [appSubtitle, setAppSubtitle] = useState('Enterprise Intelligence OS');
  const [defaultCurrency, setDefaultCurrency] = useState<'IDR' | 'USD'>('IDR');
  const [defaultRole, setDefaultRole] = useState<string>('CFO');
  const [generalSubmitting, setGeneralSubmitting] = useState(false);

  // Desktop shutdown state
  const [shutdownBusy, setShutdownBusy] = useState(false);

  const currentPinRef = useRef<HTMLInputElement | null>(null);
  const newPinRef = useRef<HTMLInputElement | null>(null);
  const confirmPinRef = useRef<HTMLInputElement | null>(null);
  const disablePinRef = useRef<HTMLInputElement | null>(null);

  const pinToggleId = useId();
  const changeFormHeadingId = useId();
  const policyFormHeadingId = useId();
  const generalFormHeadingId = useId();
  const disableFormHeadingId = useId();
  const currentPinId = useId();
  const newPinId = useId();
  const confirmPinId = useId();
  const disablePinId = useId();
  const appTitleId = useId();
  const appSubtitleId = useId();
  const defaultCurrencyId = useId();
  const defaultRoleId = useId();

  const loadSettings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest<AppSettingsResponse>('/settings', { role });
      setData(res);
      setAutoLockMinutes(res.settings.autoLockMinutes);
      setMaxFailedAttempts(res.settings.maxFailedAttempts);
      setAppTitle(res.settings.appTitle);
      setAppSubtitle(res.settings.appSubtitle);
      setDefaultCurrency(res.settings.defaultCurrency);
      setDefaultRole(res.settings.defaultRole);
    } catch (err: any) {
      setFeedback({ type: 'error', message: err?.message || 'Gagal memuat pengaturan aplikasi.' });
    } finally {
      setLoading(false);
    }
  }, [role]);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  async function handlePinSwitchChange(nextChecked: boolean) {
    setFeedback(null);
    if (!nextChecked) {
      // Turning OFF requires current PIN verification
      setDisablePromptOpen(true);
      setDisableVerifyPin('');
      window.setTimeout(() => disablePinRef.current?.focus(), 30);
      return;
    }

    // Turning ON immediately re-enables the stored PIN
    setToggleSubmitting(true);
    try {
      const res = await apiRequest<{ message: string }>('/settings/pin', {
        method: 'PUT',
        role,
        body: { action: 'toggle_pin', enabled: true },
      });
      setDisablePromptOpen(false);
      setFeedback({ type: 'success', message: res.message });
      await loadSettings();
      await onSettingsUpdated();
    } catch (err: any) {
      setFeedback({ type: 'error', message: err?.message || 'Gagal mengaktifkan kunci PIN.' });
    } finally {
      setToggleSubmitting(false);
    }
  }

  async function handleConfirmDisablePin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!/^\d{4,8}$/.test(disableVerifyPin)) {
      setFeedback({ type: 'error', message: 'Masukkan PIN saat ini (4–8 digit angka) untuk konfirmasi.' });
      disablePinRef.current?.focus();
      return;
    }

    setToggleSubmitting(true);
    setFeedback(null);
    try {
      const res = await apiRequest<{ message: string }>('/settings/pin', {
        method: 'PUT',
        role,
        body: { action: 'toggle_pin', enabled: false, currentPin: disableVerifyPin },
      });
      setDisablePromptOpen(false);
      setDisableVerifyPin('');
      setFeedback({ type: 'success', message: res.message });
      await loadSettings();
      await onSettingsUpdated();
    } catch (err: any) {
      setFeedback({ type: 'error', message: err?.message || 'Verifikasi PIN gagal.' });
      disablePinRef.current?.focus();
    } finally {
      setToggleSubmitting(false);
    }
  }

  async function handleChangePinSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFeedback(null);
    setChangePinError(null);

    if (data?.settings.hasPinConfigured && !/^\d{4,8}$/.test(currentPin)) {
      setChangePinError('Masukkan PIN saat ini (4–8 digit angka).');
      currentPinRef.current?.focus();
      return;
    }
    if (!/^\d{4,8}$/.test(newPin)) {
      setChangePinError('PIN baru harus terdiri dari 4 hingga 8 digit angka.');
      newPinRef.current?.focus();
      return;
    }
    if (newPin !== confirmPin) {
      setChangePinError('Konfirmasi PIN baru tidak cocok dengan PIN baru.');
      confirmPinRef.current?.focus();
      return;
    }

    setChangeSubmitting(true);
    try {
      const res = await apiRequest<{ message: string }>('/settings/pin', {
        method: 'PUT',
        role,
        body: {
          action: 'change_pin',
          currentPin,
          newPin,
          confirmPin,
        },
      });
      setCurrentPin('');
      setNewPin('');
      setConfirmPin('');
      setFeedback({ type: 'success', message: res.message });
      await loadSettings();
      await onSettingsUpdated();
    } catch (err: any) {
      const msg = err?.message || 'Gagal memperbarui PIN.';
      setChangePinError(msg);
      setFeedback({ type: 'error', message: msg });
    } finally {
      setChangeSubmitting(false);
    }
  }

  async function handleSavePolicy(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPolicySubmitting(true);
    setFeedback(null);
    try {
      const res = await apiRequest<{ message: string }>('/settings/pin', {
        method: 'PUT',
        role,
        body: {
          action: 'update_policy',
          autoLockMinutes,
          maxFailedAttempts,
        },
      });
      setFeedback({ type: 'success', message: res.message });
      await loadSettings();
      await onSettingsUpdated();
    } catch (err: any) {
      setFeedback({ type: 'error', message: err?.message || 'Gagal menyimpan kebijakan keamanan.' });
    } finally {
      setPolicySubmitting(false);
    }
  }

  async function handleRevokeOtherSessions() {
    setFeedback(null);
    try {
      const res = await apiRequest<{ message: string }>('/settings/pin', {
        method: 'PUT',
        role,
        body: { action: 'revoke_other_sessions' },
      });
      setFeedback({ type: 'info', message: res.message });
      await loadSettings();
    } catch (err: any) {
      setFeedback({ type: 'error', message: err?.message || 'Gagal memutus sesi lain.' });
    }
  }

  async function handleSaveGeneralSettings(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setGeneralSubmitting(true);
    setFeedback(null);
    try {
      const res = await apiRequest<{ message: string }>('/settings/app', {
        method: 'PUT',
        role,
        body: {
          appTitle,
          appSubtitle,
          defaultCurrency,
          defaultRole,
        },
      });
      setFeedback({ type: 'success', message: res.message });
      onApplyDefaults?.({
        currency: defaultCurrency,
        role: PERSONA_ROLES.includes(defaultRole as PersonaRole) ? (defaultRole as PersonaRole) : undefined,
      });
      await loadSettings();
      await onSettingsUpdated();
    } catch (err: any) {
      setFeedback({ type: 'error', message: err?.message || 'Gagal menyimpan pengaturan umum.' });
    } finally {
      setGeneralSubmitting(false);
    }
  }

  async function handleDesktopShutdown() {
    setShutdownBusy(true);
    setFeedback(null);
    try {
      const res = await apiRequest<{ message: string }>('/settings/shutdown', {
        method: 'POST',
        role,
      });
      setFeedback({
        type: 'info',
        message: `${res.message} Anda dapat menutup jendela aplikasi ini sekarang.`,
      });
    } catch (err: any) {
      setFeedback({ type: 'error', message: err?.message || 'Gagal mematikan server desktop.' });
      setShutdownBusy(false);
    }
  }

  if (loading && !data) {
    return <LoadingState label="Memuat Pengaturan Aplikasi..." />;
  }

  const settings = data?.settings;
  const runtime = data?.runtime;

  return (
    <div className="space-y-4">
      <PageHeader
        domainLabel="Platform · Pengaturan Aplikasi & Keamanan"
        title="Pengaturan Aplikasi & Kunci PIN Login"
        subtitle="Atur autentikasi PIN untuk membuka aplikasi, kebijakan kunci otomatis, preferensi tampilan, dan informasi runtime desktop."
        actions={
          settings?.pinEnabled ? (
            <button
              type="button"
              onClick={onLockNow}
              className="eios-focus inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-slate-900 hover:bg-slate-800 dark:bg-sky-700 dark:hover:bg-sky-800 text-white whitespace-nowrap"
            >
              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
              Kunci Aplikasi Sekarang
            </button>
          ) : undefined
        }
      />

      <div aria-live="polite" role="status">
        {feedback && (
          <FeedbackBanner
            type={feedback.type}
            message={feedback.message}
            onClose={() => setFeedback(null)}
          />
        )}
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
        <KpiCard
          label="Status Kunci PIN Login"
          value={settings?.pinEnabled ? 'AKTIF' : 'NONAKTIF'}
          meta={settings?.pinEnabled ? 'Wajib PIN saat membuka aplikasi' : 'Aplikasi terbuka tanpa PIN'}
          tone={settings?.pinEnabled ? 'positive' : 'warning'}
        />
        <KpiCard
          label="Status Kode PIN"
          value={settings?.isDefaultPin ? 'Default (123456)' : `Kustom (${settings?.pinLength ?? 6} digit)`}
          meta={
            settings?.isDefaultPin
              ? 'Disarankan segera diganti di bawah'
              : settings?.pinUpdatedAt
              ? `Diperbarui ${settings.pinUpdatedAt.slice(0, 10)}`
              : 'Terenkripsi scrypt'
          }
          tone={settings?.isDefaultPin ? 'warning' : 'positive'}
        />
        <KpiCard
          label="Auto-Lock Idle Timeout"
          value={settings?.autoLockMinutes ? `${settings.autoLockMinutes} Menit` : 'Manual'}
          meta={`Lockout setelah ${settings?.maxFailedAttempts ?? 5}x salah`}
        />
        <KpiCard
          label="Sesi Login Aktif"
          value={`${data?.security.activeSessions ?? 0} Sesi`}
          meta={runtime?.desktopMode ? 'Mode Desktop (.exe)' : 'Mode Web Server'}
        />
      </div>

      {/* Main Grid: PIN Controls & Change PIN */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        {/* Left Column: PIN Activation & Security Policy */}
        <div className="xl:col-span-6 space-y-4">
          <Panel
            title="Aktivasi & Sesi Kunci PIN Login"
            subtitle="Aktifkan atau nonaktifkan gerbang login PIN serta kelola sesi aktif"
            rightSlot={
              <StatusLabel
                status={settings?.pinEnabled ? 'ACTIVE' : 'NONAKTIF'}
                tone={settings?.pinEnabled ? 'success' : 'warning'}
              />
            }
          >
            <div className="space-y-4 text-xs">
              <div className="flex items-start justify-between gap-4 p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 font-semibold text-slate-900 dark:text-slate-100">
                    {settings?.pinEnabled ? (
                      <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                    ) : (
                      <ShieldOff className="w-4 h-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                    )}
                    <label htmlFor={pinToggleId} className="cursor-pointer">
                      Wajibkan PIN saat Login Aplikasi
                    </label>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Saat aktif, setiap kali aplikasi dibuka ulang atau sesi dikunci, pengguna wajib memasukkan PIN terlebih dahulu. Seluruh endpoint API dilindungi di sisi server.
                  </p>
                </div>

                <div className="shrink-0 pt-0.5">
                  <input
                    id={pinToggleId}
                    name="pin_enabled"
                    type="checkbox"
                    role="switch"
                    checked={Boolean(settings?.pinEnabled)}
                    disabled={toggleSubmitting}
                    onChange={(e) => handlePinSwitchChange(e.target.checked)}
                    className="eios-field w-5 h-5 accent-sky-600 cursor-pointer"
                  />
                </div>
              </div>

              {/* Inline PIN Verification when Disabling PIN Lock */}
              {disablePromptOpen && (
                <form
                  method="POST"
                  aria-labelledby={disableFormHeadingId}
                  onSubmit={handleConfirmDisablePin}
                  className="p-3.5 rounded-lg border border-amber-500/40 bg-amber-500/10 space-y-3"
                >
                  <div id={disableFormHeadingId} className="font-semibold text-amber-900 dark:text-amber-200">
                    Konfirmasi Menonaktifkan Kunci PIN
                  </div>
                  <p className="text-[11px] text-amber-800 dark:text-amber-300">
                    Masukkan PIN saat ini untuk memastikan hanya pemilik aplikasi yang dapat menonaktifkan kunci login.
                  </p>
                  <div className="space-y-1">
                    <label htmlFor={disablePinId} className="block font-medium text-slate-800 dark:text-slate-200">
                      PIN Saat Ini <span aria-hidden="true" className="text-rose-500">*</span>
                    </label>
                    <input
                      ref={disablePinRef}
                      id={disablePinId}
                      name="disableVerifyPin"
                      type="password"
                      inputMode="numeric"
                      pattern="\d{4,8}"
                      minLength={4}
                      maxLength={8}
                      required
                      autoComplete="current-password"
                      autoCorrect="off"
                      autoCapitalize="none"
                      spellCheck={false}
                      value={disableVerifyPin}
                      onChange={(e) => setDisableVerifyPin(e.target.value.replace(/\D/g, '').slice(0, 8))}
                      placeholder="Masukkan PIN saat ini"
                      className="eios-field w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 font-mono text-sm"
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="submit"
                      disabled={toggleSubmitting}
                      className="eios-focus inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-rose-700 hover:bg-rose-800 text-white font-semibold disabled:opacity-50"
                    >
                      <ShieldOff className="w-3.5 h-3.5" aria-hidden="true" />
                      {toggleSubmitting ? 'Memproses...' : 'Konfirmasi Nonaktifkan PIN'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setDisablePromptOpen(false);
                        setDisableVerifyPin('');
                      }}
                      className="eios-focus px-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      Batal
                    </button>
                  </div>
                </form>
              )}

              {/* Quick Session Controls */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {settings?.pinEnabled && (
                  <button
                    type="button"
                    onClick={onLockNow}
                    className="eios-focus inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 font-medium text-slate-800 dark:text-slate-200"
                  >
                    <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                    Kunci Layar Sekarang
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleRevokeOtherSessions}
                  className="eios-focus inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 font-medium text-slate-800 dark:text-slate-200"
                >
                  <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                  Putuskan Sesi Lain
                </button>
              </div>
            </div>
          </Panel>

          {/* Security Policy Panel */}
          <Panel
            title="Kebijakan Auto-Lock & Anti Brute-Force"
            subtitle="Konfigurasi batas waktu diam dan proteksi percobaan PIN salah"
          >
            <form
              method="POST"
              aria-labelledby={policyFormHeadingId}
              onSubmit={handleSavePolicy}
              className="space-y-4 text-xs"
            >
              <h3 id={policyFormHeadingId} className="visually-hidden">
                Formulir Kebijakan Keamanan PIN
              </h3>

              <fieldset className="space-y-2">
                <legend className="font-semibold text-slate-800 dark:text-slate-200 mb-1.5">
                  Kunci Otomatis Saat Tidak Aktif (Idle Timeout)
                </legend>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {TIMEOUT_OPTIONS.map((opt) => (
                    <label
                      key={opt.value}
                      className={`flex items-center gap-2.5 p-2.5 rounded-md border cursor-pointer transition-colors ${
                        autoLockMinutes === opt.value
                          ? 'border-sky-500 bg-sky-500/10 text-sky-900 dark:text-sky-200'
                          : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                      }`}
                    >
                      <input
                        type="radio"
                        name="autoLockMinutes"
                        value={opt.value}
                        checked={autoLockMinutes === opt.value}
                        onChange={() => setAutoLockMinutes(opt.value)}
                        className="accent-sky-600"
                      />
                      <span>{opt.label}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <fieldset className="space-y-2">
                <legend className="font-semibold text-slate-800 dark:text-slate-200 mb-1.5">
                  Batas Percobaan PIN Salah (Lockout 30 detik)
                </legend>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {ATTEMPT_OPTIONS.map((opt) => (
                    <label
                      key={opt.value}
                      className={`flex items-center gap-2 p-2.5 rounded-md border cursor-pointer transition-colors ${
                        maxFailedAttempts === opt.value
                          ? 'border-sky-500 bg-sky-500/10 text-sky-900 dark:text-sky-200'
                          : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                      }`}
                    >
                      <input
                        type="radio"
                        name="maxFailedAttempts"
                        value={opt.value}
                        checked={maxFailedAttempts === opt.value}
                        onChange={() => setMaxFailedAttempts(opt.value)}
                        className="accent-sky-600"
                      />
                      <span>{opt.label}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <button
                type="submit"
                disabled={policySubmitting}
                className="eios-focus inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-sky-700 hover:bg-sky-800 text-white font-semibold disabled:opacity-50"
              >
                <Shield className="w-3.5 h-3.5" aria-hidden="true" />
                {policySubmitting ? 'Menyimpan...' : 'Simpan Kebijakan Keamanan'}
              </button>
            </form>
          </Panel>
        </div>

        {/* Right Column: Change PIN & General App Preferences */}
        <div className="xl:col-span-6 space-y-4">
          <Panel
            title="Atur / Ubah PIN Login"
            subtitle="Gunakan kombinasi 4 hingga 8 digit angka yang mudah Anda ingat dan aman"
            rightSlot={
              <button
                type="button"
                onClick={() => setShowChangePins((prev) => !prev)}
                aria-pressed={showChangePins}
                className="eios-focus inline-flex items-center gap-1 px-2 py-1 rounded border border-slate-200 dark:border-slate-700 text-[11px] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                {showChangePins ? <EyeOff className="w-3.5 h-3.5" aria-hidden="true" /> : <Eye className="w-3.5 h-3.5" aria-hidden="true" />}
                <span>{showChangePins ? 'Sembunyikan' : 'Tampilkan'}</span>
              </button>
            }
          >
            <form
              method="POST"
              aria-labelledby={changeFormHeadingId}
              onSubmit={handleChangePinSubmit}
              noValidate
              className="space-y-3.5 text-xs"
            >
              <h3 id={changeFormHeadingId} className="visually-hidden">
                Formulir Ubah PIN Login
              </h3>

              {settings?.isDefaultPin && (
                <div className="rounded-md border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-[11px] text-amber-900 dark:text-amber-200">
                  Anda masih menggunakan PIN default awal (<code className="font-mono font-bold">123456</code>). Masukkan <code className="font-mono">123456</code> pada kolom PIN Saat Ini lalu tetapkan PIN baru Anda.
                </div>
              )}

              {settings?.hasPinConfigured && (
                <div className="space-y-1">
                  <label htmlFor={currentPinId} className="block font-medium text-slate-700 dark:text-slate-200">
                    PIN Saat Ini <span aria-hidden="true" className="text-rose-500">*</span>
                  </label>
                  <input
                    ref={currentPinRef}
                    id={currentPinId}
                    name="currentPin"
                    type={showChangePins ? 'text' : 'password'}
                    inputMode="numeric"
                    pattern="\d{4,8}"
                    minLength={4}
                    maxLength={8}
                    required
                    autoComplete="current-password"
                    autoCorrect="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    enterKeyHint="next"
                    value={currentPin}
                    onChange={(e) => {
                      setCurrentPin(e.target.value.replace(/\D/g, '').slice(0, 8));
                      if (changePinError) setChangePinError(null);
                    }}
                    placeholder="Masukkan PIN saat ini"
                    className="eios-field w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 font-mono text-sm tracking-widest"
                  />
                </div>
              )}

              <div className="space-y-1">
                <label htmlFor={newPinId} className="block font-medium text-slate-700 dark:text-slate-200">
                  PIN Baru (4–8 digit angka) <span aria-hidden="true" className="text-rose-500">*</span>
                </label>
                <input
                  ref={newPinRef}
                  id={newPinId}
                  name="newPin"
                  type={showChangePins ? 'text' : 'password'}
                  inputMode="numeric"
                  pattern="\d{4,8}"
                  minLength={4}
                  maxLength={8}
                  required
                  autoComplete="new-password"
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  enterKeyHint="next"
                  value={newPin}
                  onChange={(e) => {
                    setNewPin(e.target.value.replace(/\D/g, '').slice(0, 8));
                    if (changePinError) setChangePinError(null);
                  }}
                  placeholder="Contoh: 482910"
                  className="eios-field w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 font-mono text-sm tracking-widest"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor={confirmPinId} className="block font-medium text-slate-700 dark:text-slate-200">
                  Konfirmasi PIN Baru <span aria-hidden="true" className="text-rose-500">*</span>
                </label>
                <input
                  ref={confirmPinRef}
                  id={confirmPinId}
                  name="confirmPin"
                  type={showChangePins ? 'text' : 'password'}
                  inputMode="numeric"
                  pattern="\d{4,8}"
                  minLength={4}
                  maxLength={8}
                  required
                  autoComplete="new-password"
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  enterKeyHint="done"
                  value={confirmPin}
                  onChange={(e) => {
                    setConfirmPin(e.target.value.replace(/\D/g, '').slice(0, 8));
                    if (changePinError) setChangePinError(null);
                  }}
                  placeholder="Ulangi PIN baru"
                  className="eios-field w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 font-mono text-sm tracking-widest"
                />
              </div>

              {changePinError && (
                <div role="alert" className="text-xs text-rose-700 dark:text-rose-300">
                  {changePinError}
                </div>
              )}

              <button
                type="submit"
                disabled={changeSubmitting}
                className="eios-focus w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-md bg-sky-700 hover:bg-sky-800 text-white font-semibold disabled:opacity-50"
              >
                <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
                {changeSubmitting ? 'Menyimpan PIN...' : 'Simpan PIN Baru'}
              </button>
            </form>
          </Panel>

          {/* General App Settings */}
          <Panel
            title="Preferensi Umum Aplikasi"
            subtitle="Identitas aplikasi pada layar login PIN dan nilai bawaan workspace"
          >
            <form
              method="POST"
              aria-labelledby={generalFormHeadingId}
              onSubmit={handleSaveGeneralSettings}
              className="space-y-3.5 text-xs"
            >
              <h3 id={generalFormHeadingId} className="visually-hidden">
                Formulir Preferensi Umum Aplikasi
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label htmlFor={appTitleId} className="block font-medium text-slate-700 dark:text-slate-200">
                    Nama Aplikasi / Instansi
                  </label>
                  <input
                    id={appTitleId}
                    name="appTitle"
                    type="text"
                    required
                    maxLength={60}
                    value={appTitle}
                    onChange={(e) => setAppTitle(e.target.value)}
                    className="eios-field w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor={appSubtitleId} className="block font-medium text-slate-700 dark:text-slate-200">
                    Subjudul Layar Login
                  </label>
                  <input
                    id={appSubtitleId}
                    name="appSubtitle"
                    type="text"
                    maxLength={100}
                    value={appSubtitle}
                    onChange={(e) => setAppSubtitle(e.target.value)}
                    className="eios-field w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label htmlFor={defaultCurrencyId} className="block font-medium text-slate-700 dark:text-slate-200">
                    Mata Uang Default
                  </label>
                  <select
                    id={defaultCurrencyId}
                    name="defaultCurrency"
                    value={defaultCurrency}
                    onChange={(e) => setDefaultCurrency(e.target.value as 'IDR' | 'USD')}
                    className="eios-field w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2"
                  >
                    <option value="IDR">IDR (Rupiah)</option>
                    <option value="USD">USD (US Dollar)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label htmlFor={defaultRoleId} className="block font-medium text-slate-700 dark:text-slate-200">
                    Peran Default
                  </label>
                  <select
                    id={defaultRoleId}
                    name="defaultRole"
                    value={defaultRole}
                    onChange={(e) => setDefaultRole(e.target.value)}
                    className="eios-field w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2"
                  >
                    {PERSONA_ROLES.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <span className="block font-medium text-slate-700 dark:text-slate-200">Tema Tampilan</span>
                  <button
                    type="button"
                    onClick={onToggleDarkMode}
                    className="eios-focus w-full inline-flex items-center justify-center gap-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 px-3 py-2 font-medium"
                  >
                    <Sliders className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{darkMode ? 'Dark Mode' : 'Light Mode'}</span>
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={generalSubmitting}
                className="eios-focus inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-sky-700 hover:bg-sky-800 text-white font-semibold disabled:opacity-50"
              >
                <Save className="w-3.5 h-3.5" aria-hidden="true" />
                {generalSubmitting ? 'Menyimpan...' : 'Simpan Preferensi Aplikasi'}
              </button>
            </form>
          </Panel>
        </div>
      </div>

      {/* System & Desktop Runtime Panel */}
      <Panel
        title="Informasi Sistem, Database & Aplikasi Desktop (.exe)"
        subtitle="Status penyimpanan lokal SQLite dan kontrol runtime aplikasi"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3 text-xs">
          <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 space-y-1">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">Runtime Engine</div>
            <div className="font-mono font-semibold text-slate-900 dark:text-slate-100">{runtime?.engine || '-'}</div>
            <div className="text-[11px] text-slate-500">Platform: {runtime?.platform || '-'}</div>
          </div>

          <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 space-y-1">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">Lokasi Database SQLite</div>
            <div className="font-mono text-[11px] break-all text-slate-900 dark:text-slate-100 flex items-start gap-1.5">
              <HardDrive className="w-3.5 h-3.5 shrink-0 mt-0.5 text-sky-600 dark:text-sky-400" aria-hidden="true" />
              <span>{runtime?.dbPath || '-'}</span>
            </div>
          </div>

          <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 space-y-1">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">Integrasi AI Gemini</div>
            <div className="flex items-center gap-1.5 font-semibold">
              <CheckCircle2
                className={`w-3.5 h-3.5 ${
                  runtime?.geminiConfigured ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'
                }`}
                aria-hidden="true"
              />
              <span>{runtime?.geminiConfigured ? 'Terkonfigurasi' : 'Opsional (Belum diset)'}</span>
            </div>
            <div className="text-[11px] text-slate-500">Atur GEMINI_API_KEY di file .env di samping aplikasi.</div>
          </div>

          <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 flex flex-col justify-between gap-2">
            <div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Kontrol Proses Desktop</div>
              <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
                {runtime?.desktopMode
                  ? 'Berjalan sebagai aplikasi desktop standalone (.exe).'
                  : 'Berjalan dalam mode server pengembangan / web.'}
              </div>
            </div>
            {runtime?.desktopMode && (
              <button
                type="button"
                disabled={shutdownBusy}
                onClick={handleDesktopShutdown}
                className="eios-focus inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md bg-rose-700 hover:bg-rose-800 text-white font-semibold disabled:opacity-50"
              >
                <Power className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{shutdownBusy ? 'Mematikan...' : 'Matikan Aplikasi Desktop'}</span>
              </button>
            )}
          </div>
        </div>
      </Panel>
    </div>
  );
}
