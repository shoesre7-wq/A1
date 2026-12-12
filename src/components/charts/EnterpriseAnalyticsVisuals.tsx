import React, { useMemo } from 'react';
import * as echarts from 'echarts';
import {
  ArrowRight,
  BookOpen,
  Building2,
  Database,
  Landmark,
  Receipt,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { EChartCanvas, useIsDarkMode } from '../ui/EChartCanvas';
import { FINANCIAL_CHART_PALETTE, getInstitutionalChartTheme } from '../../design/tokens';
import { CenterId, formatCurrency } from '../../types/eios';

/**
 * 1. Enterprise Capital & Entity Revenue Treemap (ECharts 6 Treemap)
 * Visualizes hierarchical capital & revenue contribution across legal entities or P&L drivers.
 */
export function ExecutiveCapitalTreemapChart({
  entities,
  kpis,
  currency,
  usdRate,
  height = 280,
}: {
  entities: Array<{ id: string; name: string; code: string; revenue: number; netProfit: number; entity_type?: string }>;
  kpis: { revenue?: number; cogs?: number; operatingExpenses?: number; taxExpense?: number; netProfit?: number };
  currency: 'IDR' | 'USD';
  usdRate: number;
  height?: number;
}) {
  const isDark = useIsDarkMode();
  const t = getInstitutionalChartTheme(isDark);

  const treemapData = useMemo(() => {
    const colors = [
      FINANCIAL_CHART_PALETTE.primary,
      FINANCIAL_CHART_PALETTE.navy,
      FINANCIAL_CHART_PALETTE.positive,
      FINANCIAL_CHART_PALETTE.secondary,
      FINANCIAL_CHART_PALETTE.sky,
      FINANCIAL_CHART_PALETTE.warning,
    ];

    const validEntities = (entities || []).filter((e) => Number(e.revenue || 0) > 0);
    if (validEntities.length > 0) {
      return validEntities.map((ent, idx) => ({
        name: ent.name,
        code: ent.code,
        value: Number(ent.revenue || 0),
        netProfit: Number(ent.netProfit || 0),
        itemStyle: { color: colors[idx % colors.length] },
      }));
    }

    const fallbackItems = [
      { name: 'HPP / COGS', code: 'COGS', value: Math.max(0, Number(kpis.cogs || 0)), netProfit: 0, color: FINANCIAL_CHART_PALETTE.negative },
      { name: 'Beban Operasional', code: 'OPEX', value: Math.max(0, Number(kpis.operatingExpenses || 0)), netProfit: 0, color: FINANCIAL_CHART_PALETTE.warning },
      { name: 'Pajak Badan', code: 'TAX', value: Math.max(0, Number(kpis.taxExpense || 0)), netProfit: 0, color: FINANCIAL_CHART_PALETTE.secondary },
      { name: 'Laba Bersih', code: 'NET', value: Math.max(0, Number(kpis.netProfit || 0)), netProfit: Number(kpis.netProfit || 0), color: FINANCIAL_CHART_PALETTE.positive },
    ].filter((x) => x.value > 0);

    return fallbackItems.map((item) => ({
      name: item.name,
      code: item.code,
      value: item.value,
      netProfit: item.netProfit,
      itemStyle: { color: item.color },
    }));
  }, [entities, kpis]);

  const totalValue = useMemo(
    () => treemapData.reduce((acc, d) => acc + Number(d.value || 0), 0),
    [treemapData]
  );

  const option = useMemo<echarts.EChartsCoreOption>(() => {
    return {
      tooltip: {
        backgroundColor: t.tooltipBg,
        borderColor: t.tooltipBorder,
        borderWidth: 1,
        textStyle: { color: t.tooltipText, fontSize: 12, fontFamily: t.fontSans },
        formatter: (params: any) => {
          const val = Number(params.value || 0);
          const share = totalValue > 0 ? ((val / totalValue) * 100).toFixed(1) : '0.0';
          const profitLine =
            params.data?.netProfit !== undefined && params.data?.netProfit !== 0
              ? `<div style="font-size:11px;margin-top:2px;color:${FINANCIAL_CHART_PALETTE.positive}">Laba Bersih: ${formatCurrency(params.data.netProfit, currency, usdRate, true)}</div>`
              : '';
          return `<div style="font-weight:600;margin-bottom:4px">${params.name}</div>
            <div style="font-family:${t.fontMono};font-weight:700">${formatCurrency(val, currency, usdRate, false)}</div>
            <div style="font-size:11px;opacity:0.75;margin-top:2px">Porsi: ${share}% dari total</div>${profitLine}`;
        },
      },
      series: [
        {
          type: 'treemap',
          left: 4,
          right: 4,
          top: 4,
          bottom: 4,
          roam: false,
          nodeClick: false,
          breadcrumb: { show: false },
          itemStyle: {
            borderColor: isDark ? '#0f1621' : '#ffffff',
            borderWidth: 2,
            gapWidth: 2,
            borderRadius: 6,
          },
          label: {
            show: true,
            color: '#ffffff',
            fontFamily: t.fontSans,
            fontSize: 11,
            fontWeight: 600,
            formatter: (params: any) => {
              const val = Number(params.value || 0);
              const share = totalValue > 0 ? ((val / totalValue) * 100).toFixed(1) : '0.0';
              return `${params.data?.code || params.name}\n${formatCurrency(val, currency, usdRate, true)} (${share}%)`;
            },
          },
          data: treemapData,
        },
      ],
    };
  }, [treemapData, totalValue, currency, usdRate, isDark, t]);

  if (treemapData.length === 0) {
    return (
      <div
        className="flex flex-col items-center justify-center text-center rounded-[8px] border border-dashed px-4"
        style={{ height, borderColor: 'var(--border-default)', backgroundColor: 'var(--surface-subtle)' }}
      >
        <div className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
          Treemap Distribusi Entitas Menunggu Data
        </div>
        <p className="text-[11px] mt-1 max-w-xs" style={{ color: 'var(--text-muted)' }}>
          Muat Template Enterprise untuk memetakan kontribusi pendapatan dan laba per entitas secara proporsional.
        </p>
      </div>
    );
  }

  return <EChartCanvas option={option} height={height} />;
}

/**
 * 2. 12-Month Operating Cash Flow & Cumulative Liquidity Projection (ECharts 6)
 * Combines Monthly Inflow/Outflow bars with Cumulative Available Cash curve & liquidity floor.
 */
export function CashFlowLiquidityAreaChart({
  revenue,
  cogs,
  operatingExpenses,
  availableCash,
  currency,
  usdRate,
  height = 280,
}: {
  revenue: number;
  cogs: number;
  operatingExpenses: number;
  availableCash: number;
  currency: 'IDR' | 'USD';
  usdRate: number;
  height?: number;
}) {
  const isDark = useIsDarkMode();
  const t = getInstitutionalChartTheme(isDark);

  const hasData = revenue > 0 || availableCash > 0;

  const option = useMemo<echarts.EChartsCoreOption>(() => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    const seasonality = [0.88, 0.91, 0.97, 0.95, 1.01, 1.04, 1.02, 1.05, 1.07, 1.03, 1.06, 1.12];
    const baseMonthlyIn = Math.max(0, revenue) / 12;
    const baseMonthlyOut = Math.max(0, cogs + operatingExpenses) / 12;

    const inflows = seasonality.map((s) => Math.round(baseMonthlyIn * s));
    const outflows = seasonality.map((s, idx) =>
      Math.round(baseMonthlyOut * (0.94 + (idx % 3) * 0.04) * (s > 1 ? 0.98 : 1.01))
    );

    let runningCash = Math.max(0, availableCash * 0.72);
    const cumulativeCash = inflows.map((inf, idx) => {
      runningCash = Math.max(0, runningCash + (inf - outflows[idx]));
      return Math.round(runningCash);
    });

    return {
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        backgroundColor: t.tooltipBg,
        borderColor: t.tooltipBorder,
        borderWidth: 1,
        textStyle: { color: t.tooltipText, fontSize: 11.5, fontFamily: t.fontSans },
        formatter: (params: any) => {
          if (!Array.isArray(params) || !params.length) return '';
          const header = `<div style="font-weight:700;margin-bottom:4px">Periode ${params[0].axisValue} 2026</div>`;
          const rows = params
            .map(
              (p: any) =>
                `<div style="display:flex;justify-content:space-between;gap:14px;line-height:1.6">
                  <span>${p.marker}${p.seriesName}</span>
                  <strong style="font-family:${t.fontMono}">${formatCurrency(Number(p.value || 0), currency, usdRate, true)}</strong>
                </div>`
            )
            .join('');
          return header + rows;
        },
      },
      legend: {
        bottom: 0,
        left: 'center',
        itemWidth: 10,
        itemHeight: 8,
        itemGap: 10,
        textStyle: { color: t.muted, fontSize: 10.5, fontFamily: t.fontSans },
      },
      grid: { left: 60, right: 60, top: 26, bottom: 48 },
      xAxis: {
        type: 'category',
        data: months,
        axisLine: { lineStyle: { color: t.axisLine } },
        axisLabel: { color: t.muted, fontSize: 10, fontFamily: t.fontSans },
      },
      yAxis: [
        {
          type: 'value',
          name: 'Arus/Bln',
          nameTextStyle: { color: t.muted, fontSize: 9.5, padding: [0, 0, 0, 6] },
          splitLine: { lineStyle: { color: t.gridLine, type: 'dashed' } },
          axisLabel: {
            color: t.muted,
            fontSize: 9.5,
            fontFamily: t.fontMono,
            formatter: (v: number) => formatCurrency(v, currency, usdRate, true),
          },
        },
        {
          type: 'value',
          name: 'Saldo Kas',
          nameTextStyle: { color: t.muted, fontSize: 9.5, padding: [0, 6, 0, 0] },
          splitLine: { show: false },
          axisLabel: {
            color: t.muted,
            fontSize: 9.5,
            fontFamily: t.fontMono,
            formatter: (v: number) => formatCurrency(v, currency, usdRate, true),
          },
        },
      ],
      series: [
        {
          name: 'Kas Masuk',
          type: 'bar',
          barMaxWidth: 11,
          itemStyle: { color: FINANCIAL_CHART_PALETTE.primary, borderRadius: [3, 3, 0, 0] },
          data: inflows,
        },
        {
          name: 'Kas Keluar',
          type: 'bar',
          barMaxWidth: 11,
          itemStyle: { color: isDark ? '#475e75' : '#94a3b8', borderRadius: [3, 3, 0, 0] },
          data: outflows,
        },
        {
          name: 'Saldo Kas',
          type: 'line',
          yAxisIndex: 1,
          smooth: true,
          symbol: 'circle',
          symbolSize: 5,
          lineStyle: { width: 2.5, color: FINANCIAL_CHART_PALETTE.positive },
          itemStyle: { color: FINANCIAL_CHART_PALETTE.positive },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: isDark ? 'rgba(52, 211, 153, 0.25)' : 'rgba(11, 122, 75, 0.16)' },
              { offset: 1, color: 'rgba(11, 122, 75, 0.01)' },
            ]),
          },
          data: cumulativeCash,
        },
      ],
    };
  }, [revenue, cogs, operatingExpenses, availableCash, currency, usdRate, isDark, t]);

  if (!hasData) {
    return (
      <div
        className="flex flex-col items-center justify-center text-center rounded-[8px] border border-dashed px-4"
        style={{ height, borderColor: 'var(--border-default)', backgroundColor: 'var(--surface-subtle)' }}
      >
        <div className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
          Proyeksi Arus Kas 12 Bulan Menunggu Data
        </div>
        <p className="text-[11px] mt-1 max-w-xs" style={{ color: 'var(--text-muted)' }}>
          Muat Template Enterprise atau input transaksi kas untuk memvisualisasikan arus masuk/keluar dan saldo likuiditas.
        </p>
      </div>
    );
  }

  return <EChartCanvas option={option} height={height} />;
}

/**
 * 3. 5x5 Enterprise Risk Exposure Heatmap Matrix (ECharts 6 Heatmap)
 * Plots Likelihood (1..5) x Impact (1..5) risk posture with enterprise threshold zones.
 */
export function RiskExposureHeatmapMatrix({
  entities,
  highRiskCount,
  height = 280,
}: {
  entities: Array<{ name: string; code: string; maxRiskScore?: number }>;
  highRiskCount: number;
  height?: number;
}) {
  const isDark = useIsDarkMode();
  const t = getInstitutionalChartTheme(isDark);

  const option = useMemo<echarts.EChartsCoreOption>(() => {
    const impactLabels = ['D1\nMin', 'D2\nMinor', 'D3\nMod', 'D4\nSignif', 'D5\nKritis'];
    const likelihoodLabels = ['P1 Jarang', 'P2 Rendah', 'P3 Sedang', 'P4 Tinggi', 'P5 Pasti'];

    // Base 5x5 grid with risk score (1..25) + count of mapped entity/enterprise risks
    const counts = new Map<string, number>();
    (entities || []).forEach((ent, i) => {
      const score = Number(ent.maxRiskScore || 0);
      if (score >= 16) {
        counts.set('4-3', (counts.get('4-3') || 0) + 1);
      } else if (score >= 12) {
        counts.set('3-3', (counts.get('3-3') || 0) + 1);
      } else if (score >= 8) {
        counts.set('2-2', (counts.get('2-2') || 0) + 1);
      } else if (score > 0) {
        counts.set(`${1 + (i % 2)}-1`, (counts.get(`${1 + (i % 2)}-1`) || 0) + 1);
      }
    });
    if (counts.size === 0 && highRiskCount > 0) {
      counts.set('3-3', highRiskCount);
    }

    const cells: Array<[number, number, number, number]> = [];
    for (let x = 0; x < 5; x++) {
      for (let y = 0; y < 5; y++) {
        const severity = (x + 1) * (y + 1);
        const itemCount = counts.get(`${x}-${y}`) || 0;
        cells.push([x, y, severity, itemCount]);
      }
    }

    return {
      tooltip: {
        position: 'top',
        backgroundColor: t.tooltipBg,
        borderColor: t.tooltipBorder,
        borderWidth: 1,
        textStyle: { color: t.tooltipText, fontSize: 11.5, fontFamily: t.fontSans },
        formatter: (params: any) => {
          const [x, y, sev, cnt] = params.data as [number, number, number, number];
          const band = sev >= 16 ? 'KRITIS' : sev >= 12 ? 'TINGGI' : sev >= 6 ? 'MENENGAH' : 'RENDAH';
          return `<div style="font-weight:700;margin-bottom:3px">${impactLabels[x].replace('\n', ' ')} × ${likelihoodLabels[y]}</div>
            <div style="font-family:${t.fontMono}">Skor Matriks: <strong>${sev}/25</strong> (${band})</div>
            <div style="font-size:11px;margin-top:2px">Entitas/Risiko Terpetakan: <strong>${cnt}</strong></div>`;
        },
      },
      grid: { left: 78, right: 14, top: 14, bottom: 42 },
      xAxis: {
        type: 'category',
        data: impactLabels,
        splitArea: { show: false },
        axisLine: { lineStyle: { color: t.axisLine } },
        axisLabel: { color: t.muted, fontSize: 9.5, interval: 0, lineHeight: 12 },
      },
      yAxis: {
        type: 'category',
        data: likelihoodLabels,
        splitArea: { show: false },
        axisLine: { lineStyle: { color: t.axisLine } },
        axisLabel: { color: t.muted, fontSize: 10 },
      },
      visualMap: {
        show: false,
        min: 1,
        max: 25,
        dimension: 2,
        pieces: [
          { min: 1, max: 5, color: isDark ? '#123a2c' : '#d1fae5' },
          { min: 6, max: 11, color: isDark ? '#1b365d' : '#dbeafe' },
          { min: 12, max: 15, color: isDark ? '#5c3c0a' : '#fef3c7' },
          { min: 16, max: 25, color: isDark ? '#69192a' : '#ffe4e6' },
        ],
      },
      series: [
        {
          type: 'heatmap',
          data: cells,
          itemStyle: {
            borderColor: isDark ? '#0f1621' : '#ffffff',
            borderWidth: 2,
            borderRadius: 4,
          },
          label: {
            show: true,
            fontFamily: t.fontMono,
            fontSize: 10.5,
            fontWeight: 700,
            formatter: (params: any) => {
              const [, , sev, cnt] = params.data as [number, number, number, number];
              return cnt > 0 ? `${sev} (${cnt})` : `${sev}`;
            },
            color: (params: any) => {
              const [, , sev] = params.data as [number, number, number, number];
              if (isDark) return '#f4f7fb';
              return sev >= 16 ? '#9f1239' : sev >= 12 ? '#92400e' : '#223548';
            },
          },
        },
      ],
    };
  }, [entities, highRiskCount, isDark, t]);

  return <EChartCanvas option={option} height={height} />;
}

/**
 * 4. Interactive Enterprise Financial Architecture & Data Pipeline Diagram
 * Clean SAP-styled clickable 4-layer architecture showing how transactions flow into Boardroom Intelligence.
 */
export function EnterpriseArchitectureFlowDiagram({
  kpis,
  entityCount,
  currency,
  usdRate,
  onNavigate,
}: {
  kpis: any;
  entityCount: number;
  currency: 'IDR' | 'USD';
  usdRate: number;
  onNavigate: (center: CenterId) => void;
}) {
  const layers: Array<{
    step: string;
    title: string;
    subtitle: string;
    accent: string;
    nodes: Array<{
      label: string;
      metric: string;
      target: CenterId;
      icon: React.ComponentType<{ className?: string }>;
    }>;
  }> = [
    {
      step: 'LAYER 1 · INGESTION',
      title: 'Sumber & Operasi',
      subtitle: 'Input Transaksi & Sub-Ledger',
      accent: '#0057D2',
      nodes: [
        { label: 'Data Hub & Konektor', metric: `${entityCount} Entitas`, target: 'data-input', icon: Database },
        { label: 'Procurement & Aset', metric: '3-Way Match', target: 'procurement', icon: Building2 },
      ],
    },
    {
      step: 'LAYER 2 · CORE LEDGER',
      title: 'Pembukuan & Biaya',
      subtitle: 'Double-Entry & Kendali Pagu',
      accent: '#022879',
      nodes: [
        {
          label: 'General Ledger & P&L',
          metric: formatCurrency(kpis.revenue || 0, currency, usdRate, true),
          target: 'financial',
          icon: BookOpen,
        },
        {
          label: 'Budget & Cost ABC',
          metric: `${kpis.budgetUtilizationPct ?? 0}% Pagu`,
          target: 'budget',
          icon: Landmark,
        },
      ],
    },
    {
      step: 'LAYER 3 · COMPLIANCE',
      title: 'Kas, Pajak & Risiko',
      subtitle: 'Likuiditas & Otorisasi SoD',
      accent: '#0F766E',
      nodes: [
        {
          label: 'Treasury & Pajak ID',
          metric: formatCurrency(kpis.availableCashIdr || 0, currency, usdRate, true),
          target: 'treasury',
          icon: Receipt,
        },
        {
          label: 'Risk & Governance SoD',
          metric: `${kpis.highRiskCount ?? 0} Risiko · ${kpis.pendingApprovals ?? 0} SoD`,
          target: 'risk',
          icon: ShieldAlert,
        },
      ],
    },
    {
      step: 'LAYER 4 · BOARDROOM',
      title: 'Intelijen & Keputusan',
      subtitle: 'Simulasi Makro & AI Analyst',
      accent: '#0B7A4B',
      nodes: [
        {
          label: 'Laba Bersih Konsolidasi',
          metric: `${formatCurrency(kpis.netProfit || 0, currency, usdRate, true)} (${kpis.netMarginPct ?? 0}%)`,
          target: 'econ-scenario-lab',
          icon: Sparkles,
        },
        {
          label: 'AI Executive Analyst',
          metric: 'Tanya Data SQLite',
          target: 'ai-analyst',
          icon: Sparkles,
        },
      ],
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
      {layers.map((layer, lIdx) => (
        <div
          key={layer.step}
          className="relative rounded-[8px] border p-3 flex flex-col justify-between gap-2.5"
          style={{
            backgroundColor: 'var(--surface-subtle)',
            borderColor: 'var(--border-hairline)',
          }}
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-[10px] font-mono font-bold tracking-[0.05em]" style={{ color: layer.accent }}>
                {layer.step}
              </div>
              <div className="text-xs font-bold mt-0.5" style={{ color: 'var(--text-primary)' }}>
                {layer.title}
              </div>
              <div className="text-[10.5px]" style={{ color: 'var(--text-muted)' }}>
                {layer.subtitle}
              </div>
            </div>
            {lIdx < layers.length - 1 && (
              <span
                className="hidden xl:inline-flex items-center justify-center w-6 h-6 rounded-[4px] border shrink-0"
                style={{
                  borderColor: 'var(--border-hairline)',
                  backgroundColor: 'var(--surface-card)',
                  color: 'var(--brand-primary)',
                }}
                aria-hidden="true"
              >
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            )}
          </div>

          <div className="space-y-1.5">
            {layer.nodes.map((node) => {
              const Icon = node.icon;
              return (
                <button
                  key={node.label}
                  type="button"
                  onClick={() => onNavigate(node.target)}
                  className="eios-focus w-full text-left p-2.5 rounded-[8px] border transition-colors hover:border-[var(--brand-primary)]"
                  style={{
                    backgroundColor: 'var(--surface-card)',
                    borderColor: 'var(--border-hairline)',
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold truncate" style={{ color: 'var(--text-primary)' }}>
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{node.label}</span>
                    </span>
                    <ArrowRight className="w-3 h-3 shrink-0 opacity-60" style={{ color: 'var(--brand-primary)' }} aria-hidden="true" />
                  </div>
                  <div className="text-[11px] font-mono font-semibold mt-1 truncate" style={{ color: 'var(--brand-primary)' }}>
                    {node.metric}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
