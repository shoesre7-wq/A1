import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  CornerDownLeft,
  Lock,
  Moon,
  Search,
  Settings,
  SlidersHorizontal,
  Sun,
  X,
} from 'lucide-react';
import { CenterId } from '../../types/eios';
import { UiDensity } from '../../design/tokens';
import { closeTopLayerDialog } from '../../lib/topLayer';

export interface CommandNavItem {
  id: CenterId;
  label: string;
  group: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  navItems: CommandNavItem[];
  onNavigate: (center: CenterId) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  currency: 'IDR' | 'USD';
  onChangeCurrency: (c: 'IDR' | 'USD') => void;
  density: UiDensity;
  onChangeDensity: (d: UiDensity) => void;
  pinEnabled: boolean;
  onLockNow: () => void;
}

export function CommandPalette({
  open,
  onClose,
  navItems,
  onNavigate,
  darkMode,
  onToggleDarkMode,
  currency,
  onChangeCurrency,
  density,
  onChangeDensity,
  pinEnabled,
  onLockNow,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const pressedOutsideRef = useRef(false);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      setQuery('');
      setActiveIndex(0);
      dialog.showModal();
      window.setTimeout(() => inputRef.current?.focus(), 25);
    } else if (!open && dialog.open) {
      closeTopLayerDialog(dialog);
    }
  }, [open]);

  const actions = useMemo(() => {
    const quick: Array<{
      id: string;
      label: string;
      meta: string;
      icon: React.ComponentType<{ className?: string }>;
      run: () => void;
    }> = [
      {
        id: 'act-theme',
        label: darkMode ? 'Ganti Tema ke Light (SAP Horizon Daylight)' : 'Ganti Tema ke Dark (SAP Horizon Evening)',
        meta: 'Tampilan',
        icon: darkMode ? Sun : Moon,
        run: () => onToggleDarkMode(),
      },
      {
        id: 'act-currency',
        label: currency === 'IDR' ? 'Ubah Mata Uang Tampilan ke USD' : 'Ubah Mata Uang Tampilan ke IDR',
        meta: 'Mata Uang',
        icon: SlidersHorizontal,
        run: () => onChangeCurrency(currency === 'IDR' ? 'USD' : 'IDR'),
      },
      {
        id: 'act-density',
        label: `Ubah Kerapatan UI (Saat ini: ${density})`,
        meta: 'Design Token',
        icon: SlidersHorizontal,
        run: () =>
          onChangeDensity(
            density === 'compact' ? 'comfortable' : density === 'comfortable' ? 'spacious' : 'compact'
          ),
      },
      {
        id: 'act-settings',
        label: 'Buka Pengaturan Aplikasi, PIN & Design Tokens',
        meta: 'Governance',
        icon: Settings,
        run: () => onNavigate('settings'),
      },
    ];

    if (pinEnabled) {
      quick.push({
        id: 'act-lock',
        label: 'Kunci Aplikasi Sekarang (Layar PIN)',
        meta: 'Keamanan',
        icon: Lock,
        run: () => onLockNow(),
      });
    }

    const q = query.trim().toLowerCase();
    const matchedNav = navItems
      .filter((item) => !q || item.label.toLowerCase().includes(q) || item.group.toLowerCase().includes(q))
      .slice(0, q ? 12 : 8)
      .map((item) => ({
        id: `nav-${item.id}`,
        label: item.label,
        meta: item.group,
        icon: item.icon,
        run: () => onNavigate(item.id),
      }));

    const matchedQuick = quick.filter(
      (a) => !q || a.label.toLowerCase().includes(q) || a.meta.toLowerCase().includes(q)
    );

    return [...matchedQuick, ...matchedNav];
  }, [
    query,
    navItems,
    darkMode,
    currency,
    density,
    pinEnabled,
    onToggleDarkMode,
    onChangeCurrency,
    onChangeDensity,
    onNavigate,
    onLockNow,
  ]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  function executeItem(idx: number) {
    const item = actions[idx];
    if (!item) return;
    closeTopLayerDialog(dialogRef.current);
    item.run();
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      {...({ closedby: 'any' } as any)}
      onClose={() => onClose()}
      onPointerDown={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        pressedOutsideRef.current =
          e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      }}
      onPointerUp={(e) => {
        if (!pressedOutsideRef.current) return;
        const r = e.currentTarget.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) {
          closeTopLayerDialog(dialogRef.current);
        }
      }}
      className="eios-dialog eios-command-dialog"
    >
      <h1 id={titleId} className="visually-hidden">
        Command Palette Navigasi Cepat EIOS
      </h1>

      <div
        className="flex items-center gap-2.5 px-4 py-3.5 border-b"
        style={{
          borderColor: 'var(--border-default)',
          backgroundColor: 'var(--surface-elevated)',
        }}
      >
        <Search className="w-4 h-4 shrink-0" style={{ color: 'var(--brand-gold)' }} aria-hidden="true" />
        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.nativeEvent.isComposing) return;
            if (e.key === 'ArrowDown') {
              e.preventDefault();
              setActiveIndex((prev) => (actions.length ? (prev + 1) % actions.length : 0));
            } else if (e.key === 'ArrowUp') {
              e.preventDefault();
              setActiveIndex((prev) => (actions.length ? (prev - 1 + actions.length) % actions.length : 0));
            } else if (e.key === 'Enter' && actions[activeIndex]) {
              e.preventDefault();
              executeItem(activeIndex);
            }
          }}
          placeholder="Cari modul keuangan, analisis ekonomi, pengaturan, atau aksi cepat..."
          aria-label="Cari modul atau aksi cepat"
          className="flex-1 bg-transparent text-sm focus:outline-none"
          style={{ color: 'var(--text-primary)' }}
        />
        <button
          type="button"
          onClick={() => closeTopLayerDialog(dialogRef.current)}
          className="eios-focus p-1.5 rounded-md border"
          style={{
            borderColor: 'var(--border-hairline)',
            color: 'var(--text-muted)',
          }}
          aria-label="Tutup command palette"
        >
          <X className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>

      <div className="max-h-[370px] overflow-y-auto p-2 space-y-0.5 eios-scroll-shadows">
        {actions.length === 0 ? (
          <div className="py-8 text-center text-xs" style={{ color: 'var(--text-muted)' }}>
            Tidak ada modul atau aksi yang cocok dengan &ldquo;{query}&rdquo;.
          </div>
        ) : (
          actions.map((item, idx) => {
            const Icon = item.icon;
            const selected = idx === activeIndex;
            return (
              <button
                key={item.id}
                type="button"
                onMouseEnter={() => setActiveIndex(idx)}
                onClick={() => executeItem(idx)}
                className="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg text-xs text-left transition-colors"
                style={{
                  backgroundColor: selected ? 'var(--surface-selected)' : 'transparent',
                  color: selected ? 'var(--brand-primary)' : 'var(--text-primary)',
                }}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon className="w-3.5 h-3.5 shrink-0 opacity-85" />
                  <span className="font-medium truncate">{item.label}</span>
                </span>
                <span className="flex items-center gap-1.5 shrink-0 text-[10.5px]" style={{ color: 'var(--text-muted)' }}>
                  <span>{item.meta}</span>
                  <ArrowRight className="w-3 h-3 opacity-60" aria-hidden="true" />
                </span>
              </button>
            );
          })
        )}
      </div>

      <div
        className="px-4 py-2.5 border-t flex items-center justify-between text-[10.5px]"
        style={{
          borderColor: 'var(--border-hairline)',
          backgroundColor: 'var(--surface-subtle)',
          color: 'var(--text-muted)',
        }}
      >
        <span className="inline-flex items-center gap-1.5">
          <CornerDownLeft className="w-3 h-3" aria-hidden="true" /> Enter untuk membuka · ↑↓ navigasi
        </span>
        <span className="font-mono">ESC tutup</span>
      </div>
    </dialog>
  );
}
