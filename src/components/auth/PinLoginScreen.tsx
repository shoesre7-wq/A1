import React, { useEffect, useId, useRef, useState } from 'react';
import {
  AlertTriangle,
  Delete,
  Eye,
  EyeOff,
  Info,
  KeyRound,
  Layers,
  Lock,
  Moon,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import { apiRequest } from '../../lib/api';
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
    // Allow only numeric digits, up to 8 digits, without blocking paste
    const digitsOnly = rawValue.replace(/\D/g, '').slice(0, 8);
    setPin(digitsOnly);
    if (errorMessage) setErrorMessage(null);
  }

  function appendDigit(digit: string) {
    if (submitting || lockSeconds > 0) return;
    setPin((prev) => {
      if (prev.length >= 8) return prev;
      return `${prev}${digit}`;
    });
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
      await apiRequest('/auth/login', {
        method: 'POST',
        body: { pin },
        suppressAuthRedirect: true,
      });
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
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#090E1A] text-slate-900 dark:text-slate-100">
      {/* Top Utility Bar */}
      <header className="px-5 py-3.5 flex items-center justify-between border-b border-slate-200/80 dark:border-slate-800/80 bg-white/80 dark:bg-[#0D1322]/80 backdrop-blur">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-7 h-7 rounded-md bg-sky-700 text-white flex items-center justify-center shrink-0">
            <Layers className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-bold tracking-tight text-slate-900 dark:text-slate-50 truncate">
              {authStatus.appTitle || 'EIOS Platform'}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              {authStatus.appSubtitle || 'Enterprise Intelligence OS'}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onToggleDarkMode}
          className="eios-focus inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          aria-label={darkMode ? 'Aktifkan Light Mode' : 'Aktifkan Dark Mode'}
        >
          {darkMode ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5 text-slate-700" />}
          <span>{darkMode ? 'Light' : 'Dark'}</span>
        </button>
      </header>

      {/* Main Centered Lock Card */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-md rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] shadow-xl overflow-hidden">
          <div className="px-6 pt-6 pb-4 border-b border-slate-200 dark:border-slate-800 text-center">
            <div className="mx-auto w-12 h-12 rounded-xl bg-sky-600/10 dark:bg-sky-500/15 border border-sky-500/25 text-sky-700 dark:text-sky-400 flex items-center justify-center mb-3">
              <Lock className="w-6 h-6" aria-hidden="true" />
            </div>
            <h1 id={headingId} className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-50">
              Masuk dengan PIN Aplikasi
            </h1>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Masukkan PIN keamanan untuk membuka workspace {authStatus.appTitle || 'EIOS Platform'}.
            </p>
          </div>

          <div className="p-6 space-y-5">
            {authStatus.isDefaultPin && (
              <div
                role="status"
                className="flex items-start gap-2.5 rounded-lg border border-sky-500/30 bg-sky-500/10 px-3.5 py-2.5 text-xs text-sky-900 dark:text-sky-200"
              >
                <Info className="w-4 h-4 mt-0.5 shrink-0 text-sky-600 dark:text-sky-400" aria-hidden="true" />
                <div>
                  <span className="font-semibold">PIN awal default: </span>
                  <code className="font-mono font-bold px-1.5 py-0.5 rounded bg-sky-500/20">123456</code>
                  <div className="text-[11px] opacity-90 mt-0.5">
                    Anda dapat mengubah atau menonaktifkan PIN melalui menu <strong>Pengaturan Aplikasi</strong> setelah masuk.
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
                    className={`w-3.5 h-3.5 rounded-full border transition-all ${
                      filled
                        ? 'bg-sky-600 dark:bg-sky-400 border-sky-600 dark:border-sky-400 scale-110'
                        : 'bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-600'
                    }`}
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
              className="space-y-4"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor={pinInputId} className="block text-xs font-medium text-slate-700 dark:text-slate-200">
                    PIN Akses <span aria-hidden="true" className="text-rose-500">*</span>
                  </label>
                  <span id={pinHintId} className="text-[11px] text-slate-500 dark:text-slate-400">
                    4–8 digit angka
                  </span>
                </div>

                <div className="relative flex items-center">
                  <KeyRound
                    className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none"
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
                    autoComplete="current-password"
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
                    className="eios-field w-full min-h-12 pl-10 pr-11 py-2.5 text-base font-mono tracking-[0.3em] rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:tracking-normal placeholder:font-sans placeholder:text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPin((prev) => !prev)}
                    aria-pressed={showPin}
                    aria-label={showPin ? 'Sembunyikan PIN' : 'Tampilkan PIN'}
                    aria-describedby={toggleWarnId}
                    className="eios-focus absolute right-2 p-2 rounded-md text-slate-500 hover:text-slate-900 dark:hover:text-slate-100"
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
                    <div className="flex items-center gap-1.5 text-xs text-amber-700 dark:text-amber-300 mt-1">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Login dikunci sementara. Coba lagi dalam {lockSeconds} detik.</span>
                    </div>
                  ) : activeError ? (
                    <div className="flex items-center gap-1.5 text-xs text-rose-700 dark:text-rose-300 mt-1">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{activeError}</span>
                    </div>
                  ) : null}
                </div>
              </div>

              {/* Numeric Keypad (Accessible Helper Alongside Keyboard / Paste) */}
              <div className="grid grid-cols-3 gap-2" role="group" aria-label="Tombol angka PIN">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
                  <button
                    key={digit}
                    type="button"
                    disabled={submitting || lockSeconds > 0}
                    onClick={() => appendDigit(digit)}
                    className="eios-focus min-h-12 rounded-lg border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 active:scale-[0.98] text-base font-mono font-semibold text-slate-800 dark:text-slate-100 transition-colors disabled:opacity-40"
                  >
                    {digit}
                  </button>
                ))}
                <button
                  type="button"
                  disabled={submitting || lockSeconds > 0}
                  onClick={handleClear}
                  className="eios-focus min-h-12 rounded-lg border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-800/40 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-medium text-slate-600 dark:text-slate-300 transition-colors disabled:opacity-40"
                >
                  Bersihkan
                </button>
                <button
                  type="button"
                  disabled={submitting || lockSeconds > 0}
                  onClick={() => appendDigit('0')}
                  className="eios-focus min-h-12 rounded-lg border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 active:scale-[0.98] text-base font-mono font-semibold text-slate-800 dark:text-slate-100 transition-colors disabled:opacity-40"
                >
                  0
                </button>
                <button
                  type="button"
                  disabled={submitting || lockSeconds > 0}
                  onClick={handleBackspace}
                  aria-label="Hapus satu digit terakhir"
                  className="eios-focus min-h-12 rounded-lg border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-800/40 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center transition-colors disabled:opacity-40"
                >
                  <Delete className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <button
                type="submit"
                disabled={submitting || lockSeconds > 0}
                className="eios-focus w-full min-h-12 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-sky-700 hover:bg-sky-800 disabled:opacity-50 text-white text-sm font-semibold transition-colors"
              >
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                <span>{submitting ? 'Memverifikasi PIN...' : 'Buka Aplikasi'}</span>
              </button>
            </form>
          </div>

          <div className="px-6 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
            <span>Proteksi Lokal · Enkripsi scrypt</span>
            <span>
              {authStatus.autoLockMinutes > 0
                ? `Auto-lock ${authStatus.autoLockMinutes} menit`
                : 'Auto-lock nonaktif'}
            </span>
          </div>
        </div>
      </main>
    </div>
  );
}
