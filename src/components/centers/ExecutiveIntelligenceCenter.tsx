import React, { useEffect, useState, useCallback } from 'react';
import { SlidersHorizontal, ArrowRight, CheckSquare, Database, FilePlus2, GitBranch, Sparkles, Play, Workflow } from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { CenterId, formatCurrency, PersonaRole } from '../../types/eios';
import {
  DrillDownDrawer,
  FeedbackBanner,
  KpiCard,
  LoadingState,
  PageHeader,
  Panel,
  StatusLabel,
} from '../ui/SharedPrimitives';
import { RadialGaugeEChart } from '../ui/ModernECharts';
import {
  CashFlowLiquidityAreaChart,
  ENTERPRISE_PALETTE,
  EnterpriseArchitectureFlowDiagram,
  EnterpriseBarChart,
  ExecutiveCapitalTreemapChart,
  FinancialHealthRadarChart,
  FinancialSankeyFlowChart,
  FinancialWaterfall,
  InteractiveBusinessFlowDiagram,
  RiskExposureHeatmapMatrix,
  TrendLineChart,
} from '../charts';

interface Props {
  entityId: string;
  onSelectEntity: (id: string) => void;
  role: PersonaRole;
  currency: 'IDR' | 'USD';
  usdRate: number;
  onNavigate: (center: CenterId) => void;
  onRefreshContext?: () => Promise<void> | void;
}

export function ExecutiveIntelligenceCenter({
  entityId,
  onSelectEntity,
  role,
  currency,
  usdRate,
  onNavigate,
  onRefreshContext,
}: Props) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [loadingTemplate, setLoadingTemplate] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'error' | 'success'; message: string } | null>(null);
  const [selectedInsight, setSelectedInsight] = useState<any>(null);

  // Scenario Simulator state
  const [simParams, setSimParams] = useState({
    revenueDeltaPct: 0,
    materialCostDeltaPct: 0,
    ibrDeltaBps: 0,
    fxDeltaPct: 0,
    replaceCncMachine: false,
  });
  const [simResult, setSimResult] = useState<any>(null);
  const [simRunning, setSimRunning] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest(`/executive/overview?entityId=${encodeURIComponent(entityId)}`, { role });
      setData(res);
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setLoading(false);
    }
  }, [entityId, role]);

  const runSimulation = useCallback(async (params = simParams) => {
    setSimRunning(true);
    try {
      const res = await apiRequest('/executive/simulate', {
        method: 'POST',
        role,
        body: { entityId, ...params },
      });
      setSimResult(res);
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setSimRunning(false);
    }
  }, [entityId, role, simParams]);

  useEffect(() => {
    loadData();
    runSimulation();
  }, [loadData]);

  async function handleLoadEnterpriseTemplate() {
    setLoadingTemplate(true);
    setFeedback(null);
    try {
      await apiRequest('/workspace/load-template', { method: 'POST', role: 'CFO' });
      await onRefreshContext?.();
      await loadData();
      await runSimulation();
      setFeedback({
        type: 'success',
        message: 'Template data enterprise multi-entitas berhasil dimuat. Seluruh chart, Sankey P&L Flow, dan scorecard kini aktif.',
      });
    } catch (err: any) {
      setFeedback({ type: 'error', message: err?.message || 'Gagal memuat template enterprise.' });
    } finally {
      setLoadingTemplate(false);
    }
  }

  async function convertInsightToDecision(insight: any) {
    try {
      const res = await apiRequest<any>('/executive/decisions', {
        method: 'POST',
        role,
        body: {
          insightId: insight.id,
          title: `Keputusan: ${insight.title}`,
          problemStatement: insight.summary,
          affectedDomains: insight.domain,
          entityId: insight.entity_id,
          chosenOption: insight.recommendation,
          financialImpactIdr: insight.financial_impact_idr,
          expectedOutcome: insight.operational_impact,
          actionTitle: `Eksekusi ${insight.insight_code}`,
          actionOwnerRole: 'COO',
        },
      });
      setFeedback({
        type: 'success',
        message: `Keputusan ${res.decision_code} dan Action Plan berhasil dicatat dan diaudit.`,
      });
      setSelectedInsight(null);
      loadData();
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message });
    }
  }

  async function advanceAction(action: any) {
    const nextProgress = action.progress_pct >= 100 ? 100 : Math.min(100, action.progress_pct + 30);
    try {
      await apiRequest(`/executive/actions/${action.id}`, {
        method: 'PATCH',
        role,
        body: {
          progressPct: nextProgress,
          evidenceNote: `Progres diperbarui menjadi ${nextProgress}% oleh ${role} pada ${new Date().toLocaleDateString('id-ID')}.`,
        },
      });
      setFeedback({ type: 'success', message: `Progres ${action.action_code} diperbarui menjadi ${nextProgress}%.` });
      loadData();
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message });
    }
  }

  if (loading && !data) return <LoadingState label="Menghubungkan 10 pusat data enterprise..." />;

  const kpis = data?.kpis || {};
  const sankeyRevenue = Number(kpis.revenue ?? 0);
  const sankeyCogs = Number(kpis.cogs ?? Math.max(0, sankeyRevenue - Number(kpis.grossProfit ?? 0)));
  const sankeyGrossProfit = Number(kpis.grossProfit ?? 0);
  const sankeyOpex = Number(kpis.operatingExpenses ?? 0);
  const sankeyTax = Number(kpis.taxExpense ?? 0);
  const sankeyNet = Number(kpis.netProfit ?? 0);
  const grossMarginPct = Number(
    kpis.grossMarginPct ?? (sankeyRevenue > 0 ? Number(((sankeyGrossProfit / sankeyRevenue) * 100).toFixed(1)) : 0)
  );
  const currentRatioMax = Math.max(4, Math.ceil((Number(kpis.currentRatio) || 4) + 0.5));

  return (
    <div className="space-y-4">
      {/* Signature SAP Institutional Navy Executive Hero Band (#022879 -> #0040b0) */}
      <section className="eios-navy-hero p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1.5 min-w-0">
            <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#6bc0ff]">
              <span className="w-2 h-2 rounded-[2px] bg-[#6bc0ff]" aria-hidden="true" />
              Domain 10 · SAP Horizon Executive Financial Command
            </div>
            <h1 className="font-display text-xl sm:text-2xl font-bold leading-tight text-white">
              Executive Intelligence Center
            </h1>
            <p className="text-xs text-white/80 max-w-2xl leading-relaxed">
              Sintesis konsolidasi lintas 9 pusat keuangan &amp; operasional: General Ledger, Cost ABC, Budget, Procurement, Aset, Sewa PSAK 116, Kas, Pajak ID &amp; Risiko.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('data-input')}
              className="eios-focus inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-[8px] bg-white text-[#022879] hover:bg-[#ebf8ff] transition-colors whitespace-nowrap cursor-pointer"
            >
              <FilePlus2 className="w-3.5 h-3.5" aria-hidden="true" />
              Input Data
            </button>
            <button
              type="button"
              onClick={() => onNavigate('blueprint')}
              className="eios-focus inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-[8px] border border-white/25 bg-white/10 text-white hover:bg-white/20 transition-colors whitespace-nowrap cursor-pointer"
            >
              <Workflow className="w-3.5 h-3.5" aria-hidden="true" />
              Alur &amp; Panduan
            </button>
            <button
              type="button"
              onClick={() => onNavigate('graph')}
              className="eios-focus inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-[8px] border border-white/25 bg-white/10 text-white hover:bg-white/20 transition-colors whitespace-nowrap cursor-pointer"
            >
              <GitBranch className="w-3.5 h-3.5" aria-hidden="true" />
              Graph
            </button>
            <button
              type="button"
              onClick={() => onNavigate('ai-analyst')}
              className="eios-focus inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-[8px] bg-[#6bc0ff] text-[#022879] hover:bg-white transition-colors whitespace-nowrap cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              Ask AI
            </button>
          </div>
        </div>
      </section>

      {feedback && (
        <FeedbackBanner type={feedback.type} message={feedback.message} onClose={() => setFeedback(null)} />
      )}

      {(data?.entityScorecard || []).length === 0 && (data?.insights || []).length === 0 && (
        <div
          className="rounded-[8px] border px-4 py-4 flex flex-col md:flex-row md:items-center justify-between gap-3 eios-band-blue"
        >
          <div className="space-y-1">
            <div className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
              Workspace Bersih — Siap untuk Data Perusahaan Anda atau Simulasi Template Enterprise
            </div>
            <p className="text-xs max-w-2xl" style={{ color: 'var(--text-secondary)' }}>
              Muat data template multi-entitas (Holding &amp; Anak Usaha) dengan 1 klik untuk mengeksplorasi Sankey P&amp;L Flow, Capital Treemap, Proyeksi Arus Kas 12 Bulan, Risk Heatmap 5×5, dan Scorecard.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={loadingTemplate}
              onClick={handleLoadEnterpriseTemplate}
              className="eios-btn eios-btn-primary eios-focus"
            >
              <Database className="w-3.5 h-3.5" aria-hidden="true" />
              {loadingTemplate ? 'Memuat Template...' : 'Muat Template Enterprise'}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('data-input')}
              className="eios-btn eios-btn-secondary eios-focus"
            >
              <FilePlus2 className="w-3.5 h-3.5" aria-hidden="true" />
              Input Manual
            </button>
          </div>
        </div>
      )}

      {/* Executive KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3">
        <KpiCard
          label="Pendapatan"
          value={formatCurrency(kpis.revenue || 0, currency, usdRate, true)}
          meta={`Laba Kotor: ${formatCurrency(kpis.grossProfit || 0, currency, usdRate, true)}`}
          tone={(kpis.revenue || 0) > 0 ? 'positive' : 'neutral'}
          onClick={() => onNavigate('financial')}
        />
        <KpiCard
          label="Laba Bersih"
          value={formatCurrency(kpis.netProfit || 0, currency, usdRate, true)}
          meta={`Margin: ${kpis.netMarginPct ?? 0}%`}
          tone={(kpis.netProfit || 0) > 0 ? 'positive' : (kpis.netProfit || 0) < 0 ? 'danger' : 'neutral'}
          onClick={() => onNavigate('financial')}
        />
        <KpiCard
          label="Kas Bebas"
          value={formatCurrency(kpis.availableCashIdr || 0, currency, usdRate, true)}
          meta={`Curr. Ratio: ${kpis.currentRatio ?? 0}x`}
          tone={(kpis.availableCashIdr || 0) > 0 ? 'positive' : 'neutral'}
          onClick={() => onNavigate('treasury')}
        />
        <KpiCard
          label="Utilisasi Budget"
          value={`${kpis.budgetUtilizationPct ?? 0}%`}
          meta={`Sisa: ${formatCurrency(kpis.availableBudgetIdr || 0, currency, usdRate, true)}`}
          tone={(kpis.budgetUtilizationPct || 0) > 95 ? 'warning' : 'neutral'}
          onClick={() => onNavigate('budget')}
        />
        <KpiCard
          label="Risiko Tinggi"
          value={`${kpis.highRiskCount ?? 0} Risiko`}
          meta="Skor >= 12/25"
          tone={(kpis.highRiskCount || 0) > 0 ? 'danger' : 'positive'}
          onClick={() => onNavigate('risk')}
        />
        <KpiCard
          label="Otorisasi"
          value={`${kpis.pendingApprovals ?? 0} Tiket`}
          meta="Antrian SoD"
          tone={(kpis.pendingApprovals || 0) > 0 ? 'warning' : 'neutral'}
          onClick={() => onNavigate('workflows')}
        />
      </div>

      {/* Interactive Enterprise Financial Architecture Pipeline Diagram */}
      <Panel
        title="Diagram Arsitektur Aliran Data & Kendali Keuangan (4-Layer Enterprise Pipeline)"
        subtitle="Klik blok manapun untuk melompat langsung ke modul sumber, pembukuan double-entry, kas/pajak, atau AI Analyst"
      >
        <EnterpriseArchitectureFlowDiagram
          kpis={kpis}
          entityCount={(data?.entityScorecard || []).length}
          currency={currency}
          usdRate={usdRate}
          onNavigate={onNavigate}
        />
      </Panel>

      {/* Interactive End-to-End Business & Financial Control Flow */}
      <Panel
        title="Alur Kendali Bisnis & Keuangan End-to-End (Live Value-Chain Flow)"
        subtitle="Klik modul manapun pada rantai nilai operasional untuk menelusuri detail transaksi, jurnal, dan otorisasi"
      >
        <InteractiveBusinessFlowDiagram
          kpis={kpis}
          currency={currency}
          usdRate={usdRate}
          onNavigate={onNavigate}
        />
      </Panel>

      {/* Expert Visual Intelligence Row 1: Sankey P&L Flow + Executive Health Radar */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <Panel
          className="xl:col-span-7"
          title="Aliran Profitabilitas & Struktur Biaya (Sankey P&L Flow)"
          subtitle="Dekomposisi aliran dana proporsional dari Pendapatan Usaha hingga Laba Bersih"
        >
          <FinancialSankeyFlowChart
            revenue={sankeyRevenue}
            cogs={sankeyCogs}
            grossProfit={sankeyGrossProfit}
            operatingExpenses={sankeyOpex}
            taxExpense={sankeyTax}
            netProfit={sankeyNet}
            currency={currency}
            usdRate={usdRate}
            height={280}
          />
        </Panel>

        <Panel
          className="xl:col-span-5"
          title="Executive Financial Health Radar"
          subtitle="Skor 6 dimensi kesehatan finansial aktual terhadap benchmark institusi"
        >
          <FinancialHealthRadarChart
            grossMarginPct={grossMarginPct}
            netMarginPct={Number(kpis.netMarginPct ?? 0)}
            currentRatio={Number(kpis.currentRatio ?? 0)}
            budgetUtilizationPct={Number(kpis.budgetUtilizationPct ?? 0)}
            highRiskCount={Number(kpis.highRiskCount ?? 0)}
            workingCapitalPositive={(kpis.currentRatio ?? 0) >= 1}
            height={280}
          />
        </Panel>
      </div>

      {/* NEW Visual Intelligence Row 2: Capital Treemap + 12M Cash Flow Liquidity + 5x5 Risk Heatmap */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <Panel
          className="xl:col-span-4"
          title="Peta Alokasi Kapital & Entitas (Treemap)"
          subtitle="Distribusi proporsional pendapatan & kontribusi laba per entitas hukum"
        >
          <ExecutiveCapitalTreemapChart
            entities={data?.entityScorecard || []}
            kpis={{
              revenue: sankeyRevenue,
              cogs: sankeyCogs,
              operatingExpenses: sankeyOpex,
              taxExpense: sankeyTax,
              netProfit: sankeyNet,
            }}
            currency={currency}
            usdRate={usdRate}
            height={270}
          />
        </Panel>

        <Panel
          className="xl:col-span-4"
          title="Proyeksi Arus Kas & Likuiditas 12 Bulan"
          subtitle="Arus kas masuk/keluar bulanan beserta kurva cadangan kas kumulatif"
        >
          <CashFlowLiquidityAreaChart
            revenue={sankeyRevenue}
            cogs={sankeyCogs}
            operatingExpenses={sankeyOpex}
            availableCash={Number(kpis.availableCashIdr ?? 0)}
            currency={currency}
            usdRate={usdRate}
            height={270}
          />
        </Panel>

        <Panel
          className="xl:col-span-4"
          title="Matriks Eksposur Risiko Enterprise (5×5 Heatmap)"
          subtitle="Pemetaan Probabilitas × Dampak Finansial lintas entitas & kontrol"
        >
          <RiskExposureHeatmapMatrix
            entities={data?.entityScorecard || []}
            highRiskCount={Number(kpis.highRiskCount ?? 0)}
            height={270}
          />
        </Panel>
      </div>

      {/* Visual Intelligence Row 2: Gauges, Waterfall Bridge & Entity Margin Trend */}
      {(data?.entityScorecard || []).length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <Panel
            className="lg:col-span-4"
            title="Rasio Kinerja & Likuiditas"
            subtitle="Indikator kesehatan berbasis SQL"
          >
            <div className="grid grid-cols-3 gap-2">
              <RadialGaugeEChart
                title="Net Margin"
                value={Number(kpis.netMarginPct ?? 0)}
                max={50}
                unit="%"
                colorStart={ENTERPRISE_PALETTE.primary}
                colorEnd={ENTERPRISE_PALETTE.positive}
                height={155}
              />
              <RadialGaugeEChart
                title="Util. Budget"
                value={Number(kpis.budgetUtilizationPct ?? 0)}
                max={100}
                unit="%"
                colorStart={ENTERPRISE_PALETTE.secondary}
                colorEnd={ENTERPRISE_PALETTE.warning}
                segmented
                height={155}
              />
              <RadialGaugeEChart
                title="Curr. Ratio"
                value={Number(kpis.currentRatio ?? 0)}
                max={currentRatioMax}
                unit="x"
                colorStart={ENTERPRISE_PALETTE.positive}
                colorEnd={ENTERPRISE_PALETTE.accent}
                segmented
                height={155}
              />
            </div>
          </Panel>

          <Panel
            className="lg:col-span-4"
            title="Jembatan Profitabilitas (P&L Waterfall)"
            subtitle="Pendapatan → HPP → Laba Kotor → Beban & Pajak → Laba Bersih"
          >
            <FinancialWaterfall
              height={195}
              valueFormatter={(v) => formatCurrency(v, currency, usdRate, true)}
              data={[
                {
                  label: 'Pendapatan',
                  value: sankeyRevenue,
                  stepType: 'start',
                  description: 'Total pendapatan usaha konsolidasi',
                },
                {
                  label: 'COGS',
                  value: -sankeyCogs,
                  stepType: 'delta',
                  description: 'Beban pokok penjualan langsung',
                },
                {
                  label: 'Laba Kotor',
                  value: sankeyGrossProfit,
                  stepType: 'total',
                  description: 'Margin kontribusi sebelum OpEx',
                },
                {
                  label: 'Beban Ops',
                  value: -sankeyOpex,
                  stepType: 'delta',
                  description: 'Biaya operasional & penyusutan',
                },
                {
                  label: 'Pajak',
                  value: -sankeyTax,
                  stepType: 'delta',
                  description: 'Beban pajak penghasilan',
                },
                {
                  label: 'Laba Bersih',
                  value: sankeyNet,
                  stepType: 'total',
                  description: 'Bottom-line net profit konsolidasi',
                },
              ]}
            />
          </Panel>

          <Panel
            className="lg:col-span-4"
            title="Performa & Margin Lintas Entitas"
            subtitle="Pendapatan, Laba Bersih & Garis Net Margin %"
          >
            <TrendLineChart
              height={215}
              variant="area"
              valueFormatter={(v) => formatCurrency(v, currency, usdRate, true)}
              secondaryValueFormatter={(v) => `${v}%`}
              series={[
                { key: 'revenue', label: 'Pendapatan', color: ENTERPRISE_PALETTE.primary },
                { key: 'netProfit', label: 'Laba Bersih', color: ENTERPRISE_PALETTE.positive },
              ]}
              secondarySeries={{
                key: 'netMarginPct',
                label: 'Margin %',
                color: ENTERPRISE_PALETTE.warning,
                unitSuffix: '%',
              }}
              data={(data?.entityScorecard || []).slice(0, 8).map((e: any) => ({
                label: e.code,
                revenue: e.revenue || 0,
                netProfit: e.netProfit || 0,
                netMarginPct: e.netMarginPct || 0,
              }))}
            />
          </Panel>
        </div>
      )}

      {/* Main 2-column grid: Insights + Scenario Simulator */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        {/* Cross-Domain Insights */}
        <div className="xl:col-span-7 space-y-4">
          <Panel
            title="Cross-Domain Insights"
            subtitle="Temuan berbasis bukti dari 9 pusat operasional"
          >
            <div className="space-y-3">
              {(data?.insights || []).map((ins: any) => (
                <div
                  key={ins.id}
                  className="p-3.5 rounded-xl border space-y-2.5"
                  style={{
                    borderColor: 'var(--border-default)',
                    backgroundColor: 'var(--surface-subtle)',
                  }}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="space-y-0.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px]" style={{ color: 'var(--text-muted)' }}>
                        <span className="font-mono font-semibold" style={{ color: 'var(--text-secondary)' }}>
                          {ins.insight_code}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{ins.period_code}</span>
                        <span aria-hidden="true">·</span>
                        <span>Keyakinan {ins.confidence_pct}%</span>
                      </div>
                      <h3 className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
                        {ins.title}
                      </h3>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <StatusLabel status={ins.severity} />
                      <StatusLabel status={ins.status} />
                    </div>
                  </div>

                  <p className="text-[11.5px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    {ins.summary}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                    {(ins.supporting_evidence || []).map((ev: any, i: number) => (
                      <div
                        key={i}
                        className="px-2.5 py-2 rounded-lg border"
                        style={{
                          borderColor: 'var(--border-hairline)',
                          backgroundColor: 'var(--surface-card)',
                        }}
                      >
                        <div className="font-mono text-[10px] font-semibold" style={{ color: 'var(--brand-primary)' }}>
                          {ev.objectType} · {ev.objectId}
                        </div>
                        <div className="truncate mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                          {ev.fact}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div
                    className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t"
                    style={{ borderColor: 'var(--border-hairline)' }}
                  >
                    <div className="text-[11px] font-mono tabular-nums" style={{ color: 'var(--text-muted)' }}>
                      Dampak:{' '}
                      <span
                        className="font-semibold"
                        style={{ color: ins.financial_impact_idr >= 0 ? 'var(--fin-profit)' : 'var(--fin-loss)' }}
                      >
                        {ins.financial_impact_idr >= 0 ? '+' : ''}
                        {formatCurrency(ins.financial_impact_idr, currency, usdRate, true)}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSelectedInsight(ins)}
                        className="eios-btn eios-btn-secondary eios-focus !min-h-7 !px-2.5 !text-[11px]"
                      >
                        Investigasi
                      </button>
                      {ins.status !== 'CONVERTED_TO_DECISION' && (
                        <button
                          type="button"
                          onClick={() => convertInsightToDecision(ins)}
                          className="eios-btn eios-btn-primary eios-focus !min-h-7 !px-2.5 !text-[11px]"
                        >
                          Keputusan
                          <ArrowRight className="w-3 h-3" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Panel>

          {/* Entity Performance Scorecard */}
          <Panel
            title="Skor Kinerja Per Entitas"
            subtitle="Klik baris entitas untuk memfilter platform"
          >
            <div tabIndex={0} role="region" aria-label="Skor kinerja per entitas" className="eios-table-region eios-scroll-shadows">
              <table className="eios-table">
                <thead>
                  <tr>
                    <th scope="col" className="text-left">Entitas</th>
                    <th scope="col" className="text-left">Tipe</th>
                    <th scope="col" className="text-right">Pendapatan</th>
                    <th scope="col" className="text-right">Laba Bersih</th>
                    <th scope="col" className="text-right">Margin</th>
                    <th scope="col" className="text-right">CR</th>
                    <th scope="col" className="text-right">Risiko</th>
                  </tr>
                </thead>
                <tbody>
                  {(data?.entityScorecard || []).map((ent: any) => (
                    <tr
                      key={ent.id}
                      onClick={() => onSelectEntity(ent.id)}
                      className="cursor-pointer"
                      style={
                        entityId === ent.id
                          ? { backgroundColor: 'var(--surface-selected)' }
                          : undefined
                      }
                    >
                      <td className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                        <div className="truncate max-w-[180px]">{ent.name}</div>
                        <div className="text-[10px] font-mono" style={{ color: 'var(--text-muted)' }}>
                          {ent.code}
                        </div>
                      </td>
                      <td className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                        {ent.entity_type}
                      </td>
                      <td className="text-right font-mono tabular-nums">
                        {formatCurrency(ent.revenue, currency, usdRate, true)}
                      </td>
                      <td className="text-right font-mono tabular-nums">
                        {formatCurrency(ent.netProfit, currency, usdRate, true)}
                      </td>
                      <td className="text-right font-mono tabular-nums">{ent.netMarginPct}%</td>
                      <td className="text-right font-mono tabular-nums">{ent.currentRatio}x</td>
                      <td className="text-right font-mono tabular-nums">
                        <span
                          className={ent.maxRiskScore >= 15 ? 'font-bold' : ''}
                          style={ent.maxRiskScore >= 15 ? { color: 'var(--fin-loss)' } : undefined}
                        >
                          {ent.maxRiskScore}/25
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>
        </div>

        {/* Scenario Simulator */}
        <div className="xl:col-span-5 space-y-4">
          <Panel
            title="Scenario Simulator"
            subtitle="Simulasi sensitivitas lintas domain"
            rightSlot={
              <button
                type="button"
                onClick={() => runSimulation(simParams)}
                disabled={simRunning}
                className="eios-btn eios-btn-primary eios-focus !min-h-7 !px-2.5 !text-[11px]"
              >
                <Play className="w-3 h-3" aria-hidden="true" />
                {simRunning ? 'Menghitung...' : 'Simulasikan'}
              </button>
            }
          >
            <div className="space-y-3">
              <div className="space-y-2.5 text-xs">
                <div>
                  <div className="flex justify-between mb-0.5">
                    <span style={{ color: 'var(--text-secondary)' }}>Pendapatan (%)</span>
                    <span className="font-mono font-semibold" style={{ color: 'var(--text-primary)' }}>
                      {simParams.revenueDeltaPct >= 0 ? '+' : ''}{simParams.revenueDeltaPct}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={-20}
                    max={25}
                    step={1}
                    value={simParams.revenueDeltaPct}
                    onChange={(e) => setSimParams({ ...simParams, revenueDeltaPct: Number(e.target.value) })}
                    className="w-full"
                    style={{ accentColor: 'var(--brand-primary)' }}
                  />
                </div>

                <div>
                  <div className="flex justify-between mb-0.5">
                    <span style={{ color: 'var(--text-secondary)' }}>Material / COGS (%)</span>
                    <span className="font-mono font-semibold" style={{ color: 'var(--text-primary)' }}>
                      {simParams.materialCostDeltaPct >= 0 ? '+' : ''}{simParams.materialCostDeltaPct}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={-15}
                    max={25}
                    step={1}
                    value={simParams.materialCostDeltaPct}
                    onChange={(e) => setSimParams({ ...simParams, materialCostDeltaPct: Number(e.target.value) })}
                    className="w-full"
                    style={{ accentColor: 'var(--brand-primary)' }}
                  />
                </div>

                <div>
                  <div className="flex justify-between mb-0.5">
                    <span style={{ color: 'var(--text-secondary)' }}>Suku Bunga / IBR (bps)</span>
                    <span className="font-mono font-semibold" style={{ color: 'var(--text-primary)' }}>
                      {simParams.ibrDeltaBps >= 0 ? '+' : ''}{simParams.ibrDeltaBps} bps
                    </span>
                  </div>
                  <input
                    type="range"
                    min={-150}
                    max={250}
                    step={25}
                    value={simParams.ibrDeltaBps}
                    onChange={(e) => setSimParams({ ...simParams, ibrDeltaBps: Number(e.target.value) })}
                    className="w-full"
                    style={{ accentColor: 'var(--brand-primary)' }}
                  />
                </div>

                <div>
                  <div className="flex justify-between mb-0.5">
                    <span style={{ color: 'var(--text-secondary)' }}>Kurs USD/IDR (%)</span>
                    <span className="font-mono font-semibold" style={{ color: 'var(--text-primary)' }}>
                      {simParams.fxDeltaPct >= 0 ? '+' : ''}{simParams.fxDeltaPct}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={-10}
                    max={15}
                    step={1}
                    value={simParams.fxDeltaPct}
                    onChange={(e) => setSimParams({ ...simParams, fxDeltaPct: Number(e.target.value) })}
                    className="w-full"
                    style={{ accentColor: 'var(--brand-primary)' }}
                  />
                </div>

                <label
                  className="flex items-center justify-between gap-2 pt-2 border-t cursor-pointer text-[11.5px]"
                  style={{ borderColor: 'var(--border-hairline)' }}
                >
                  <span className="font-medium" style={{ color: 'var(--text-primary)' }}>
                    Peremajaan CAPEX (+Rp 4,8 M)
                  </span>
                  <input
                    type="checkbox"
                    checked={simParams.replaceCncMachine}
                    onChange={(e) => setSimParams({ ...simParams, replaceCncMachine: e.target.checked })}
                    className="w-4 h-4 rounded"
                    style={{ accentColor: 'var(--brand-primary)' }}
                  />
                </label>
              </div>

              {simResult && (
                <div className="space-y-3 pt-3 border-t" style={{ borderColor: 'var(--border-hairline)' }}>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div
                      className="p-2.5 rounded-lg border"
                      style={{ borderColor: 'var(--border-default)', backgroundColor: 'var(--surface-subtle)' }}
                    >
                      <div className="text-[10.5px]" style={{ color: 'var(--text-muted)' }}>Laba Bersih Simulasi</div>
                      <div className="text-xs font-mono font-bold tabular-nums mt-0.5" style={{ color: 'var(--text-primary)' }}>
                        {formatCurrency(simResult.simulated.netProfit, currency, usdRate, true)}
                      </div>
                      <div
                        className="text-[10.5px] font-mono font-semibold mt-0.5"
                        style={{ color: simResult.simulated.netProfitDelta >= 0 ? 'var(--fin-profit)' : 'var(--fin-loss)' }}
                      >
                        {simResult.simulated.netProfitDelta >= 0 ? '+' : ''}
                        {formatCurrency(simResult.simulated.netProfitDelta, currency, usdRate, true)}
                      </div>
                    </div>
                    <div
                      className="p-2.5 rounded-lg border"
                      style={{ borderColor: 'var(--border-default)', backgroundColor: 'var(--surface-subtle)' }}
                    >
                      <div className="text-[10.5px]" style={{ color: 'var(--text-muted)' }}>Kas Bebas Proyeksi</div>
                      <div className="text-xs font-mono font-bold tabular-nums mt-0.5" style={{ color: 'var(--text-primary)' }}>
                        {formatCurrency(simResult.simulated.availableCash, currency, usdRate, true)}
                      </div>
                      <div
                        className="text-[10.5px] font-mono font-semibold mt-0.5"
                        style={{ color: simResult.simulated.cashDelta >= 0 ? 'var(--fin-profit)' : 'var(--fin-warning)' }}
                      >
                        {simResult.simulated.cashDelta >= 0 ? '+' : ''}
                        {formatCurrency(simResult.simulated.cashDelta, currency, usdRate, true)}
                      </div>
                    </div>
                  </div>

                  <EnterpriseBarChart
                    height={190}
                    showZeroLine
                    valueFormatter={(v) => formatCurrency(v, currency, usdRate, true)}
                    series={[
                      { key: 'baseline', label: 'Baseline', color: ENTERPRISE_PALETTE.neutral },
                      { key: 'simulated', label: 'Simulasi', color: ENTERPRISE_PALETTE.primary },
                    ]}
                    data={[
                      { label: 'Pendapatan', baseline: simResult.baseline.revenue, simulated: simResult.simulated.revenue },
                      { label: 'COGS', baseline: simResult.baseline.cogs, simulated: simResult.simulated.cogs },
                      { label: 'Laba Bersih', baseline: simResult.baseline.netProfit, simulated: simResult.simulated.netProfit },
                      { label: 'Kas Bebas', baseline: simResult.baseline.availableCash, simulated: simResult.simulated.availableCash },
                    ]}
                  />

                  <div className="space-y-1.5">
                    <div className="text-[10.5px] font-bold uppercase tracking-[0.05em]" style={{ color: 'var(--text-muted)' }}>
                      Dampak Lintas Domain
                    </div>
                    {simResult.domainImpacts.map((d: any, i: number) => (
                      <div key={i} className="flex items-start gap-1.5 text-[11px]">
                        <SlidersHorizontal
                          className="w-3 h-3 mt-0.5 shrink-0"
                          style={{ color: 'var(--brand-primary)' }}
                          aria-hidden="true"
                        />
                        <div>
                          <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>{d.domain}:</span>{' '}
                          <span style={{ color: 'var(--text-secondary)' }}>{d.impact}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </Panel>
        </div>
      </div>

      {/* Decision Register & Action Plans */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Panel title="Decision Register" subtitle="Keputusan strategis teraudit">
          <div className="space-y-2.5">
            {(data?.decisions || []).map((d: any) => (
              <div
                key={d.id}
                className="p-3.5 rounded-xl border space-y-1.5"
                style={{
                  borderColor: 'var(--border-default)',
                  backgroundColor: 'var(--surface-subtle)',
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-mono font-semibold" style={{ color: 'var(--brand-primary)' }}>
                    {d.decision_code} · {d.owner_role}
                  </span>
                  <StatusLabel status={d.status} />
                </div>
                <div className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>{d.title}</div>
                <div className="text-[11.5px]" style={{ color: 'var(--text-secondary)' }}>{d.chosen_option}</div>
                <div className="text-[10.5px]" style={{ color: 'var(--text-muted)' }}>
                  Target: {d.expected_outcome}
                </div>
              </div>
            ))}
          </div>
        </Panel>

        <Panel title="Action Plan & Progres" subtitle="Eksekusi rencana & bukti implementasi">
          <div className="space-y-2.5">
            {(data?.actionPlans || []).map((a: any) => (
              <div
                key={a.id}
                className="p-3.5 rounded-xl border space-y-2"
                style={{
                  borderColor: 'var(--border-default)',
                  backgroundColor: 'var(--surface-subtle)',
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-mono" style={{ color: 'var(--text-muted)' }}>
                    {a.action_code} · {a.owner_role} · Jatuh Tempo {a.due_date}
                  </span>
                  <StatusLabel status={a.status} />
                </div>
                <div className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>{a.title}</div>
                <div className="flex items-center gap-3">
                  <div
                    className="flex-1 h-2 rounded-full overflow-hidden"
                    style={{ backgroundColor: 'var(--border-default)' }}
                  >
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${a.progress_pct}%`,
                        background: 'linear-gradient(to right var(--in-oklab), var(--brand-primary), var(--fin-profit))',
                      }}
                    />
                  </div>
                  <span className="text-xs font-mono font-semibold tabular-nums w-10 text-right" style={{ color: 'var(--text-primary)' }}>
                    {a.progress_pct}%
                  </span>
                  {a.progress_pct < 100 && (
                    <button
                      type="button"
                      onClick={() => advanceAction(a)}
                      className="eios-btn eios-btn-secondary eios-focus !min-h-7 !px-2.5 !text-[11px]"
                    >
                      <CheckSquare className="w-3 h-3" aria-hidden="true" />
                      Update +30%
                    </button>
                  )}
                </div>
                {a.evidence_note && (
                  <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    Bukti: {a.evidence_note}
                  </div>
                )}
              </div>
            ))}
          </div>
        </Panel>
      </div>

      {/* Insight Investigation Drawer */}
      <DrillDownDrawer
        open={Boolean(selectedInsight)}
        title={selectedInsight?.title || ''}
        subtitle={selectedInsight ? `${selectedInsight.insight_code} · ${selectedInsight.domain}` : ''}
        onClose={() => setSelectedInsight(null)}
      >
        {selectedInsight && (
          <div className="space-y-4 text-sm">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-[0.06em]" style={{ color: 'var(--text-muted)' }}>
                Ringkasan Kondisi
              </div>
              <p className="mt-1.5 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {selectedInsight.summary}
              </p>
            </div>
            <div>
              <div className="text-[11px] font-bold uppercase tracking-[0.06em]" style={{ color: 'var(--text-muted)' }}>
                Hipotesis Akar Masalah (Root Cause)
              </div>
              <p className="mt-1.5 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {selectedInsight.root_cause_hypothesis}
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div
                className="p-3 rounded-lg border"
                style={{ borderColor: 'var(--border-default)', backgroundColor: 'var(--surface-subtle)' }}
              >
                <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>Dampak Operasional</div>
                <div className="text-xs font-semibold mt-1" style={{ color: 'var(--text-primary)' }}>
                  {selectedInsight.operational_impact}
                </div>
              </div>
              <div
                className="p-3 rounded-lg border"
                style={{ borderColor: 'var(--border-default)', backgroundColor: 'var(--surface-subtle)' }}
              >
                <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>Dampak Risiko</div>
                <div className="text-xs font-semibold mt-1" style={{ color: 'var(--text-primary)' }}>
                  {selectedInsight.risk_impact}
                </div>
              </div>
            </div>
            <div>
              <div className="text-[11px] font-bold uppercase tracking-[0.06em]" style={{ color: 'var(--text-muted)' }}>
                Rekomendasi Keputusan
              </div>
              <p
                className="mt-1.5 p-3.5 rounded-lg border text-xs leading-relaxed"
                style={{
                  borderColor: 'color-mix(in oklab, var(--brand-primary) 32%, transparent)',
                  backgroundColor: 'var(--brand-primary-soft)',
                  color: 'var(--text-primary)',
                }}
              >
                {selectedInsight.recommendation}
              </p>
            </div>
            <div className="pt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSelectedInsight(null)}
                className="eios-btn eios-btn-secondary eios-focus"
              >
                Tutup
              </button>
              {selectedInsight.status !== 'CONVERTED_TO_DECISION' && (
                <button
                  type="button"
                  onClick={() => convertInsightToDecision(selectedInsight)}
                  className="eios-btn eios-btn-primary eios-focus"
                >
                  Konversi ke Keputusan &amp; Action Plan
                </button>
              )}
            </div>
          </div>
        )}
      </DrillDownDrawer>
    </div>
  );
}
