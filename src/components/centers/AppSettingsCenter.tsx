import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  HardDrive,
  KeyRound,
  Lock,
  LogOut,
  Palette,
  Power,
  Save,
  Shield,
  ShieldCheck,
  ShieldOff,
  Sliders,
} from 'lucide-react';
import { apiRequest, setSessionToken } from '../../lib/api';
import { AppSettingsResponse, PERSONA_ROLES, PersonaRole } from '../../types/eios';
import { DESIGN_TOKENS, FINANCIAL_CHART_PALETTE, UiDensity } from '../../design/tokens';
import { FeedbackBanner, KpiCard, LoadingState, PageHeader, Panel, StatusLabel } from '../ui/SharedPrimitives';

interface AppSettingsCenterProps {
  role: PersonaRole;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  density: UiDensity;
  onChangeDensity: (d: UiDensity) => void;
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
  density,
  onChangeDensity,
  onLockNow,
  onSettingsUpdated,
  onApplyDefaults,
}: AppSettingsCenterProps) {
  const [data, setData] = useState<AppSettingsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'security' | 'tokens' | 'system'>('security');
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
      setDisablePromptOpen(true);
      setDisableVerifyPin('');
      window.setTimeout(() => disablePinRef.current?.focus(), 30);
      return;
    }

    setToggleSubmitting(true);
    try {
      const res = await apiRequest<{ message: string; sessionToken?: string }>('/settings/pin', {
        method: 'PUT',
        role,
        body: { action: 'toggle_pin', enabled: true },
      });
      if (res?.sessionToken) {
        setSessionToken(res.sessionToken);
      }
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
        body: { action: 'change_pin', currentPin, newPin, confirmPin },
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
        body: { action: 'update_policy', autoLockMinutes, maxFailedAttempts },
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
        body: { appTitle, appSubtitle, defaultCurrency, defaultRole },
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
    return <LoadingState label="Memuat Pengaturan Aplikasi & Design System..." />;
  }

  const settings = data?.settings;
  const runtime = data?.runtime;

  return (
    <div className="space-y-4">
      <PageHeader
        domainLabel="Platform · Pengaturan Aplikasi, Keamanan PIN & Design Tokens"
        title="Pengaturan Aplikasi & Kunci PIN Login"
        subtitle="Kelola keamanan PIN login, kebijakan auto-lock, preferensi tampilan, sistem Design Tokens finansial, serta runtime desktop."
        actions={
          settings?.pinEnabled ? (
            <button
              type="button"
              onClick={onLockNow}
              className="eios-focus inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md text-white whitespace-nowrap"
              style={{ backgroundColor: 'var(--brand-primary)' }}
            >
              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
              Kunci Aplikasi Sekarang
            </button>
          ) : undefined
        }
      />

      {/* Section Tabs (Anchor-Positioned Indicator + Scroll Fade) */}
      <div
        role="tablist"
        aria-label="Kategori Pengaturan Aplikasi"
        className="eios-tab-scroller inline-flex"
      >
        {[
          { id: 'security', label: 'Keamanan PIN & Preferensi', icon: ShieldCheck },
          { id: 'tokens', label: 'Design Tokens & Visual System', icon: Palette },
          { id: 'system', label: 'Runtime, SQLite & Desktop .exe', icon: HardDrive },
        ].map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(t.id as any)}
              className="eios-tab-item eios-focus"
            >
              <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      <div aria-live="polite" role="status">
        {feedback && (
          <FeedbackBanner
            type={feedback.type}
            message={feedback.message}
            onClose={() => setFeedback(null)}
          />
        )}
      </div>

      {/* Summary KPI Strip */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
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
          label="Design System & Mode"
          value={darkMode ? 'SAP Evening' : 'SAP Daylight'}
          meta={`v4.0 · ${DESIGN_TOKENS.density[density].label}`}
        />
      </div>

      {/* TAB 1: PIN SECURITY & GENERAL SETTINGS */}
      {activeTab === 'security' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
          {/* Left Column */}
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
                <div
                  className="flex items-start justify-between gap-4 p-3.5 rounded-lg border"
                  style={{ backgroundColor: 'var(--surface-subtle)', borderColor: 'var(--border-default)' }}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 font-semibold" style={{ color: 'var(--text-primary)' }}>
                      {settings?.pinEnabled ? (
                        <ShieldCheck className="w-4 h-4" style={{ color: 'var(--fin-profit)' }} aria-hidden="true" />
                      ) : (
                        <ShieldOff className="w-4 h-4" style={{ color: 'var(--fin-warning)' }} aria-hidden="true" />
                      )}
                      <label htmlFor={pinToggleId} className="cursor-pointer">
                        Wajibkan PIN saat Login Aplikasi
                      </label>
                    </div>
                    <p className="text-[11px] leading-relaxed" style={{ color: 'var(--text-muted)' }}>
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
                      className="eios-field w-5 h-5 cursor-pointer"
                      style={{ accentColor: 'var(--brand-primary)' }}
                    />
                  </div>
                </div>

                {disablePromptOpen && (
                  <form
                    method="POST"
                    aria-labelledby={disableFormHeadingId}
                    onSubmit={handleConfirmDisablePin}
                    className="p-3.5 rounded-lg border space-y-3"
                    style={{
                      backgroundColor: 'var(--fin-warning-bg)',
                      borderColor: 'color-mix(in oklab, var(--fin-warning) 35%, transparent)',
                    }}
                  >
                    <div id={disableFormHeadingId} className="font-semibold" style={{ color: 'var(--fin-warning)' }}>
                      Konfirmasi Menonaktifkan Kunci PIN
                    </div>
                    <p className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                      Masukkan PIN saat ini untuk memastikan hanya pemilik aplikasi yang dapat menonaktifkan kunci login.
                    </p>
                    <div className="space-y-1">
                      <label htmlFor={disablePinId} className="block font-medium" style={{ color: 'var(--text-primary)' }}>
                        PIN Saat Ini <span aria-hidden="true" style={{ color: 'var(--fin-loss)' }}>*</span>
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
                        autoComplete="one-time-code"
                        autoCorrect="off"
                        autoCapitalize="none"
                        spellCheck={false}
                        value={disableVerifyPin}
                        onChange={(e) => setDisableVerifyPin(e.target.value.replace(/\D/g, '').slice(0, 8))}
                        placeholder="Masukkan PIN saat ini"
                        className="eios-field w-full rounded-md border px-3 py-2 font-mono text-sm"
                        style={{
                          backgroundColor: 'var(--surface-card)',
                          borderColor: 'var(--border-default)',
                          color: 'var(--text-primary)',
                        }}
                      />
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="submit"
                        disabled={toggleSubmitting}
                        className="eios-focus inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-white font-semibold disabled:opacity-50"
                        style={{ backgroundColor: 'var(--fin-loss)' }}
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
                        className="eios-focus px-3 py-1.5 rounded-md border font-medium"
                        style={{ borderColor: 'var(--border-default)', color: 'var(--text-secondary)' }}
                      >
                        Batal
                      </button>
                    </div>
                  </form>
                )}

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {settings?.pinEnabled && (
                    <button
                      type="button"
                      onClick={onLockNow}
                      className="eios-focus inline-flex items-center gap-1.5 px-3 py-2 rounded-md border font-medium"
                      style={{
                        borderColor: 'var(--border-default)',
                        backgroundColor: 'var(--surface-subtle)',
                        color: 'var(--text-primary)',
                      }}
                    >
                      <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                      Kunci Layar Sekarang
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleRevokeOtherSessions}
                    className="eios-focus inline-flex items-center gap-1.5 px-3 py-2 rounded-md border font-medium"
                    style={{
                      borderColor: 'var(--border-default)',
                      backgroundColor: 'var(--surface-subtle)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                    Putuskan Sesi Lain ({data?.security.activeSessions ?? 0} aktif)
                  </button>
                </div>
              </div>
            </Panel>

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
                  <legend className="font-semibold mb-1.5" style={{ color: 'var(--text-primary)' }}>
                    Kunci Otomatis Saat Tidak Aktif (Idle Timeout)
                  </legend>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {TIMEOUT_OPTIONS.map((opt) => (
                      <label
                        key={opt.value}
                        className="flex items-center gap-2.5 p-2.5 rounded-md border cursor-pointer transition-colors"
                        style={{
                          borderColor: autoLockMinutes === opt.value ? 'var(--brand-primary)' : 'var(--border-default)',
                          backgroundColor: autoLockMinutes === opt.value ? 'var(--surface-selected)' : 'var(--surface-subtle)',
                          color: 'var(--text-primary)',
                        }}
                      >
                        <input
                          type="radio"
                          name="autoLockMinutes"
                          value={opt.value}
                          checked={autoLockMinutes === opt.value}
                          onChange={() => setAutoLockMinutes(opt.value)}
                          style={{ accentColor: 'var(--brand-primary)' }}
                        />
                        <span>{opt.label}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>

                <fieldset className="space-y-2">
                  <legend className="font-semibold mb-1.5" style={{ color: 'var(--text-primary)' }}>
                    Batas Percobaan PIN Salah (Lockout 30 detik)
                  </legend>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {ATTEMPT_OPTIONS.map((opt) => (
                      <label
                        key={opt.value}
                        className="flex items-center gap-2 p-2.5 rounded-md border cursor-pointer transition-colors"
                        style={{
                          borderColor: maxFailedAttempts === opt.value ? 'var(--brand-primary)' : 'var(--border-default)',
                          backgroundColor: maxFailedAttempts === opt.value ? 'var(--surface-selected)' : 'var(--surface-subtle)',
                          color: 'var(--text-primary)',
                        }}
                      >
                        <input
                          type="radio"
                          name="maxFailedAttempts"
                          value={opt.value}
                          checked={maxFailedAttempts === opt.value}
                          onChange={() => setMaxFailedAttempts(opt.value)}
                          style={{ accentColor: 'var(--brand-primary)' }}
                        />
                        <span>{opt.label}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>

                <button
                  type="submit"
                  disabled={policySubmitting}
                  className="eios-focus inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-white font-semibold disabled:opacity-50"
                  style={{ backgroundColor: 'var(--brand-primary)' }}
                >
                  <Shield className="w-3.5 h-3.5" aria-hidden="true" />
                  {policySubmitting ? 'Menyimpan...' : 'Simpan Kebijakan Keamanan'}
                </button>
              </form>
            </Panel>
          </div>

          {/* Right Column */}
          <div className="xl:col-span-6 space-y-4">
            <Panel
              title="Atur / Ubah PIN Login"
              subtitle="Gunakan kombinasi 4 hingga 8 digit angka yang aman"
              rightSlot={
                <button
                  type="button"
                  onClick={() => setShowChangePins((prev) => !prev)}
                  aria-pressed={showChangePins}
                  className="eios-focus inline-flex items-center gap-1 px-2 py-1 rounded border text-[11px]"
                  style={{ borderColor: 'var(--border-default)', color: 'var(--text-secondary)' }}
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
                  <div
                    className="rounded-md border px-3 py-2 text-[11px]"
                    style={{
                      backgroundColor: 'var(--fin-warning-bg)',
                      borderColor: 'color-mix(in oklab, var(--fin-warning) 35%, transparent)',
                      color: 'var(--fin-warning)',
                    }}
                  >
                    Anda masih menggunakan PIN default awal (<code className="font-mono font-bold">123456</code>). Masukkan <code className="font-mono">123456</code> pada kolom PIN Saat Ini lalu tetapkan PIN baru Anda.
                  </div>
                )}

                {settings?.hasPinConfigured && (
                  <div className="space-y-1">
                    <label htmlFor={currentPinId} className="block font-medium" style={{ color: 'var(--text-secondary)' }}>
                      PIN Saat Ini <span aria-hidden="true" style={{ color: 'var(--fin-loss)' }}>*</span>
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
                      autoComplete="one-time-code"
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
                      className="eios-field w-full rounded-md border px-3 py-2 font-mono text-sm tracking-widest"
                      style={{
                        backgroundColor: 'var(--surface-subtle)',
                        borderColor: 'var(--border-default)',
                        color: 'var(--text-primary)',
                      }}
                    />
                  </div>
                )}

                <div className="space-y-1">
                  <label htmlFor={newPinId} className="block font-medium" style={{ color: 'var(--text-secondary)' }}>
                    PIN Baru (4–8 digit angka) <span aria-hidden="true" style={{ color: 'var(--fin-loss)' }}>*</span>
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
                    autoComplete="one-time-code"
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
                    className="eios-field w-full rounded-md border px-3 py-2 font-mono text-sm tracking-widest"
                    style={{
                      backgroundColor: 'var(--surface-subtle)',
                      borderColor: 'var(--border-default)',
                      color: 'var(--text-primary)',
                    }}
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor={confirmPinId} className="block font-medium" style={{ color: 'var(--text-secondary)' }}>
                    Konfirmasi PIN Baru <span aria-hidden="true" style={{ color: 'var(--fin-loss)' }}>*</span>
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
                    autoComplete="one-time-code"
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
                    className="eios-field w-full rounded-md border px-3 py-2 font-mono text-sm tracking-widest"
                    style={{
                      backgroundColor: 'var(--surface-subtle)',
                      borderColor: 'var(--border-default)',
                      color: 'var(--text-primary)',
                    }}
                  />
                </div>

                {changePinError && (
                  <div role="alert" className="text-xs" style={{ color: 'var(--fin-loss)' }}>
                    {changePinError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={changeSubmitting}
                  className="eios-btn eios-btn-primary eios-focus w-full !py-2.5"
                >
                  <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
                  {changeSubmitting ? 'Menyimpan PIN...' : 'Simpan PIN Baru'}
                </button>
              </form>
            </Panel>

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
                    <label htmlFor={appTitleId} className="block font-medium" style={{ color: 'var(--text-secondary)' }}>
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
                      className="eios-field w-full rounded-md border px-3 py-2"
                      style={{
                        backgroundColor: 'var(--surface-subtle)',
                        borderColor: 'var(--border-default)',
                        color: 'var(--text-primary)',
                      }}
                    />
                  </div>

                  <div className="space-y-1">
                    <label htmlFor={appSubtitleId} className="block font-medium" style={{ color: 'var(--text-secondary)' }}>
                      Subjudul Layar Login
                    </label>
                    <input
                      id={appSubtitleId}
                      name="appSubtitle"
                      type="text"
                      maxLength={100}
                      value={appSubtitle}
                      onChange={(e) => setAppSubtitle(e.target.value)}
                      className="eios-field w-full rounded-md border px-3 py-2"
                      style={{
                        backgroundColor: 'var(--surface-subtle)',
                        borderColor: 'var(--border-default)',
                        color: 'var(--text-primary)',
                      }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label htmlFor={defaultCurrencyId} className="block font-medium" style={{ color: 'var(--text-secondary)' }}>
                      Mata Uang Default
                    </label>
                    <select
                      id={defaultCurrencyId}
                      name="defaultCurrency"
                      value={defaultCurrency}
                      onChange={(e) => setDefaultCurrency(e.target.value as 'IDR' | 'USD')}
                      className="eios-field w-full rounded-md border px-3 py-2"
                      style={{
                        backgroundColor: 'var(--surface-subtle)',
                        borderColor: 'var(--border-default)',
                        color: 'var(--text-primary)',
                      }}
                    >
                      <option value="IDR">IDR (Rupiah)</option>
                      <option value="USD">USD (US Dollar)</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label htmlFor={defaultRoleId} className="block font-medium" style={{ color: 'var(--text-secondary)' }}>
                      Peran Default
                    </label>
                    <select
                      id={defaultRoleId}
                      name="defaultRole"
                      value={defaultRole}
                      onChange={(e) => setDefaultRole(e.target.value)}
                      className="eios-field w-full rounded-md border px-3 py-2"
                      style={{
                        backgroundColor: 'var(--surface-subtle)',
                        borderColor: 'var(--border-default)',
                        color: 'var(--text-primary)',
                      }}
                    >
                      {PERSONA_ROLES.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <span className="block font-medium" style={{ color: 'var(--text-secondary)' }}>
                      Tema Tampilan
                    </span>
                    <button
                      type="button"
                      onClick={onToggleDarkMode}
                      className="eios-btn eios-btn-secondary eios-focus w-full"
                    >
                      <Sliders className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{darkMode ? 'SAP Evening' : 'SAP Daylight'}</span>
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={generalSubmitting}
                  className="eios-btn eios-btn-primary eios-focus"
                >
                  <Save className="w-3.5 h-3.5" aria-hidden="true" />
                  {generalSubmitting ? 'Menyimpan...' : 'Simpan Preferensi Aplikasi'}
                </button>
              </form>
            </Panel>
          </div>
        </div>
      )}

      {/* TAB 2: DESIGN TOKENS & VISUAL SYSTEM INSPECTOR */}
      {activeTab === 'tokens' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <Panel
              className="lg:col-span-5"
              title="Mode Kerapatan Reaktif (SAP 8px Grid)"
              subtitle="Mengubah --density dan skala spasi seluruh panel, KPI, dan tabel ledger secara langsung"
            >
              <div className="space-y-2.5 text-xs">
                {(['compact', 'comfortable', 'spacious'] as UiDensity[]).map((mode) => {
                  const cfg = DESIGN_TOKENS.density[mode];
                  const active = density === mode;
                  return (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => onChangeDensity(mode)}
                      className="eios-focus w-full text-left p-3 rounded-[8px] border flex items-center justify-between gap-3 transition-colors"
                      style={{
                        borderColor: active ? 'var(--brand-primary)' : 'var(--border-default)',
                        backgroundColor: active ? 'var(--surface-selected)' : 'var(--surface-subtle)',
                      }}
                    >
                      <div>
                        <div className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                          {cfg.label}
                        </div>
                        <div className="font-mono text-[10.5px] mt-0.5" style={{ color: 'var(--text-muted)' }}>
                          panel: {cfg.panelPad} · kpi: {cfg.kpiPad} · cell-y: {cfg.rowPadY}
                        </div>
                      </div>
                      <StatusLabel status={active ? 'ACTIVE' : mode.toUpperCase()} tone={active ? 'info' : 'neutral'} />
                    </button>
                  );
                })}
              </div>
            </Panel>

            <Panel
              className="lg:col-span-7"
              title="SAP Horizon Enterprise Financial Color Tokens (DESIGN.md v4.0)"
              subtitle="Palet resmi SAP Blue, Institutional Navy, Horizon Sky & Semantik Keuangan — seragam di UI, ECharts & Recharts"
            >
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                {[
                  { token: '--brand-primary', hex: FINANCIAL_CHART_PALETTE.primary, desc: 'SAP Blue · Aksi & Revenue' },
                  { token: '--sap-navy', hex: FINANCIAL_CHART_PALETTE.navy, desc: 'Institutional Navy · Hero' },
                  { token: '--fin-profit', hex: FINANCIAL_CHART_PALETTE.positive, desc: 'Laba & Surplus Kas' },
                  { token: '--fin-loss', hex: FINANCIAL_CHART_PALETTE.negative, desc: 'Defisit & Risiko Kritis' },
                  { token: '--fin-liability', hex: FINANCIAL_CHART_PALETTE.secondary, desc: 'Treasury & Liabilitas' },
                  { token: '--fin-warning', hex: FINANCIAL_CHART_PALETTE.warning, desc: 'Pajak & Ambang Budget' },
                  { token: '--sap-sky', hex: '#6BC0FF', desc: 'Horizon Sky · Aksen' },
                  { token: '--text-muted', hex: FINANCIAL_CHART_PALETTE.neutral, desc: 'Ink Meta & Hairline' },
                ].map((c) => (
                  <div
                    key={c.token}
                    className="p-2.5 rounded-[8px] border space-y-1.5"
                    style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--surface-subtle)' }}
                  >
                    <div className="h-7 w-full rounded-[4px]" style={{ backgroundColor: c.hex }} />
                    <div className="font-mono text-[10.5px] font-semibold truncate" style={{ color: 'var(--text-primary)' }}>
                      {c.token}
                    </div>
                    <div className="font-mono text-[10px]" style={{ color: 'var(--text-muted)' }}>
                      {c.hex}
                    </div>
                    <div className="text-[10px] truncate" style={{ color: 'var(--text-secondary)' }}>
                      {c.desc}
                    </div>
                  </div>
                ))}
              </div>
            </Panel>
          </div>

          <Panel
            title="Arsitektur Desain Enterprise (DESIGN.md · SAP Horizon v4.0)"
            subtitle="Standar desain dari VoltAgent/awesome-design-md yang diimplementasikan di seluruh sistem"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
              {DESIGN_TOKENS.webPlatformCapabilities.map((cap) => (
                <div
                  key={cap}
                  className="p-2.5 rounded-[8px] border flex items-center gap-2"
                  style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--surface-subtle)' }}
                >
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--fin-profit)' }} aria-hidden="true" />
                  <span className="font-medium text-[11px]" style={{ color: 'var(--text-primary)' }}>
                    {cap}
                  </span>
                </div>
              ))}
            </div>
          </Panel>

          <Panel
            title="Tipografi Variabel SAP & Angka Finansial Tabular"
            subtitle="Hierarki 5-tier ink ladder dengan Inter / Source Sans 3 Variable (bobot 350–700) dan JetBrains Mono"
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="p-3.5 rounded-[8px] border space-y-1.5" style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--surface-subtle)' }}>
                <div className="text-[10.5px] font-mono" style={{ color: 'var(--brand-primary)' }}>--font-display · Inter Variable (700)</div>
                <div className="font-display text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                  Laporan Laba Rugi Konsolidasi
                </div>
                <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  True black ink (#000000), tracking 0, leading rapat 1.15 sesuai spesifikasi SAP DESIGN.md.
                </p>
              </div>
              <div className="p-3.5 rounded-[8px] border space-y-1.5" style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--surface-subtle)' }}>
                <div className="text-[10.5px] font-mono" style={{ color: 'var(--brand-primary)' }}>--font-sans · Inter / Source Sans 3 (350–500)</div>
                <div className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
                  Kontrol Double-Entry, PSAK 116 &amp; Rekonsiliasi Fiskal
                </div>
                <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  Slate body ink (#223548) &amp; ink meta (#475e75) dengan keterbacaan tinggi pada tabel padat.
                </p>
              </div>
              <div className="p-3.5 rounded-[8px] border space-y-1.5" style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--surface-subtle)' }}>
                <div className="text-[10.5px] font-mono" style={{ color: 'var(--brand-primary)' }}>--font-mono · JetBrains Mono (tabular-nums)</div>
                <div className="font-mono text-base font-bold tabular-nums" style={{ color: 'var(--fin-profit)' }}>
                  Rp 148.920.450.000
                </div>
                <div className="font-mono text-xs tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                  EBITDA Margin: 24.85% · CR: 2.14x
                </div>
              </div>
            </div>
          </Panel>
        </div>
      )}

      {/* TAB 3: RUNTIME & DESKTOP SYSTEM */}
      {activeTab === 'system' && (
        <Panel
          title="Informasi Sistem, Database & Aplikasi Desktop (.exe)"
          subtitle="Status penyimpanan lokal SQLite dan kontrol runtime aplikasi"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3 text-xs">
            <div className="p-3.5 rounded-lg border space-y-1" style={{ borderColor: 'var(--border-default)', backgroundColor: 'var(--surface-subtle)' }}>
              <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>Runtime Engine</div>
              <div className="font-mono font-semibold" style={{ color: 'var(--text-primary)' }}>{runtime?.engine || '-'}</div>
              <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>Platform: {runtime?.platform || '-'}</div>
            </div>

            <div className="p-3.5 rounded-lg border space-y-1" style={{ borderColor: 'var(--border-default)', backgroundColor: 'var(--surface-subtle)' }}>
              <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>Lokasi Database SQLite</div>
              <div className="font-mono text-[11px] break-all flex items-start gap-1.5" style={{ color: 'var(--text-primary)' }}>
                <HardDrive className="w-3.5 h-3.5 shrink-0 mt-0.5" style={{ color: 'var(--brand-primary)' }} aria-hidden="true" />
                <span>{runtime?.dbPath || '-'}</span>
              </div>
            </div>

            <div className="p-3.5 rounded-lg border space-y-1" style={{ borderColor: 'var(--border-default)', backgroundColor: 'var(--surface-subtle)' }}>
              <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>Integrasi AI Gemini</div>
              <div className="flex items-center gap-1.5 font-semibold" style={{ color: 'var(--text-primary)' }}>
                <CheckCircle2
                  className="w-3.5 h-3.5"
                  style={{ color: runtime?.geminiConfigured ? 'var(--fin-profit)' : 'var(--text-muted)' }}
                  aria-hidden="true"
                />
                <span>{runtime?.geminiConfigured ? 'Terkonfigurasi' : 'Opsional (Belum diset)'}</span>
              </div>
              <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                Atur GEMINI_API_KEY di file .env di samping file .exe.
              </div>
            </div>

            <div className="p-3.5 rounded-lg border flex flex-col justify-between gap-2" style={{ borderColor: 'var(--border-default)', backgroundColor: 'var(--surface-subtle)' }}>
              <div>
                <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>Kontrol Proses Desktop</div>
                <div className="text-[11px] mt-0.5" style={{ color: 'var(--text-secondary)' }}>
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
                  className="eios-focus inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md text-white font-semibold disabled:opacity-50"
                  style={{ backgroundColor: 'var(--fin-loss)' }}
                >
                  <Power className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{shutdownBusy ? 'Mematikan...' : 'Matikan Aplikasi Desktop'}</span>
                </button>
              )}
            </div>
          </div>
        </Panel>
      )}
    </div>
  );
}
