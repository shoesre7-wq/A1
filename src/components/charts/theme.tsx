import React from 'react';
import { useIsDarkMode } from '../ui/EChartCanvas';
import {
  FINANCIAL_CHART_PALETTE,
  FINANCIAL_SERIES_COLORS,
  getInstitutionalChartTheme,
} from '../../design/tokens';

/**
 * Consistent, high-contrast institutional financial color system shared across all EIOS Recharts components.
 */
export const ENTERPRISE_PALETTE = {
  primary: FINANCIAL_CHART_PALETTE.primary,     // Executive Cobalt — Revenue / Asset anchor
  secondary: FINANCIAL_CHART_PALETTE.secondary, // Steel Teal — Comparative series / subtotal
  positive: FINANCIAL_CHART_PALETTE.positive,   // Institutional Emerald — Profit / Favorable
  warning: FINANCIAL_CHART_PALETTE.warning,     // Bullion Gold — Tax / Margin / Threshold
  negative: FINANCIAL_CHART_PALETTE.negative,   // Fiscal Crimson — Cost / Risk / Deficit
  accent: FINANCIAL_CHART_PALETTE.accent,       // Oceanic Blue — Liquidity / Treasury
  violet: FINANCIAL_CHART_PALETTE.gold,         // Reserve Gold (replaces purple-on-dark)
  neutral: FINANCIAL_CHART_PALETTE.neutral,     // Graphite Slate — Baseline
} as const;

export const ENTERPRISE_SERIES_COLORS = FINANCIAL_SERIES_COLORS;

export interface StandardChartDatum {
  label: string;
  [key: string]: string | number | boolean | null | undefined;
}

export interface ChartSeriesConfig {
  key: string;
  label: string;
  color?: string;
  dashed?: boolean;
  stackId?: string;
}

export interface WaterfallStepDatum {
  label: string;
  value: number;
  stepType?: 'start' | 'delta' | 'total';
  description?: string;
}

export interface StandardChartProps {
  height?: number;
  className?: string;
  valueFormatter?: (value: number) => string;
  secondaryValueFormatter?: (value: number) => string;
  showLegend?: boolean;
  showGrid?: boolean;
  emptyMessage?: string;
}

export function useChartPaletteTheme() {
  const isDark = useIsDarkMode();
  const theme = getInstitutionalChartTheme(isDark);
  return {
    isDark,
    axisText: theme.muted,
    labelText: theme.text,
    gridLine: theme.gridLine,
    cursorFill: theme.cursorFill,
    zeroLine: theme.zeroLine,
    barTrack: theme.barTrack,
  };
}

export interface TooltipEntry {
  name?: string;
  dataKey?: string | number;
  value?: number | string | Array<number | string>;
  color?: string;
  payload?: Record<string, any>;
}

export function EnterpriseChartTooltip({
  active,
  payload,
  label,
  valueFormatter,
  secondaryValueFormatter,
  secondaryKeys,
}: {
  active?: boolean;
  payload?: TooltipEntry[];
  label?: string | number;
  valueFormatter?: (value: number) => string;
  secondaryValueFormatter?: (value: number) => string;
  secondaryKeys?: string[];
}) {
  if (!active || !payload || payload.length === 0) return null;

  const visibleItems = payload.filter((item) => item.dataKey !== '__spacer');
  if (visibleItems.length === 0) return null;

  return (
    <div
      className="rounded-lg border px-3 py-2.5 text-xs max-w-[270px]"
      style={{
        backgroundColor: 'var(--surface-elevated)',
        borderColor: 'var(--border-strong)',
        boxShadow: 'var(--shadow-elevated)',
      }}
    >
      {label !== undefined && label !== '' && (
        <div
          className="font-semibold mb-1.5 pb-1 border-b"
          style={{ color: 'var(--text-primary)', borderColor: 'var(--border-hairline)' }}
        >
          {String(label)}
        </div>
      )}
      <div className="space-y-1">
        {visibleItems.map((entry, idx) => {
          const numericVal = Array.isArray(entry.value)
            ? Number(entry.value[1] ?? 0) - Number(entry.value[0] ?? 0)
            : Number(entry.value ?? 0);
          const isSecondary =
            secondaryKeys && entry.dataKey !== undefined && secondaryKeys.includes(String(entry.dataKey));
          const formatted =
            isSecondary && secondaryValueFormatter
              ? secondaryValueFormatter(numericVal)
              : valueFormatter
              ? valueFormatter(numericVal)
              : numericVal.toLocaleString('id-ID');

          return (
            <div key={`${String(entry.dataKey)}-${idx}`} className="flex items-center justify-between gap-4">
              <span className="inline-flex items-center gap-1.5 truncate" style={{ color: 'var(--text-secondary)' }}>
                <span
                  className="w-2 h-2 rounded-xs shrink-0"
                  style={{ backgroundColor: entry.color || ENTERPRISE_PALETTE.primary }}
                />
                <span className="truncate">{entry.name}</span>
              </span>
              <span
                className="font-mono tabular-nums font-semibold shrink-0"
                style={{ color: 'var(--text-primary)' }}
              >
                {formatted}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
