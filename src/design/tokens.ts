/**
 * EIOS Enterprise Financial & Business Design System — Single Source of Truth (v4.0)
 * Anchored on VoltAgent/awesome-design-md · SAP Enterprise Specification (DESIGN.md)
 *
 * Three-tier Enterprise Financial Token Architecture:
 *   1. Primitive SAP Tokens: SAP Blue (#0057d2), Deep Blue (#0040b0), Institutional Navy (#022879),
 *      Horizon Sky (#6bc0ff), White Canvas (#ffffff), Quiet Chrome (#f5f6f7), Band (#eaecee),
 *      Band Blue (#ebf8ff), and the 5-Tier Ink Ladder (#000000 -> #223548 -> #354a5f -> #475e75).
 *   2. Semantic Financial & Dual-Theme Tokens (SAP Daylight default + SAP Evening Dark).
 *   3. Strict SAP Geometry (4px sm / 8px md controls / 12px lg dialogs — no pills),
 *      Reactive Density, and Institutional Chart Palette shared across ECharts 6 & Recharts 3.
 */

export type UiDensity = 'compact' | 'comfortable' | 'spacious';

export const DESIGN_TOKENS = {
  meta: {
    name: 'EIOS Enterprise Finance UI (SAP Horizon)',
    version: '4.0.0',
    sourceSpec: 'VoltAgent/awesome-design-md · SAP',
    aesthetic: 'Two-Storey Application Frame, White Canvas, Quiet Chrome & Institutional Navy',
  },
  typography: {
    display: '"Inter", "Source Sans 3", system-ui, -apple-system, sans-serif',
    sans: '"Inter", "Source Sans 3", system-ui, -apple-system, sans-serif',
    mono: '"JetBrains Mono", ui-monospace, SFMono-Regular, monospace',
    weights: {
      listItem: 350,
      regular: 400,
      medium: 500,
      semibold: 600,
      bold: 700,
    },
    scale: {
      eyebrow: '0.6875rem', // 11px
      xs: '0.75rem',        // 12px
      sm: '0.8125rem',      // 13px
      base: '0.875rem',     // 14px
      lg: '1.125rem',       // 18px
      xl: 'clamp(1.3125rem, 1.12rem + 0.6vw, 1.625rem)',
      kpi: 'clamp(1.125rem, 1rem + 0.35vw, 1.375rem)',
    },
  },
  palette: {
    brand: {
      sapBlue: '#0057D2',
      sapBlueDeep: '#0040B0',
      sapNavy: '#022879',
      sapSky: '#6BC0FF',
      bandBlue: '#EBF8FF',
      bandLavender: '#F7F4FF',
    },
    financial: {
      profit: '#0B7A4B',     // Net Income, Surplus, Favorable Variance
      profitBright: '#34D399',
      loss: '#C41E3A',       // Deficit, Risk Breach, Unfavorable Variance
      lossBright: '#FB7185',
      warning: '#B76E00',    // Tax Accrual, Threshold Warning, Pending SoD
      warningBright: '#FBBF24',
      asset: '#0057D2',      // Revenue, Asset Anchor, Capital Allocation
      assetBright: '#6BC0FF',
      liability: '#0F766E',  // Debt Facility, Working Capital, Treasury
      liabilityBright: '#2DD4BF',
      neutral: '#475E75',    // SAP Ink Meta / Hairline Baseline
    },
    light: {
      name: 'SAP Horizon Daylight',
      canvas: '#FFFFFF',
      chrome: '#F5F6F7',
      band: '#EAECEE',
      bandBlue: '#EBF8FF',
      card: '#FFFFFF',
      ink: '#000000',
      inkLead: '#3C3C3C',
      inkBody: '#223548',
      inkList: '#354A5F',
      inkMeta: '#475E75',
      inkNav: '#545454',
      hairline: '#475E75',
    },
    dark: {
      name: 'SAP Horizon Evening',
      canvas: '#0F1621',
      chrome: '#151E2C',
      band: '#192436',
      card: '#172233',
      elevated: '#1D2A3F',
      ink: '#F4F7FB',
      inkBody: '#C5D2E4',
      inkMeta: '#8BA0BA',
    },
  },
  density: {
    compact: { label: 'Compact (Ledger)', panelPad: '0.75rem', kpiPad: '0.625rem', rowPadY: '0.375rem', gap: '0.625rem' },
    comfortable: { label: 'Comfortable (SAP 8px)', panelPad: '1rem', kpiPad: '0.875rem', rowPadY: '0.5625rem', gap: '1rem' },
    spacious: { label: 'Spacious (Boardroom)', panelPad: '1.375rem', kpiPad: '1.125rem', rowPadY: '0.75rem', gap: '1.25rem' },
  },
  radius: {
    none: '0px',
    sm: '4px',
    md: '8px',   // All controls, buttons, inputs, cards
    lg: '12px',  // Dialogs & media frames (no pills)
  },
  webPlatformCapabilities: [
    'SAP DESIGN.md Canonical Tokens',
    'Two-Storey Application Chrome',
    '5-Tier Ink Ladder (#000 -> #475e75)',
    'Strict 8px Control / 12px Modal Geometry',
    'CSS light-dark() & oklab Color Mixing',
    'Top-Layer @starting-style Dialogs',
    'Anchor-Positioned Tab Indicator',
    'Same-Document View Transitions',
  ],
} as const;

/**
 * Institutional SAP Horizon financial chart palette.
 * Shared across ECharts 6 (Sankey, Radar, Treemap, Heatmap, Cashflow Area) & Recharts 3.
 */
export const FINANCIAL_CHART_PALETTE = {
  primary: '#0057D2',    // SAP Blue — Revenue / Primary Anchor
  navy: '#022879',       // Institutional Navy — Consolidation / Holding
  sky: '#0284C7',        // Horizon Sky Deep — Cash / Liquidity
  secondary: '#0F766E',  // Enterprise Teal — Treasury / Liabilities
  positive: '#0B7A4B',   // Institutional Emerald — Net Profit / Surplus
  warning: '#B76E00',    // Fiscal Amber — Tax / Margin % / Budget Warning
  negative: '#C41E3A',   // Risk Crimson — Cost / Deficit / Critical Risk
  accent: '#0040B0',     // SAP Deep Blue — CAPEX / Benchmark
  gold: '#B76E00',       // Benchmark / Sovereign
  neutral: '#475E75',    // SAP Ink Meta — Baseline
} as const;

export const FINANCIAL_SERIES_COLORS = [
  FINANCIAL_CHART_PALETTE.primary,
  FINANCIAL_CHART_PALETTE.positive,
  FINANCIAL_CHART_PALETTE.navy,
  FINANCIAL_CHART_PALETTE.secondary,
  FINANCIAL_CHART_PALETTE.warning,
  FINANCIAL_CHART_PALETTE.negative,
  FINANCIAL_CHART_PALETTE.sky,
  FINANCIAL_CHART_PALETTE.neutral,
];

export function getInstitutionalChartTheme(isDark: boolean) {
  return {
    isDark,
    fontSans: DESIGN_TOKENS.typography.sans,
    fontMono: DESIGN_TOKENS.typography.mono,
    text: isDark ? '#C5D2E4' : '#223548',
    textStrong: isDark ? '#F4F7FB' : '#000000',
    muted: isDark ? '#8BA0BA' : '#475E75',
    gridLine: isDark ? 'rgba(148, 163, 184, 0.14)' : 'rgba(71, 94, 117, 0.12)',
    axisLine: isDark ? 'rgba(148, 163, 184, 0.28)' : 'rgba(71, 94, 117, 0.28)',
    zeroLine: isDark ? 'rgba(148, 163, 184, 0.4)' : 'rgba(71, 94, 117, 0.42)',
    cursorFill: isDark ? 'rgba(77, 155, 255, 0.1)' : 'rgba(0, 87, 210, 0.06)',
    tooltipBg: isDark ? '#172233' : '#FFFFFF',
    tooltipBorder: isDark ? 'rgba(148, 163, 184, 0.28)' : 'rgba(71, 94, 117, 0.32)',
    tooltipText: isDark ? '#F4F7FB' : '#000000',
    track: isDark ? 'rgba(148, 163, 184, 0.16)' : '#EAECEE',
    barTrack: isDark ? 'rgba(29, 42, 63, 0.6)' : '#F5F6F7',
  };
}
