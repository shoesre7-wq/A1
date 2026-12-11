import React, { useEffect, useId, useRef } from 'react';
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  CheckCircle2,
  Info,
  Minus,
  RefreshCw,
  X,
} from 'lucide-react';
import { closeTopLayerDialog } from '../../lib/topLayer';

export function PageHeader({
  domainLabel,
  title,
  subtitle,
  actions,
}: {
  domainLabel: string;
  title: string;
  subtitle: string;
  actions?: React.ReactNode;
}) {
  return (
    <div
      className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between pb-4 border-b"
      style={{ borderColor: 'var(--border-default)' }}
    >
      <div className="space-y-1.5 min-w-0">
        <div
          className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.08em] max-w-full"
          style={{ color: 'var(--brand-primary)' }}
        >
          <span
            className="inline-block w-2 h-2 rounded-full shrink-0"
            style={{ backgroundColor: 'var(--brand-gold)' }}
            aria-hidden="true"
          />
          <span className="truncate">{domainLabel}</span>
        </div>
        <h1
          className="font-display font-bold tracking-tight leading-[1.18]"
          style={{
            fontSize: 'var(--text-page-title)',
            color: 'var(--text-primary)',
          }}
        >
          {title}
        </h1>
        <p
          className="text-xs max-w-[70ch] leading-relaxed"
          style={{ color: 'var(--text-muted)' }}
        >
          {subtitle}
        </p>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-1.5 shrink-0">{actions}</div>}
    </div>
  );
}

export function KpiCard({
  label,
  value,
  meta,
  tone = 'neutral',
  onClick,
}: {
  label: string;
  value: string;
  meta: string;
  tone?: 'neutral' | 'positive' | 'warning' | 'danger';
  onClick?: () => void;
}) {
  const toneColor =
    tone === 'positive'
      ? 'var(--fin-profit)'
      : tone === 'warning'
      ? 'var(--fin-warning)'
      : tone === 'danger'
      ? 'var(--fin-loss)'
      : 'var(--text-muted)';

  const accentBar =
    tone === 'positive'
      ? 'var(--fin-profit)'
      : tone === 'warning'
      ? 'var(--brand-gold)'
      : tone === 'danger'
      ? 'var(--fin-loss)'
      : 'var(--brand-primary)';

  const toneBg =
    tone === 'positive'
      ? 'var(--fin-profit-bg)'
      : tone === 'warning'
      ? 'var(--fin-warning-bg)'
      : tone === 'danger'
      ? 'var(--fin-loss-bg)'
      : 'var(--brand-primary-soft)';

  const TrendIcon =
    tone === 'positive' ? ArrowUpRight : tone === 'danger' ? ArrowDownRight : Minus;

  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`eios-kpi-card text-left w-full flex flex-col justify-between gap-2 ${
        onClick ? 'eios-kpi-card-interactive eios-focus' : ''
      }`}
      style={{ '--kpi-accent': accentBar } as React.CSSProperties}
    >
      <div className="flex items-center justify-between gap-1.5">
        <span
          className="text-[10px] font-semibold uppercase tracking-[0.04em] truncate"
          style={{ color: 'var(--text-muted)' }}
          title={label}
        >
          {label}
        </span>
        <span
          className="w-5 h-5 rounded-md inline-flex items-center justify-center shrink-0"
          style={{ backgroundColor: toneBg, color: tone === 'neutral' ? 'var(--brand-primary)' : toneColor }}
          aria-hidden="true"
        >
          <TrendIcon className="w-3 h-3" />
        </span>
      </div>
      <div
        className="eios-kpi-value font-bold font-mono tabular-nums leading-tight tracking-tight truncate"
        style={{ color: 'var(--text-primary)' }}
      >
        {value}
      </div>
      <div className="text-[10.5px] font-medium truncate" style={{ color: toneColor }} title={meta}>
        {meta}
      </div>
    </Tag>
  );
}

export function Panel({
  title,
  subtitle,
  rightSlot,
  children,
  className = '',
}: {
  title: string;
  subtitle?: string;
  rightSlot?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`eios-panel ${className}`}>
      <div className="eios-panel-head flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div className="min-w-0">
          <h2
            className="text-[13.5px] font-bold tracking-tight leading-snug"
            style={{ color: 'var(--text-primary)' }}
          >
            {title}
          </h2>
          {subtitle && (
            <p className="text-[11px] leading-snug mt-0.5" style={{ color: 'var(--text-muted)' }}>
              {subtitle}
            </p>
          )}
        </div>
        {rightSlot && <div className="flex items-center gap-2 shrink-0">{rightSlot}</div>}
      </div>
      <div className="eios-panel-body">{children}</div>
    </section>
  );
}

export function StatusLabel({
  status,
  tone,
}: {
  status: string;
  tone?: 'success' | 'warning' | 'danger' | 'info' | 'neutral';
}) {
  let resolvedTone = tone;
  if (!resolvedTone) {
    const s = status.toUpperCase();
    if (
      [
        'APPROVED',
        'POSTED',
        'COMPLETED',
        'ACTIVE',
        'HEALTHY',
        'COMPLIANT',
        'EFFECTIVE',
        'PUBLISHED',
        'THREE_WAY_MATCHED',
        'FAVORABLE',
        'LOW',
        'GOOD',
        'PASSED',
        'CONVERTED_TO_DECISION',
      ].some((k) => s.includes(k))
    ) {
      resolvedTone = 'success';
    } else if (
      [
        'PENDING',
        'IN_REVIEW',
        'IN_PROGRESS',
        'PARTIAL',
        'WARNING',
        'MITIGATING',
        'MEDIUM',
        'FAIR',
        'PREPARED',
        'VALIDATED',
        'UNDER_REVIEW',
      ].some((k) => s.includes(k))
    ) {
      resolvedTone = 'warning';
    } else if (
      [
        'CRITICAL',
        'HIGH',
        'REJECTED',
        'EXCEPTION',
        'DEFICIENT',
        'UNFAVORABLE',
        'PRICE_VARIANCE',
        'LOCKED',
        'DISPOSED',
        'OPEN',
      ].some((k) => s.includes(k))
    ) {
      resolvedTone = s === 'OPEN' ? 'info' : 'danger';
    } else {
      resolvedTone = 'neutral';
    }
  }

  const styleMap =
    resolvedTone === 'success'
      ? {
          backgroundColor: 'var(--fin-profit-bg)',
          color: 'var(--fin-profit)',
          borderColor: 'color-mix(in oklab, var(--fin-profit) 24%, transparent)',
        }
      : resolvedTone === 'warning'
      ? {
          backgroundColor: 'var(--fin-warning-bg)',
          color: 'var(--fin-warning)',
          borderColor: 'color-mix(in oklab, var(--fin-warning) 26%, transparent)',
        }
      : resolvedTone === 'danger'
      ? {
          backgroundColor: 'var(--fin-loss-bg)',
          color: 'var(--fin-loss)',
          borderColor: 'color-mix(in oklab, var(--fin-loss) 26%, transparent)',
        }
      : resolvedTone === 'info'
      ? {
          backgroundColor: 'var(--fin-asset-bg)',
          color: 'var(--fin-asset)',
          borderColor: 'color-mix(in oklab, var(--fin-asset) 24%, transparent)',
        }
      : {
          backgroundColor: 'var(--surface-subtle)',
          color: 'var(--text-secondary)',
          borderColor: 'var(--border-hairline)',
        };

  return (
    <span
      className="inline-flex items-center gap-1.5 px-2 py-0.5 text-[10px] font-semibold tracking-[0.03em] rounded-md border whitespace-nowrap"
      style={styleMap}
    >
      <span
        className="w-1.5 h-1.5 rounded-full shrink-0"
        style={{ backgroundColor: styleMap.color }}
        aria-hidden="true"
      />
      {status.replace(/_/g, ' ')}
    </span>
  );
}

export function FeedbackBanner({
  type,
  message,
  onClose,
}: {
  type: 'error' | 'success' | 'info';
  message: string;
  onClose?: () => void;
}) {
  const style =
    type === 'error'
      ? {
          backgroundColor: 'var(--fin-loss-bg)',
          color: 'var(--fin-loss)',
          borderColor: 'color-mix(in oklab, var(--fin-loss) 32%, transparent)',
        }
      : type === 'success'
      ? {
          backgroundColor: 'var(--fin-profit-bg)',
          color: 'var(--fin-profit)',
          borderColor: 'color-mix(in oklab, var(--fin-profit) 32%, transparent)',
        }
      : {
          backgroundColor: 'var(--fin-asset-bg)',
          color: 'var(--fin-asset)',
          borderColor: 'color-mix(in oklab, var(--fin-asset) 32%, transparent)',
        };

  const Icon = type === 'error' ? AlertTriangle : type === 'success' ? CheckCircle2 : Info;

  return (
    <div
      className="flex items-start justify-between gap-2.5 rounded-lg border px-3.5 py-2.5 text-xs font-medium"
      style={style}
    >
      <div className="flex items-start gap-2">
        <Icon className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
        <span>{message}</span>
      </div>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="eios-focus p-0.5 opacity-75 hover:opacity-100 rounded"
          aria-label="Tutup notifikasi"
        >
          <X className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

export function LoadingState({ label = 'Memuat data...' }: { label?: string }) {
  return (
    <div
      className="flex items-center justify-center gap-2.5 py-12 text-xs font-medium"
      style={{ color: 'var(--text-muted)' }}
    >
      <RefreshCw className="w-4 h-4 animate-spin" style={{ color: 'var(--brand-primary)' }} aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  message,
  action,
}: {
  title: string;
  description?: string;
  message?: string;
  action?: React.ReactNode;
}) {
  return (
    <div
      className="flex flex-col items-center justify-center text-center py-9 px-5 rounded-xl border border-dashed"
      style={{
        borderColor: 'var(--border-strong)',
        backgroundColor: 'var(--surface-subtle)',
      }}
    >
      <div className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
        {title}
      </div>
      <p className="mt-1 text-[11px] max-w-md leading-relaxed" style={{ color: 'var(--text-muted)' }}>
        {description || message}
      </p>
      {action && <div className="mt-3.5">{action}</div>}
    </div>
  );
}

export function ActionMessage({
  tone,
  message,
  onClose,
}: {
  tone: 'error' | 'success' | 'info' | 'warning';
  message: string;
  onClose?: () => void;
}) {
  const mappedType = tone === 'warning' ? 'info' : tone;
  return <FeedbackBanner type={mappedType} message={message} onClose={onClose} />;
}

export function LoadingBlock({ label = 'Memuat data...' }: { label?: string }) {
  return <LoadingState label={label} />;
}

export interface DataTableColumn<T = any> {
  key: string;
  label: string;
  align?: 'left' | 'right' | 'center';
  render?: (row: T) => React.ReactNode;
}

export function DataTable<T extends Record<string, any> = any>({
  columns,
  rows,
  caption = 'Tabel data finansial',
}: {
  columns: DataTableColumn<T>[];
  rows: T[];
  caption?: string;
}) {
  if (!rows || rows.length === 0) {
    return (
      <div className="text-center py-7 text-xs" style={{ color: 'var(--text-muted)' }}>
        Tidak ada baris data untuk ditampilkan.
      </div>
    );
  }
  return (
    <div
      tabIndex={0}
      role="region"
      aria-label={caption}
      className="eios-table-region eios-scroll-shadows"
    >
      <table className="eios-table">
        <caption className="visually-hidden">{caption}</caption>
        <thead>
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                scope="col"
                className={
                  col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : 'text-left'
                }
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rIdx) => (
            <tr key={row.id || rIdx}>
              {columns.map((col) => (
                <td
                  key={col.key}
                  className={
                    col.align === 'right'
                      ? 'text-right font-mono tabular-nums'
                      : col.align === 'center'
                      ? 'text-center'
                      : 'text-left'
                  }
                >
                  {col.render ? col.render(row) : row[col.key] ?? '-'}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/**
 * Native `<dialog>`-backed DrillDownDrawer with `@starting-style` + `allow-discrete`
 * smooth top-layer entry/exit animations, Esc + light-dismiss support, and scroll-chaining protection.
 */
export function DrillDownDrawer({
  open,
  title,
  subtitle,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const titleId = useId();
  const pressedOutsideRef = useRef(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      closeTopLayerDialog(dialog);
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      {...({ closedby: 'any' } as any)}
      onClose={() => onClose()}
      onPointerDown={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        pressedOutsideRef.current =
          e.clientX < rect.left ||
          e.clientX > rect.right ||
          e.clientY < rect.top ||
          e.clientY > rect.bottom;
      }}
      onPointerUp={(e) => {
        if (!pressedOutsideRef.current) return;
        const rect = e.currentTarget.getBoundingClientRect();
        const outside =
          e.clientX < rect.left ||
          e.clientX > rect.right ||
          e.clientY < rect.top ||
          e.clientY > rect.bottom;
        if (outside) {
          closeTopLayerDialog(dialogRef.current);
        }
      }}
      className="eios-dialog eios-drawer"
    >
      <div
        className="flex items-start justify-between gap-4 px-6 py-4 border-b shrink-0"
        style={{ borderColor: 'var(--border-default)', backgroundColor: 'var(--surface-elevated)' }}
      >
        <div className="min-w-0">
          <h1
            id={titleId}
            className="text-base font-bold truncate"
            style={{ color: 'var(--text-primary)' }}
          >
            {title}
          </h1>
          {subtitle && (
            <p className="text-xs mt-0.5 truncate" style={{ color: 'var(--text-muted)' }}>
              {subtitle}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={() => closeTopLayerDialog(dialogRef.current)}
          className="eios-btn eios-btn-secondary eios-focus !min-h-8 !px-2"
          aria-label="Tutup panel detail"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto p-6 space-y-5 eios-scroll-shadows">{children}</div>
    </dialog>
  );
}

export function SimpleBarChart({
  data,
  height = 180,
}: {
  data: Array<{ label: string; primary: number; secondary?: number; primaryLabel?: string; secondaryLabel?: string }>;
  height?: number;
}) {
  if (!data.length) return null;
  const maxVal = Math.max(
    1,
    ...data.flatMap((d) => [Math.abs(d.primary), Math.abs(d.secondary ?? 0)])
  );

  return (
    <div className="w-full space-y-2">
      <div className="flex items-end gap-3 px-2 pt-4" style={{ height }}>
        {data.map((item, idx) => {
          const h1 = Math.max(4, Math.round((Math.abs(item.primary) / maxVal) * (height - 32)));
          const h2 =
            item.secondary !== undefined
              ? Math.max(4, Math.round((Math.abs(item.secondary) / maxVal) * (height - 32)))
              : null;
          return (
            <div key={idx} className="flex-1 flex flex-col items-center gap-1.5 min-w-0">
              <div className="w-full flex items-end justify-center gap-1" style={{ height: height - 28 }}>
                <div
                  title={`${item.primaryLabel || 'Utama'}: ${item.primary.toLocaleString('id-ID')}`}
                  className="w-full max-w-[24px] rounded-t transition-all"
                  style={{
                    height: h1,
                    backgroundColor: item.primary >= 0 ? 'var(--brand-primary)' : 'var(--fin-loss)',
                  }}
                />
                {h2 !== null && (
                  <div
                    title={`${item.secondaryLabel || 'Pembanding'}: ${(item.secondary ?? 0).toLocaleString('id-ID')}`}
                    className="w-full max-w-[24px] rounded-t transition-all"
                    style={{
                      height: h2,
                      backgroundColor: 'var(--border-strong)',
                    }}
                  />
                )}
              </div>
              <div
                className="text-[11px] truncate w-full text-center font-medium"
                style={{ color: 'var(--text-muted)' }}
              >
                {item.label}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
