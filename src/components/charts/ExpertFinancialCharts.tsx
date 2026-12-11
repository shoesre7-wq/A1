import React, { useMemo } from 'react';
import * as echarts from 'echarts';
import {
  ArrowRight,
  BookOpen,
  Landmark,
  Receipt,
  ShieldAlert,
  ShoppingCart,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { EChartCanvas, useIsDarkMode } from '../ui/EChartCanvas';
import { FINANCIAL_CHART_PALETTE, getInstitutionalChartTheme } from '../../design/tokens';
import { CenterId, formatCurrency } from '../../types/eios';

/**
 * 1. Executive P&L & Cash Allocation Sankey Flow (ECharts 6 Sankey)
 * Traces Revenue -> COGS & Gross Profit -> OpEx, Tax & Net Profit.
 */
export function FinancialSankeyFlowChart({
  revenue,
  cogs,
  grossProfit,
  operatingExpenses,
  taxExpense,
  netProfit,
  currency,
  usdRate,
  height = 290,
}: {
  revenue: number;
  cogs: number;
  grossProfit: number;
  operatingExpenses: number;
  taxExpense: number;
  netProfit: number;
  currency: 'IDR' | 'USD';
  usdRate: number;
  height?: number;
}) {
  const isDark = useIsDarkMode();
  const t = getInstitutionalChartTheme(isDark);

  const hasData = revenue > 0 || cogs > 0 || operatingExpenses > 0;

  const option = useMemo<echarts.EChartsCoreOption>(() => {
    const safeRev = Math.max(0, revenue);
    const safeCogs = Math.max(0, cogs);
    const safeGp = Math.max(0, grossProfit > 0 ? grossProfit : Math.max(0, safeRev - safeCogs));
    const safeOpex = Math.max(0, operatingExpenses);
    const safeTax = Math.max(0, taxExpense);
    const safeNet = Math.max(0, netProfit);

    const nodes: Array<{ name: string; itemStyle: { color: string } }> = [
      { name: 'Pendapatan Usaha', itemStyle: { color: FINANCIAL_CHART_PALETTE.primary } },
    ];
    const links: Array<{ source: string; target: string; value: number }> = [];

    if (safeCogs > 0) {
      nodes.push({ name: 'HPP / COGS', itemStyle: { color: FINANCIAL_CHART_PALETTE.negative } });
      links.push({ source: 'Pendapatan Usaha', target: 'HPP / COGS', value: safeCogs });
    }

    if (safeGp > 0) {
      nodes.push({ name: 'Laba Kotor', itemStyle: { color: FINANCIAL_CHART_PALETTE.accent } });
      links.push({ source: 'Pendapatan Usaha', target: 'Laba Kotor', value: safeGp });

      if (safeOpex > 0) {
        nodes.push({ name: 'Beban Operasional', itemStyle: { color: '#EA580C' } });
        links.push({ source: 'Laba Kotor', target: 'Beban Operasional', value: safeOpex });
      }
      if (safeTax > 0) {
        nodes.push({ name: 'Pajak Badan', itemStyle: { color: FINANCIAL_CHART_PALETTE.warning } });
        links.push({ source: 'Laba Kotor', target: 'Pajak Badan', value: safeTax });
      }
      if (safeNet > 0) {
        nodes.push({ name: 'Laba Bersih (Net)', itemStyle: { color: FINANCIAL_CHART_PALETTE.positive } });
        links.push({ source: 'Laba Kotor', target: 'Laba Bersih (Net)', value: safeNet });
      }
    }

    return {
      tooltip: {
        trigger: 'item',
        triggerOn: 'mousemove',
        backgroundColor: t.tooltipBg,
        borderColor: t.tooltipBorder,
        borderWidth: 1,
        textStyle: { color: t.tooltipText, fontSize: 12, fontFamily: t.fontSans },
        formatter: (params: any) => {
          if (params.dataType === 'edge') {
            const val = Number(params.data.value || 0);
            const pct = safeRev > 0 ? ((val / safeRev) * 100).toFixed(1) : '0.0';
            return `<div style="font-weight:600;margin-bottom:4px">${params.data.source} → ${params.data.target}</div>
              <div style="font-family:${t.fontMono};font-weight:700">${formatCurrency(val, currency, usdRate, false)}</div>
              <div style="font-size:11px;opacity:0.75;margin-top:2px">${pct}% dari Pendapatan Usaha</div>`;
          }
          const nodeVal = Number(params.value || 0);
          const pct = safeRev > 0 ? ((nodeVal / safeRev) * 100).toFixed(1) : '0.0';
          return `<div style="font-weight:600;margin-bottom:4px">${params.name}</div>
            <div style="font-family:${t.fontMono};font-weight:700">${formatCurrency(nodeVal, currency, usdRate, false)}</div>
            <div style="font-size:11px;opacity:0.75;margin-top:2px">${pct}% dari Pendapatan</div>`;
        },
      },
      series: [
        {
          type: 'sankey',
          left: 10,
          right: 156,
          top: 14,
          bottom: 14,
          nodeWidth: 14,
          nodeGap: 14,
          draggable: false,
          emphasis: { focus: 'adjacency' },
          lineStyle: {
            color: 'gradient',
            curveness: 0.48,
            opacity: isDark ? 0.42 : 0.36,
          },
          label: {
            color: t.text,
            fontSize: 11,
            fontWeight: 600,
            fontFamily: t.fontSans,
            formatter: (params: any) => {
              const v = Number(params.value || 0);
              return `${params.name}\n${formatCurrency(v, currency, usdRate, true)}`;
            },
          },
          data: nodes,
          links,
        },
      ],
    };
  }, [revenue, cogs, grossProfit, operatingExpenses, taxExpense, netProfit, currency, usdRate, isDark, t]);

  if (!hasData) {
    return (
      <div
        className="flex flex-col items-center justify-center text-center rounded-lg border border-dashed px-4"
        style={{ height, borderColor: 'var(--border-default)', backgroundColor: 'var(--surface-subtle)' }}
      >
        <div className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
          Aliran Sankey P&L Menunggu Data Transaksi
        </div>
        <p className="text-[11px] mt-1 max-w-sm" style={{ color: 'var(--text-muted)' }}>
          Muat Template Enterprise atau posting jurnal pendapatan & biaya untuk melihat aliran proporsional Pendapatan → Laba Bersih.
        </p>
      </div>
    );
  }

  return <EChartCanvas option={option} height={height} />;
}

/**
 * 2. Executive Financial Health Radar (Actual Enterprise vs Institutional Benchmark)
 */
export function FinancialHealthRadarChart({
  grossMarginPct,
  netMarginPct,
  currentRatio,
  budgetUtilizationPct,
  highRiskCount,
  workingCapitalPositive,
  height = 290,
}: {
  grossMarginPct: number;
  netMarginPct: number;
  currentRatio: number;
  budgetUtilizationPct: number;
  highRiskCount: number;
  workingCapitalPositive: boolean;
  height?: number;
}) {
  const isDark = useIsDarkMode();
  const t = getInstitutionalChartTheme(isDark);

  const option = useMemo<echarts.EChartsCoreOption>(() => {
    const clamp100 = (n: number) => Math.max(0, Math.min(100, Math.round(n)));
    const grossScore = clamp100((grossMarginPct / 50) * 100);
    const netScore = clamp100((netMarginPct / 25) * 100);
    const liqScore = clamp100((currentRatio / 2.5) * 100);
    const budgetScore =
      budgetUtilizationPct <= 0
        ? 0
        : budgetUtilizationPct <= 90
        ? clamp100(95 - Math.abs(78 - budgetUtilizationPct))
        : clamp100(100 - (budgetUtilizationPct - 90) * 4);
    const riskScore = clamp100(100 - highRiskCount * 20);
    const wcScore = workingCapitalPositive ? Math.min(100, Math.max(65, liqScore)) : 25;

    return {
      tooltip: {
        trigger: 'item',
        backgroundColor: t.tooltipBg,
        borderColor: t.tooltipBorder,
        borderWidth: 1,
        textStyle: { color: t.tooltipText, fontSize: 12, fontFamily: t.fontSans },
      },
      legend: {
        bottom: 2,
        itemWidth: 10,
        itemHeight: 10,
        textStyle: { color: t.muted, fontSize: 11, fontFamily: t.fontSans },
        data: ['Aktual Enterprise', 'Target Institusi'],
      },
      radar: {
        center: ['50%', '46%'],
        radius: '64%',
        splitNumber: 4,
        axisName: {
          color: t.text,
          fontSize: 10.5,
          fontWeight: 600,
          fontFamily: t.fontSans,
        },
        splitArea: {
          areaStyle: {
            color: isDark
              ? ['rgba(255,255,255,0.015)', 'rgba(255,255,255,0.03)']
              : ['rgba(15,23,42,0.015)', 'rgba(15,23,42,0.03)'],
          },
        },
        splitLine: { lineStyle: { color: t.gridLine } },
        axisLine: { lineStyle: { color: t.gridLine } },
        indicator: [
          { name: 'Gross Margin', max: 100 },
          { name: 'Net Margin', max: 100 },
          { name: 'Likuiditas', max: 100 },
          { name: 'Disiplin Budget', max: 100 },
          { name: 'Resiliensi Risiko', max: 100 },
          { name: 'Modal Kerja', max: 100 },
        ],
      },
      series: [
        {
          type: 'radar',
          data: [
            {
              value: [grossScore, netScore, liqScore, budgetScore, riskScore, wcScore],
              name: 'Aktual Enterprise',
              symbol: 'circle',
              symbolSize: 5,
              lineStyle: { color: FINANCIAL_CHART_PALETTE.primary, width: 2 },
              itemStyle: { color: FINANCIAL_CHART_PALETTE.primary },
              areaStyle: { color: 'rgba(37, 99, 235, 0.22)' },
            },
            {
              value: [76, 72, 80, 85, 85, 80],
              name: 'Target Institusi',
              symbol: 'none',
              lineStyle: { color: FINANCIAL_CHART_PALETTE.gold, width: 1.5, type: 'dashed' },
              itemStyle: { color: FINANCIAL_CHART_PALETTE.gold },
              areaStyle: { color: 'rgba(200, 146, 42, 0.08)' },
            },
          ],
        },
      ],
    };
  }, [grossMarginPct, netMarginPct, currentRatio, budgetUtilizationPct, highRiskCount, workingCapitalPositive, isDark, t]);

  return <EChartCanvas option={option} height={height} />;
}

/**
 * 3. Capital & Balance Sheet Structure Donut Chart (ECharts 6 Ring)
 */
export function CapitalStructureDonutChart({
  items,
  centerLabel,
  centerValue,
  currency,
  usdRate,
  height = 240,
}: {
  items: Array<{ name: string; value: number; color: string }>;
  centerLabel: string;
  centerValue: string;
  currency: 'IDR' | 'USD';
  usdRate: number;
  height?: number;
}) {
  const isDark = useIsDarkMode();
  const t = getInstitutionalChartTheme(isDark);

  const positiveItems = items.filter((i) => i.value > 0);

  const option = useMemo<echarts.EChartsCoreOption>(() => {
    const total = positiveItems.reduce((acc, i) => acc + i.value, 0);
    return {
      tooltip: {
        trigger: 'item',
        backgroundColor: t.tooltipBg,
        borderColor: t.tooltipBorder,
        borderWidth: 1,
        textStyle: { color: t.tooltipText, fontSize: 12, fontFamily: t.fontSans },
        formatter: (p: any) => {
          const val = Number(p.value || 0);
          const pct = total > 0 ? ((val / total) * 100).toFixed(1) : '0.0';
          return `<div style="font-weight:600;margin-bottom:3px">${p.name}</div>
            <div style="font-family:${t.fontMono};font-weight:700">${formatCurrency(val, currency, usdRate, false)}</div>
            <div style="font-size:11px;opacity:0.75;margin-top:2px">Porsi: ${pct}%</div>`;
        },
      },
      legend: {
        bottom: 0,
        icon: 'roundRect',
        itemWidth: 10,
        itemHeight: 8,
        textStyle: { color: t.muted, fontSize: 11, fontFamily: t.fontSans },
      },
      title: {
        text: centerValue,
        subtext: centerLabel,
        left: 'center',
        top: '36%',
        textStyle: {
          color: t.textStrong,
          fontSize: 14,
          fontWeight: 700,
          fontFamily: t.fontMono,
        },
        subtextStyle: {
          color: t.muted,
          fontSize: 10.5,
          fontFamily: t.fontSans,
        },
      },
      series: [
        {
          type: 'pie',
          radius: ['54%', '74%'],
          center: ['50%', '43%'],
          avoidLabelOverlap: true,
          itemStyle: {
            borderRadius: 4,
            borderColor: isDark ? '#111826' : '#FFFFFF',
            borderWidth: 2,
          },
          label: { show: false },
          data: positiveItems.map((i) => ({
            name: i.name,
            value: i.value,
            itemStyle: { color: i.color },
          })),
        },
      ],
    };
  }, [positiveItems, centerLabel, centerValue, currency, usdRate, isDark, t]);

  if (positiveItems.length === 0) {
    return (
      <div
        className="flex items-center justify-center text-xs rounded-lg border border-dashed"
        style={{ height, borderColor: 'var(--border-default)', color: 'var(--text-muted)' }}
      >
        Belum ada saldo neraca untuk divisualisasikan.
      </div>
    );
  }

  return <EChartCanvas option={option} height={height} />;
}

/**
 * 4. Interactive End-to-End Business & Financial Value-Chain Flow
 * Live KPI-backed process pipeline connecting operational centers directly.
 */
export interface BusinessFlowNode {
  id: CenterId;
  stage: string;
  title: string;
  metric: string;
  sublabel: string;
  status: 'healthy' | 'warning' | 'danger' | 'neutral';
  icon: React.ComponentType<{ className?: string }>;
}

export function InteractiveBusinessFlowDiagram({
  kpis,
  currency,
  usdRate,
  onNavigate,
}: {
  kpis: {
    revenue?: number;
    grossProfit?: number;
    netProfit?: number;
    netMarginPct?: number;
    availableCashIdr?: number;
    currentRatio?: number;
    budgetUtilizationPct?: number;
    highRiskCount?: number;
    pendingApprovals?: number;
  };
  currency: 'IDR' | 'USD';
  usdRate: number;
  onNavigate: (center: CenterId) => void;
}) {
  const nodes: BusinessFlowNode[] = [
    {
      id: 'procurement',
      stage: '01 · SOURCE',
      title: 'Procurement',
      metric: '3-Way Match',
      sublabel: 'PR → PO → GR → AP',
      status: 'neutral',
      icon: ShoppingCart,
    },
    {
      id: 'budget',
      stage: '02 · CONTROL',
      title: 'Budget & Cost',
      metric: `${kpis.budgetUtilizationPct ?? 0}%`,
      sublabel: 'Utilisasi pagu aktif',
      status: (kpis.budgetUtilizationPct || 0) > 95 ? 'warning' : 'healthy',
      icon: Wallet,
    },
    {
      id: 'financial',
      stage: '03 · LEDGER',
      title: 'General Ledger',
      metric: formatCurrency(kpis.revenue || 0, currency, usdRate, true),
      sublabel: 'Pendapatan GL',
      status: (kpis.revenue || 0) > 0 ? 'healthy' : 'neutral',
      icon: BookOpen,
    },
    {
      id: 'treasury',
      stage: '04 · TREASURY',
      title: 'Treasury & Kas',
      metric: formatCurrency(kpis.availableCashIdr || 0, currency, usdRate, true),
      sublabel: `CR ${kpis.currentRatio ?? 0}x`,
      status: (kpis.currentRatio || 0) >= 1.2 ? 'healthy' : (kpis.availableCashIdr || 0) > 0 ? 'warning' : 'neutral',
      icon: Landmark,
    },
    {
      id: 'tax',
      stage: '05 · FISCAL',
      title: 'Tax (ID)',
      metric: 'PPN · PPh 22%',
      sublabel: 'Koreksi fiskal',
      status: 'neutral',
      icon: Receipt,
    },
    {
      id: 'risk',
      stage: '06 · RISK',
      title: 'Risk & SoD',
      metric: `${kpis.highRiskCount ?? 0} Risk · ${kpis.pendingApprovals ?? 0} SoD`,
      sublabel: 'Kontrol internal',
      status: (kpis.highRiskCount || 0) > 0 ? 'danger' : (kpis.pendingApprovals || 0) > 0 ? 'warning' : 'healthy',
      icon: ShieldAlert,
    },
    {
      id: 'executive',
      stage: '07 · PROFIT',
      title: 'Net Profit',
      metric: formatCurrency(kpis.netProfit || 0, currency, usdRate, true),
      sublabel: `Margin ${kpis.netMarginPct ?? 0}%`,
      status: (kpis.netProfit || 0) > 0 ? 'healthy' : (kpis.netProfit || 0) < 0 ? 'danger' : 'neutral',
      icon: TrendingUp,
    },
  ];

  const dotColor = (s: BusinessFlowNode['status']) =>
    s === 'healthy'
      ? 'var(--fin-profit)'
      : s === 'warning'
      ? 'var(--fin-warning)'
      : s === 'danger'
      ? 'var(--fin-loss)'
      : 'var(--brand-primary)';

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-7 gap-2">
      {nodes.map((node, index) => {
        const Icon = node.icon;
        return (
          <button
            key={node.id}
            type="button"
            onClick={() => onNavigate(node.id)}
            className="eios-focus relative text-left rounded-lg border p-2.5 transition-all hover:-translate-y-0.5 cursor-pointer flex flex-col justify-between gap-2 min-w-0"
            style={{
              backgroundColor: 'var(--surface-subtle)',
              borderColor: 'var(--border-default)',
            }}
          >
            <div className="flex items-center justify-between gap-1">
              <span
                className="text-[9.5px] font-mono font-semibold tracking-[0.03em] truncate"
                style={{ color: 'var(--text-muted)' }}
              >
                {node.stage}
              </span>
              <span className="inline-flex items-center gap-1 shrink-0" aria-hidden="true">
                <span
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ backgroundColor: dotColor(node.status) }}
                />
                {index < nodes.length - 1 && (
                  <ArrowRight className="w-3 h-3 opacity-45" style={{ color: 'var(--text-muted)' }} />
                )}
              </span>
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 min-w-0">
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span
                  className="text-[11px] font-semibold truncate"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {node.title}
                </span>
              </div>
              <div
                className="mt-1.5 text-[11.5px] font-mono font-bold tabular-nums truncate"
                style={{ color: 'var(--text-primary)' }}
              >
                {node.metric}
              </div>
              <div
                className="text-[10px] truncate mt-0.5"
                style={{ color: 'var(--text-muted)' }}
              >
                {node.sublabel}
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}
