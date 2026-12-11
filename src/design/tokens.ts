/**
 * EIOS Institutional Financial & Business Design System — Single Source of Truth (v3.0)
 *
 * Three-tier Modern Web Platform token architecture:
 *   1. Primitive tokens (Carbon Vault Dark / Swiss Alabaster Paper Light neutrals,
 *      Institutional Sapphire, Forest Emerald, Antique Bullion Gold, Fiscal Crimson, Steel Teal)
 *   2. Semantic theme tokens (native CSS `light-dark()` + `color-mix(in oklab, ...)` + forced-colors)
 *   3. Reactive density, fluid typography & chart tokens synchronized with src/styles/tokens.css
 */

export type UiDensity = 'compact' | 'comfortable' | 'spacious';

export const DESIGN_TOKENS = {
  meta: {
    name: 'EIOS Institutional Finance UI',
    version: '3.0.0',
    aesthetic: 'Carbon Vault & Swiss Alabaster Editorial Terminal',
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
      xl: 'clamp(1.25rem, 1.05rem + 0.65vw, 1.5625rem)',
      kpi: 'clamp(1.0625rem, 0.96rem + 0.35vw, 1.3125rem)',
    },
  },
  palette: {
    brand: {
      sapphire: '#1959C7',
      sapphireBright: '#4C8DF6',
      sapphireDeep: '#13459E',
      gold: '#A67214',
      goldBright: '#E2AE46',
    },
    financial: {
      profit: '#047857',     // Net Income, Surplus, Favorable Variance
      profitBright: '#2DD4A0',
      loss: '#BE123C',       // Deficit, Risk Breach, Unfavorable Variance
      lossBright: '#FB7185',
      warning: '#A16207',    // Tax Accrual, Threshold Warning, Pending SoD
      warningBright: '#F6BE42',
      asset: '#1959C7',      // Revenue, Asset Anchor, Capital Allocation
      assetBright: '#60A5FA',
      liability: '#0F766E',  // Debt Facility, Working Capital, Treasury
      liabilityBright: '#2DD4BF',
      neutral: '#5C6475',    // Baseline / Benchmark
    },
    dark: {
      name: 'Carbon Vault',
      canvas: '#090C11',
      sidebar: '#0D1118',
      header: '#0D1118',
      card: '#121821',
      elevated: '#18202C',
      subtle: '#0F141D',
      borderHairline: 'rgba(203, 213, 225, 0.095)',
      borderDefault: 'rgba(203, 213, 225, 0.155)',
      borderStrong: 'rgba(203, 213, 225, 0.28)',
      textPrimary: '#F2F5FA',
      textSecondary: '#C9D3E3',
      textMuted: '#8C99AF',
    },
    light: {
      name: 'Alabaster Paper',
      canvas: '#F4F2EC',
      sidebar: '#FAF9F5',
      header: '#FAF9F5',
      card: '#FFFFFF',
      elevated: '#FDFCF9',
      subtle: '#F6F4EE',
      borderHairline: 'rgba(28, 25, 23, 0.075)',
      borderDefault: 'rgba(28, 25, 23, 0.13)',
      borderStrong: 'rgba(28, 25, 23, 0.24)',
      textPrimary: '#13161F',
      textSecondary: '#353C4C',
      textMuted: '#5C6475',
    },
  },
  density: {
    compact: { label: 'Compact (Terminal)', panelPad: '0.75rem', kpiPad: '0.6875rem', rowPadY: '0.375rem', gap: '0.625rem' },
    comfortable: { label: 'Comfortable (Executive)', panelPad: '1.0625rem', kpiPad: '0.9375rem', rowPadY: '0.5625rem', gap: '0.875rem' },
    spacious: { label: 'Spacious (Boardroom)', panelPad: '1.375rem', kpiPad: '1.1875rem', rowPadY: '0.75rem', gap: '1.25rem' },
  },
  radius: {
    sm: '0.4375rem',
    md: '0.625rem',
    lg: '0.875rem',
    xl: '1.125rem',
  },
  webPlatformCapabilities: [
    'CSS light-dark() & color-scheme',
    'Perceptual oklab color-mix()',
    'Top-Layer @starting-style + allow-discrete',
    'Anchor-Positioned Tab Indicator',
    'CSS Scroll Shadows & Mask Fades',
    'Container Queries (inline-size & style)',
    'Same-Document View Transitions',
    'Forced-Colors & WCAG Reduced-Motion',
  ],
} as const;

/**
 * Institutional financial chart palette (zero neon/purple clichés).
 * Shared across ECharts 6 and Recharts 3 components.
 */
export const FINANCIAL_CHART_PALETTE = {
  primary: '#2563EB',    // Institutional Sapphire — Revenue / Primary Anchor
  secondary: '#0F766E',  // Steel Teal — Benchmark / Comparative Series
  positive: '#10B981',   // Forest Emerald — Profit / Surplus / Favorable
  warning: '#D97706',    // Bullion Amber — Tax / Margin % / Threshold
  negative: '#E11D48',   // Fiscal Crimson — Cost / Deficit / Risk
  accent: '#0284C7',     // Oceanic Blue — Liquidity / Treasury
  gold: '#C9932B',       // Antique Bullion Gold — CAPEX / Sovereign / Benchmark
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
    text: isDark ? '#C9D3E3' : '#353C4C',
    textStrong: isDark ? '#F2F5FA' : '#13161F',
    muted: isDark ? '#8C99AF' : '#5C6475',
    gridLine: isDark ? 'rgba(203, 213, 225, 0.1)' : 'rgba(28, 25, 23, 0.07)',
    axisLine: isDark ? 'rgba(203, 213, 225, 0.22)' : 'rgba(28, 25, 23, 0.16)',
    zeroLine: isDark ? 'rgba(203, 213, 225, 0.34)' : 'rgba(28, 25, 23, 0.25)',
    cursorFill: isDark ? 'rgba(76, 141, 246, 0.09)' : 'rgba(25, 89, 199, 0.05)',
    tooltipBg: isDark ? '#121821' : '#FFFFFF',
    tooltipBorder: isDark ? 'rgba(203, 213, 225, 0.24)' : 'rgba(28, 25, 23, 0.15)',
    tooltipText: isDark ? '#F2F5FA' : '#13161F',
    track: isDark ? 'rgba(203, 213, 225, 0.14)' : 'rgba(28, 25, 23, 0.08)',
    barTrack: isDark ? 'rgba(24, 32, 44, 0.6)' : 'rgba(244, 242, 236, 0.92)',
  };
}
