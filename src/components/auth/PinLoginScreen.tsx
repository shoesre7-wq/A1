import React, { useEffect, useId, useRef, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Delete,
  Eye,
  EyeOff,
  Info,
  KeyRound,
  Landmark,
  Layers,
  Lock,
  Moon,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import { apiRequest, setSessionToken } from '../../lib/api';
import { AuthStatusData } from '../../types/eios';

interface PinLoginScreenProps {
  authStatus: AuthStatusData;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onUnlocked: () => Promise<void> | void;
}

export function PinLoginScreen({
  authStatus,
  darkMode,
  onToggleDarkMode,
  onUnlocked,
}: PinLoginScreenProps) {
  const [pin, setPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [touched, setTouched] = useState(false);
  const [lockSeconds, setLockSeconds] = useState<number>(authStatus.lockRemainingSeconds || 0);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const headingId = useId();
  const pinInputId = useId();
  const pinHintId = useId();
  const pinErrorId = useId();
  const toggleWarnId = useId();

  useEffect(() => {
    setLockSeconds(authStatus.lockRemainingSeconds || 0);
  }, [authStatus.lockRemainingSeconds]);

  useEffect(() => {
    if (lockSeconds <= 0) return;
    const timer = window.setInterval(() => {
      setLockSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [lockSeconds]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const isFormatInvalid = touched && pin.length > 0 && !/^\d{4,8}$/.test(pin);
  const activeError = errorMessage || (isFormatInvalid ? 'PIN harus terdiri dari 4 hingga 8 digit angka.' : null);

  function handlePinChange(rawValue: string) {
    const digitsOnly = rawValue.replace(/\D/g, '').slice(0, 8);
    setPin(digitsOnly);
    if (errorMessage) setErrorMessage(null);
  }

  function appendDigit(digit: string) {
    if (submitting || lockSeconds > 0) return;
    setPin((prev) => (prev.length >= 8 ? prev : `${prev}${digit}`));
    if (errorMessage) setErrorMessage(null);
    inputRef.current?.focus();
  }

  function handleBackspace() {
    if (submitting || lockSeconds > 0) return;
    setPin((prev) => prev.slice(0, -1));
    if (errorMessage) setErrorMessage(null);
    inputRef.current?.focus();
  }

  function handleClear() {
    if (submitting || lockSeconds > 0) return;
    setPin('');
    setErrorMessage(null);
    inputRef.current?.focus();
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting || lockSeconds > 0) return;
    setTouched(true);

    if (!/^\d{4,8}$/.test(pin)) {
      setErrorMessage('Masukkan PIN valid (4–8 digit angka).');
      inputRef.current?.focus();
      return;
    }

    setSubmitting(true);
    setErrorMessage(null);
    try {
      const res = await apiRequest<{
        authenticated: boolean;
        sessionToken?: string;
      }>('/auth/login', {
        method: 'POST',
        body: { pin },
        suppressAuthRedirect: true,
      });
      if (res?.sessionToken) {
        setSessionToken(res.sessionToken);
      }
      setPin('');
      await onUnlocked();
    } catch (err: any) {
      if (err?.retryAfterSeconds) {
        setLockSeconds(Number(err.retryAfterSeconds));
      }
      setErrorMessage(err?.message || 'PIN tidak valid. Silakan coba lagi.');
      setPin('');
      window.setTimeout(() => inputRef.current?.focus(), 20);
    } finally {
      setSubmitting(false);
    }
  }

  const expectedDots = Math.max(4, Math.min(8, authStatus.pinLength || 6));
  const dotCount = Math.max(expectedDots, pin.length);

  return (
    <div className="eios-canvas min-h-screen flex flex-col">
      {/* SAP Storey 1: Quiet #f5f6f7 Global Chrome Bar */}
      <header className="eios-header px-5 py-3 border-b flex items-center justify-between">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="w-8 h-8 rounded-[8px] flex items-center justify-center shrink-0 text-white"
            style={{ backgroundColor: '#0057d2' }}
          >
            <Layers className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-display text-sm font-bold truncate" style={{ color: 'var(--text-primary)' }}>
                {authStatus.appTitle || 'EIOS Platform'}
              </span>
              <span
                className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded-[4px]"
                style={{
                  backgroundColor: 'var(--surface-band-blue)',
                  color: 'var(--brand-primary)',
                }}
              >
                SAP Horizon v4
              </span>
            </div>
            <div className="text-[11px] truncate" style={{ color: 'var(--text-muted)' }}>
              {authStatus.appSubtitle || 'Enterprise Intelligence OS'}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onToggleDarkMode}
          className="eios-btn eios-btn-secondary eios-focus"
          aria-label={darkMode ? 'Aktifkan SAP Daylight Light Mode' : 'Aktifkan SAP Evening Dark Mode'}
        >
          {darkMode ? (
            <Sun className="w-3.5 h-3.5" style={{ color: 'var(--brand-gold)' }} aria-hidden="true" />
          ) : (
            <Moon className="w-3.5 h-3.5" aria-hidden="true" />
          )}
          <span>{darkMode ? 'Daylight' : 'Evening'}</span>
        </button>
      </header>

      {/* Main Split Enterprise Auth Card (SAP Navy Hero + Crisp White Auth Form) */}
      <main className="flex-1 flex items-center justify-center p-3 sm:p-5">
        <div
          className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 rounded-[12px] overflow-hidden border"
          style={{
            backgroundColor: 'var(--surface-card)',
            borderColor: 'var(--border-default)',
            boxShadow: 'var(--shadow-elevated)',
          }}
        >
          {/* Left Signature SAP Institutional Navy Hero Panel (#022879 -> #0040b0) */}
          <aside
            className="hidden lg:flex lg:col-span-5 flex-col justify-between p-6 text-white"
            style={{
              background: 'linear-gradient(155deg, #022879 0%, #0040b0 62%, #0057d2 100%)',
            }}
          >
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#6bc0ff]">
                  <span className="w-1.5 h-1.5 rounded-[2px] bg-[#6bc0ff]" aria-hidden="true" />
                  Enterprise Financial Suite
                </div>
                <h2 className="font-display text-2xl font-bold leading-tight text-white">
                  {authStatus.appTitle || 'EIOS Platform'}
                </h2>
                <p className="text-xs leading-relaxed text-white/85">
                  Kendali keuangan korporasi, general ledger double-entry, treasury, pajak Indonesia, dan intelijen ekonomi makro dalam standar antarmuka enterprise.
                </p>
              </div>

              <div className="space-y-2.5 pt-2">
                <div className="p-3 rounded-[8px] border border-white/15 bg-white/10 flex items-start gap-2.5">
                  <Landmark className="w-4 h-4 mt-0.5 shrink-0 text-[#6bc0ff]" aria-hidden="true" />
                  <div>
                    <div className="text-xs font-semibold text-white">20 Modul Terpadu · 4 Pilar</div>
                    <div className="text-[11px] mt-0.5 text-white/80 leading-snug">
                      GL, Cost ABC, Budget, Procurement, Aset, PSAK 116, Treasury, Pajak &amp; Risiko.
                    </div>
                  </div>
                </div>

                <div className="p-3 rounded-[8px] border border-white/15 bg-white/10 flex items-start gap-2.5">
                  <BarChart3 className="w-4 h-4 mt-0.5 shrink-0 text-[#6bc0ff]" aria-hidden="true" />
                  <div>
                    <div className="text-xs font-semibold text-white">Analitik &amp; Diagram Direksi</div>
                    <div className="text-[11px] mt-0.5 text-white/80 leading-snug">
                      Sankey P&amp;L, Capital Treemap, 12M Cashflow, Risk Heatmap 5×5 &amp; Arsitektur Data.
                    </div>
                  </div>
                </div>

                <div className="p-3 rounded-[8px] border border-white/15 bg-white/10 flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 mt-0.5 shrink-0 text-[#6bc0ff]" aria-hidden="true" />
                  <div>
                    <div className="text-xs font-semibold text-white">Brankas Sesi PIN (scrypt)</div>
                    <div className="text-[11px] mt-0.5 text-white/80 leading-snug">
                      SQLite WAL lokal terenkripsi PIN dengan anti brute-force &amp; auto-lock.
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-white/15 flex items-center justify-between text-[10.5px] font-mono text-white/75">
              <span>SAP HORIZON v4.0</span>
              <span>{authStatus.desktopMode ? 'DESKTOP .EXE' : 'ENTERPRISE SERVER'}</span>
            </div>
          </aside>

          {/* Right SAP Clean Canvas Auth Form */}
          <div className="lg:col-span-7 p-5 sm:p-6 flex flex-col justify-center">
            <div className="max-w-sm w-full mx-auto space-y-3.5">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-2.5">
                  <div
                    className="w-9 h-9 rounded-[8px] flex items-center justify-center shrink-0"
                    style={{
                      backgroundColor: 'var(--surface-band-blue)',
                      color: 'var(--brand-primary)',
                    }}
                  >
                    <Lock className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <div>
                    <h1
                      id={headingId}
                      className="font-display text-lg font-bold leading-tight"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      Masuk dengan PIN Aplikasi
                    </h1>
                    <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                      Verifikasi otorisasi lokal untuk membuka ruang kerja keuangan.
                    </p>
                  </div>
                </div>
              </div>

              {authStatus.isDefaultPin && (
                <div
                  role="status"
                  className="flex items-start gap-2.5 rounded-[8px] border px-3.5 py-2.5 text-xs"
                  style={{
                    backgroundColor: 'var(--surface-band-blue)',
                    borderColor: 'color-mix(in oklab, var(--brand-primary) 26%, transparent)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  <Info className="w-4 h-4 mt-0.5 shrink-0" style={{ color: 'var(--brand-primary)' }} aria-hidden="true" />
                  <div>
                    <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>PIN awal default: </span>
                    <code
                      className="font-mono font-bold px-1.5 py-0.5 rounded-[4px]"
                      style={{ backgroundColor: 'var(--surface-card)', color: 'var(--brand-primary)' }}
                    >
                      123456
                    </code>
                    <div className="text-[11px] mt-0.5" style={{ color: 'var(--text-muted)' }}>
                      Ubah atau nonaktifkan PIN kapan saja melalui menu <strong>Pengaturan Aplikasi</strong>.
                    </div>
                  </div>
                </div>
              )}

              {/* Visual PIN Dot Indicator */}
              <div className="flex items-center justify-center gap-2.5 py-1" aria-hidden="true">
                {Array.from({ length: dotCount }).map((_, idx) => {
                  const filled = idx < pin.length;
                  return (
                    <span
                      key={idx}
                      className="w-3.5 h-3.5 rounded-[4px] border transition-all"
                      style={{
                        backgroundColor: filled ? 'var(--brand-primary)' : 'var(--surface-subtle)',
                        borderColor: filled ? 'var(--brand-primary)' : 'var(--border-default)',
                        transform: filled ? 'scale(1.1)' : 'scale(1)',
                      }}
                    />
                  );
                })}
              </div>

              <form
                method="POST"
                action="/api/v1/auth/login"
                aria-labelledby={headingId}
                onSubmit={handleSubmit}
                noValidate
                className="space-y-3.5"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor={pinInputId}
                      className="block text-xs font-semibold"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      PIN Akses <span aria-hidden="true" style={{ color: 'var(--fin-loss)' }}>*</span>
                    </label>
                    <span id={pinHintId} className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                      4–8 digit angka
                    </span>
                  </div>

                  <div className="relative flex items-center">
                    <KeyRound
                      className="w-4 h-4 absolute left-3.5 pointer-events-none"
                      style={{ color: 'var(--text-muted)' }}
                      aria-hidden="true"
                    />
                    <input
                      ref={inputRef}
                      id={pinInputId}
                      name="pin"
                      type={showPin ? 'text' : 'password'}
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
                      disabled={submitting || lockSeconds > 0}
                      value={pin}
                      onChange={(e) => handlePinChange(e.target.value)}
                      onBlur={() => setTouched(true)}
                      aria-invalid={activeError ? 'true' : 'false'}
                      aria-describedby={activeError ? `${pinHintId} ${pinErrorId}` : pinHintId}
                      placeholder="Masukkan PIN..."
                      className="eios-field w-full min-h-11 pl-10 pr-11 py-2 text-base font-mono tracking-[0.3em] rounded-[8px] border placeholder:tracking-normal placeholder:font-sans placeholder:text-sm"
                      style={{
                        backgroundColor: 'var(--surface-card)',
                        borderColor: activeError ? 'var(--fin-loss)' : 'var(--border-default)',
                        color: 'var(--text-primary)',
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPin((prev) => !prev)}
                      aria-pressed={showPin}
                      aria-label={showPin ? 'Sembunyikan PIN' : 'Tampilkan PIN'}
                      aria-describedby={toggleWarnId}
                      className="eios-focus absolute right-2 p-2 rounded-[6px]"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      {showPin ? <EyeOff className="w-4 h-4" aria-hidden="true" /> : <Eye className="w-4 h-4" aria-hidden="true" />}
                    </button>
                    <span id={toggleWarnId} className="visually-hidden">
                      Perhatian: tombol ini menampilkan digit PIN di layar.
                    </span>
                  </div>

                  <div
                    id={pinErrorId}
                    role={activeError ? 'alert' : 'status'}
                    aria-live="polite"
                    className="min-h-[1.25rem]"
                  >
                    {lockSeconds > 0 ? (
                      <div className="flex items-center gap-1.5 text-xs mt-1" style={{ color: 'var(--fin-warning)' }}>
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>Login dikunci sementara. Coba lagi dalam {lockSeconds} detik.</span>
                      </div>
                    ) : activeError ? (
                      <div className="flex items-center gap-1.5 text-xs mt-1" style={{ color: 'var(--fin-loss)' }}>
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{activeError}</span>
                      </div>
                    ) : null}
                  </div>
                </div>

                {/* Numeric Keypad */}
                <div className="grid grid-cols-3 gap-2" role="group" aria-label="Tombol angka PIN">
                  {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
                    <button
                      key={digit}
                      type="button"
                      disabled={submitting || lockSeconds > 0}
                      onClick={() => appendDigit(digit)}
                      className="eios-keypad-key eios-focus text-base font-mono font-semibold disabled:opacity-40"
                    >
                      {digit}
                    </button>
                  ))}
                  <button
                    type="button"
                    disabled={submitting || lockSeconds > 0}
                    onClick={handleClear}
                    className="eios-keypad-key eios-focus text-xs font-medium disabled:opacity-40"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    Bersihkan
                  </button>
                  <button
                    type="button"
                    disabled={submitting || lockSeconds > 0}
                    onClick={() => appendDigit('0')}
                    className="eios-keypad-key eios-focus text-base font-mono font-semibold disabled:opacity-40"
                  >
                    0
                  </button>
                  <button
                    type="button"
                    disabled={submitting || lockSeconds > 0}
                    onClick={handleBackspace}
                    aria-label="Hapus satu digit terakhir"
                    className="eios-keypad-key eios-focus flex items-center justify-center disabled:opacity-40"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    <Delete className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={submitting || lockSeconds > 0}
                  className="eios-btn eios-btn-primary eios-focus w-full !min-h-11 !text-sm !font-semibold"
                >
                  <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                  <span>{submitting ? 'Memverifikasi PIN...' : 'Buka Aplikasi'}</span>
                </button>
              </form>

              <div
                className="pt-2.5 border-t flex items-center justify-between text-[11px]"
                style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-muted)' }}
              >
                <span>Enkripsi scrypt · Sesi HttpOnly</span>
                <span>
                  {authStatus.autoLockMinutes > 0
                    ? `Auto-lock ${authStatus.autoLockMinutes} menit`
                    : 'Auto-lock nonaktif'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
