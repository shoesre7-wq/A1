/**
 * EIOS Institutional Financial & Business Design System — Single Source of Truth
 *
 * Three-tier token architecture:
 *   1. Primitive tokens (Obsidian Graphite / Ivory Paper neutrals, Executive Cobalt,
 *      Institutional Emerald, Bullion Gold, Fiscal Crimson, Steel Teal)
 *   2. Semantic theme tokens (Dark Obsidian Ledger & Light Private Banking Ivory)
 *   3. Density & Chart tokens (synchronized with CSS custom properties in src/styles/tokens.css)
 */

export type UiDensity = 'compact' | 'comfortable' | 'spacious';

export const DESIGN_TOKENS = {
  meta: {
    name: 'EIOS Institutional Finance UI',
    version: '2.0.0',
    aesthetic: 'Executive Financial Terminal & Boardroom Ledger',
  },
  typography: {
    display: '"Plus Jakarta Sans", system-ui, -apple-system, sans-serif',
    sans: '"DM Sans", system-ui, -apple-system, sans-serif',
    mono: '"JetBrains Mono", ui-monospace, SFMono-Regular, monospace',
    scale: {
      eyebrow: '0.6875rem', // 11px
      xs: '0.75rem',        // 12px
      sm: '0.8125rem',      // 13px
      base: '0.875rem',     // 14px
      lg: '1.125rem',       // 18px
      xl: '1.375rem',       // 22px
      kpi: '1.375rem',      // 22px tabular
    },
  },
  palette: {
    brand: {
      cobalt: '#1D6FE2',
      cobaltBright: '#3B82F6',
      cobaltDeep: '#1554B0',
      gold: '#C8922A',
      goldBright: '#E5B24C',
    },
    financial: {
      profit: '#10B981',     // Net Income, Surplus, Favorable Variance
      profitDeep: '#059669',
      loss: '#E11D48',       // Deficit, Risk Breach, Unfavorable Variance
      lossBright: '#F43F5E',
      warning: '#D97706',    // Tax Accrual, Threshold Warning, Pending SoD
      warningBright: '#F59E0B',
      asset: '#2563EB',      // Revenue, Asset Anchor, Capital Allocation
      assetBright: '#38BDF8',
      liability: '#0D9488',  // Debt Facility, Working Capital, Treasury
      liabilityBright: '#14B8A6',
      neutral: '#64748B',    // Baseline / Benchmark
    },
    dark: {
      canvas: '#080C14',
      sidebar: '#0C121D',
      header: '#0D1420',
      card: '#111826',
      elevated: '#161F30',
      subtle: '#0F1623',
      borderHairline: 'rgba(148, 163, 184, 0.12)',
      borderDefault: 'rgba(148, 163, 184, 0.18)',
      borderStrong: 'rgba(148, 163, 184, 0.28)',
      textPrimary: '#F1F5F9',
      textSecondary: '#CBD5E1',
      textMuted: '#8B9BB4',
    },
    light: {
      canvas: '#F4F5F7',
      sidebar: '#FFFFFF',
      header: '#FFFFFF',
      card: '#FFFFFF',
      elevated: '#FAFBFD',
      subtle: '#F8FAFC',
      borderHairline: 'rgba(15, 23, 42, 0.08)',
      borderDefault: 'rgba(15, 23, 42, 0.12)',
      borderStrong: 'rgba(15, 23, 42, 0.22)',
      textPrimary: '#0F172A',
      textSecondary: '#334155',
      textMuted: '#64748B',
    },
  },
  density: {
    compact: { label: 'Compact (Terminal)', panelPad: '0.75rem', kpiPad: '0.625rem', rowPadY: '0.375rem', gap: '0.625rem' },
    comfortable: { label: 'Comfortable (Executive)', panelPad: '1rem', kpiPad: '0.875rem', rowPadY: '0.5rem', gap: '0.875rem' },
    spacious: { label: 'Spacious (Boardroom)', panelPad: '1.375rem', kpiPad: '1.125rem', rowPadY: '0.75rem', gap: '1.25rem' },
  },
  radius: {
    sm: '0.375rem',
    md: '0.5rem',
    lg: '0.75rem',
    xl: '1rem',
  },
} as const;

/**
 * Institutional financial chart palette (zero neon/purple clichés).
 * Shared across ECharts 6 and Recharts 3 components.
 */
export const FINANCIAL_CHART_PALETTE = {
  primary: '#2563EB',    // Executive Cobalt — Revenue / Primary Anchor
  secondary: '#0D9488',  // Steel Teal — Benchmark / Comparative Series
  positive: '#10B981',   // Institutional Emerald — Profit / Surplus / Favorable
  warning: '#D97706',    // Bullion Gold — Tax / Margin % / Threshold
  negative: '#E11D48',   // Fiscal Crimson — Cost / Deficit / Risk
  accent: '#0284C7',     // Oceanic Blue — Liquidity / Treasury
  gold: '#C8922A',       // Reserve Gold — CAPEX / Sovereign / Benchmark
  neutral: '#64748B',    // Graphite Slate — Baseline
} as const;

export const FINANCIAL_SERIES_COLORS = [
  FINANCIAL_CHART_PALETTE.primary,
  FINANCIAL_CHART_PALETTE.positive,
  FINANCIAL_CHART_PALETTE.gold,
  FINANCIAL_CHART_PALETTE.secondary,
  FINANCIAL_CHART_PALETTE.negative,
  FINANCIAL_CHART_PALETTE.accent,
  FINANCIAL_CHART_PALETTE.neutral,
];

export function getInstitutionalChartTheme(isDark: boolean) {
  return {
    isDark,
    fontSans: DESIGN_TOKENS.typography.sans,
    fontMono: DESIGN_TOKENS.typography.mono,
    text: isDark ? '#CBD5E1' : '#334155',
    textStrong: isDark ? '#F1F5F9' : '#0F172A',
    muted: isDark ? '#8B9BB4' : '#64748B',
    gridLine: isDark ? 'rgba(148, 163, 184, 0.11)' : 'rgba(15, 23, 42, 0.07)',
    axisLine: isDark ? 'rgba(148, 163, 184, 0.22)' : 'rgba(15, 23, 42, 0.16)',
    zeroLine: isDark ? 'rgba(148, 163, 184, 0.34)' : 'rgba(15, 23, 42, 0.24)',
    cursorFill: isDark ? 'rgba(59, 130, 246, 0.08)' : 'rgba(37, 99, 235, 0.05)',
    tooltipBg: isDark ? '#0F1623' : '#FFFFFF',
    tooltipBorder: isDark ? 'rgba(148, 163, 184, 0.26)' : 'rgba(15, 23, 42, 0.14)',
    tooltipText: isDark ? '#F1F5F9' : '#0F172A',
    track: isDark ? 'rgba(148, 163, 184, 0.14)' : 'rgba(15, 23, 42, 0.08)',
    barTrack: isDark ? 'rgba(22, 31, 48, 0.55)' : 'rgba(241, 245, 249, 0.9)',
  };
}
