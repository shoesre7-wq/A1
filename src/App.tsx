import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  BarChart3,
  BookOpen,
  Building2,
  Calculator,
  CheckSquare,
  Command,
  Cpu,
  Database,
  DollarSign,
  Factory,
  FilePlus2,
  FileSpreadsheet,
  FlaskConical,
  GitBranch,
  Globe2,
  Grid3x3,
  KeyRound,
  Landmark,
  Layers,
  LineChart,
  Link2,
  Lock,
  Menu,
  Moon,
  Network,
  PackageSearch,
  PanelLeftClose,
  PanelLeftOpen,
  Receipt,
  Scale,
  Search,
  Settings,
  ShieldAlert,
  ShieldCheck,
  ShoppingCart,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Wallet,
  Workflow,
  X,
} from 'lucide-react';
import { apiRequest, setAuthLockedListener } from './lib/api';
import { AuthStatusData, CenterId, GlobalContextData, PERSONA_ROLES, PersonaRole } from './types/eios';
import { UiDensity } from './design/tokens';
import { PinLoginScreen } from './components/auth/PinLoginScreen';
import { CommandPalette, CommandNavItem } from './components/layout/CommandPalette';
import { AppSettingsCenter } from './components/centers/AppSettingsCenter';
import { ExecutiveIntelligenceCenter } from './components/centers/ExecutiveIntelligenceCenter';
import { OntologyGraphExplorer } from './components/centers/OntologyGraphExplorer';
import { AiExecutiveAnalyst } from './components/centers/AiExecutiveAnalyst';
import { FinancialControlCenter } from './components/centers/FinancialControlCenter';
import { BudgetManagementCenter, CostIntelligenceCenter } from './components/centers/CostAndBudgetCenters';
import { FixedAssetCenter, ProcurementControlCenter } from './components/centers/ProcurementAndAssetCenters';
import { LeaseAccountingCenter, TreasuryLiquidityCenter } from './components/centers/LeaseAndTreasuryCenters';
import { EnterpriseRiskCenter, TaxComplianceCenter } from './components/centers/TaxAndRiskCenters';
import { PlatformGovernanceView } from './components/centers/PlatformGovernanceViews';
import { FrameworkAndWorkflowsView } from './components/centers/FrameworkAndWorkflowsView';
import { DataInputCenter } from './components/centers/DataInputCenter';
import { SyntheticDataCenter } from './components/centers/SyntheticDataCenter';
import {
  CommodityTradeLaborCenter,
  EconomicOverviewCenter,
  MonetaryInflationFxCenter,
} from './components/centers/economic/MacroAndMonetaryCenters';
import { IndustryAndRegionalCenter } from './components/centers/economic/IndustryAndRegionalCenter';
import { EconometricAndScenarioLab } from './components/centers/economic/EconometricAndScenarioLab';
import {
  BusinessImpactMarketCenter,
  EconomicConnectorsCenter,
} from './components/centers/economic/ImpactMarketAndConnectors';
import { MacroTransmissionMapCenter } from './components/centers/economic/MacroTransmissionMapCenter';
import { EconomicScenarioLabCenter } from './components/centers/economic/EconomicScenarioLabCenter';
import { EconomicSensitivityMatrixCenter } from './components/centers/economic/EconomicSensitivityMatrixCenter';
import { EconomicOntologyGraphCenter } from './components/centers/economic/EconomicOntologyGraphCenter';
import { EconomicKnowledgeCenter } from './components/centers/economic/EconomicKnowledgeCenter';
import { DemographicRegionalCenter } from './components/centers/economic/DemographicRegionalCenter';
import { InvestmentDecisionCenter } from './components/centers/economic/InvestmentDecisionCenter';

interface NavGroup {
  label: string;
  items: Array<{ id: CenterId; label: string; icon: React.ComponentType<{ className?: string }> }>;
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Executive & Strategy',
    items: [
      { id: 'executive', label: 'Executive Overview', icon: BarChart3 },
      { id: 'data-input', label: 'Input Data & Import', icon: FilePlus2 },
      { id: 'graph', label: 'Ontology & Flow Graph', icon: GitBranch },
      { id: 'ai-analyst', label: 'AI Research & Ask', icon: Sparkles },
      { id: 'blueprint', label: 'Blueprint & Workflow', icon: Workflow },
      { id: 'synthetic-data', label: 'Stress & Synthetic Lab', icon: FlaskConical },
    ],
  },
  {
    label: 'Finance & Operations (01–09)',
    items: [
      { id: 'financial', label: '01. General Ledger & P&L', icon: BookOpen },
      { id: 'cost', label: '02. Cost Intelligence', icon: Activity },
      { id: 'budget', label: '03. Budget Control', icon: Wallet },
      { id: 'procurement', label: '04. Procurement & PO', icon: ShoppingCart },
      { id: 'fixed-assets', label: '05. Fixed Assets', icon: Cpu },
      { id: 'leases', label: '06. Lease PSAK 116', icon: FileSpreadsheet },
      { id: 'treasury', label: '07. Treasury & Kas', icon: Landmark },
      { id: 'tax', label: '08. Tax Compliance (ID)', icon: Receipt },
      { id: 'risk', label: '09. Enterprise Risk', icon: ShieldAlert },
    ],
  },
  {
    label: 'Economic Intelligence',
    items: [
      { id: 'econ-overview', label: 'Macro Overview', icon: Globe2 },
      { id: 'econ-monetary-fx', label: 'Monetary, CPI & FX', icon: DollarSign },
      { id: 'econ-commodity-trade', label: 'Commodity & Labor', icon: PackageSearch },
      { id: 'econ-industry-regional', label: 'Industry & Regional', icon: Factory },
      { id: 'econ-demographic-regional', label: 'Demographic & Spatial', icon: Globe2 },
      { id: 'econ-lab-sim', label: 'Econometrics & Sim', icon: LineChart },
      { id: 'econ-impact-market', label: 'Business Impact', icon: Link2 },
      { id: 'econ-transmission-map', label: 'Transmission Map', icon: GitBranch },
      { id: 'econ-scenario-lab', label: 'Scenario Lab', icon: FlaskConical },
      { id: 'econ-sensitivity-matrix', label: 'Sensitivity Matrix', icon: Grid3x3 },
      { id: 'econ-ontology-graph', label: 'Knowledge Graph', icon: Network },
      { id: 'econ-research-center', label: 'Research & Knowledge', icon: BookOpen },
      { id: 'econ-investment-executive', label: 'Investment & Executive', icon: Landmark },
      { id: 'econ-connectors', label: 'Econ Data & Sync', icon: Database },
    ],
  },
  {
    label: 'Governance & System',
    items: [
      { id: 'data-foundation', label: 'Data Foundation', icon: Database },
      { id: 'calculations', label: 'Rules & Formula Suite', icon: Calculator },
      { id: 'workflows', label: 'Approvals (SoD)', icon: CheckSquare },
      { id: 'audit', label: 'Audit Trail', icon: Scale },
      { id: 'settings', label: 'Pengaturan & Tokens', icon: Settings },
    ],
  },
];

const DENSITY_LABELS: Record<UiDensity, string> = {
  compact: 'Compact',
  comfortable: 'Normal',
  spacious: 'Spacious',
};

export default function App() {
  const [activeCenter, setActiveCenter] = useState<CenterId>('executive');
  const [entityId, setEntityId] = useState<string>('ALL');
  const [role, setRole] = useState<PersonaRole>('CFO');
  const [currency, setCurrency] = useState<'IDR' | 'USD'>('IDR');
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('eios-theme');
      if (saved === 'light') return false;
      if (saved === 'dark') return true;
    }
    return true;
  });
  const [density, setDensity] = useState<UiDensity>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('eios-density') as UiDensity | null;
      if (saved === 'compact' || saved === 'comfortable' || saved === 'spacious') {
        return saved;
      }
    }
    return 'comfortable';
  });
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);

  const [authStatus, setAuthStatus] = useState<AuthStatusData | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [defaultsApplied, setDefaultsApplied] = useState(false);

  const [contextData, setContextData] = useState<GlobalContextData>({
    entities: [],
    departments: [],
    costCenters: [],
    periods: [],
    exchangeRates: [],
    coaAccounts: [],
    workspaceMode: 'clean',
    searchResults: [],
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<GlobalContextData['searchResults']>([]);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
      localStorage.setItem('eios-theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('eios-theme', 'light');
    }
  }, [darkMode]);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.density = density;
    localStorage.setItem('eios-density', density);
  }, [density]);

  const fetchAuthStatus = useCallback(async () => {
    try {
      const status = await apiRequest<AuthStatusData>('/auth/status', {
        suppressAuthRedirect: true,
      });
      setAuthStatus(status);
      if (!defaultsApplied) {
        if (status.defaultCurrency === 'USD' || status.defaultCurrency === 'IDR') {
          setCurrency(status.defaultCurrency);
        }
        if (PERSONA_ROLES.includes(status.defaultRole as PersonaRole)) {
          setRole(status.defaultRole as PersonaRole);
        }
        setDefaultsApplied(true);
      }
    } catch {
      setAuthStatus({
        pinEnabled: false,
        authenticated: true,
        isDefaultPin: false,
        pinLength: 6,
        autoLockMinutes: 0,
        maxFailedAttempts: 5,
        lockRemainingSeconds: 0,
        appTitle: 'EIOS Platform',
        appSubtitle: 'Enterprise Intelligence OS',
        defaultCurrency: 'IDR',
        defaultRole: 'CFO',
        desktopMode: false,
      });
    } finally {
      setAuthChecked(true);
    }
  }, [defaultsApplied]);

  useEffect(() => {
    fetchAuthStatus();
  }, [fetchAuthStatus]);

  useEffect(() => {
    setAuthLockedListener(() => {
      setAuthStatus((prev) => (prev ? { ...prev, authenticated: false } : prev));
    });
    return () => setAuthLockedListener(null);
  }, []);

  const isUnlocked = Boolean(authStatus && (!authStatus.pinEnabled || authStatus.authenticated));

  // Global Ctrl+K / Cmd+K shortcut for Command Palette
  useEffect(() => {
    if (!isUnlocked) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isUnlocked]);

  const handleLockApp = useCallback(async () => {
    try {
      await apiRequest('/auth/logout', {
        method: 'POST',
        role,
        suppressAuthRedirect: true,
      });
    } catch {
      // Force local lock even if request fails
    }
    setCommandOpen(false);
    setAuthStatus((prev) => (prev ? { ...prev, authenticated: false } : prev));
  }, [role]);

  // Client-side inactivity auto-lock timer
  useEffect(() => {
    if (!authStatus?.pinEnabled || !authStatus.authenticated || !authStatus.autoLockMinutes) {
      return;
    }
    const timeoutMs = authStatus.autoLockMinutes * 60_000;
    let timer = window.setTimeout(() => {
      handleLockApp();
    }, timeoutMs);

    const resetTimer = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        handleLockApp();
      }, timeoutMs);
    };

    const events: Array<keyof WindowEventMap> = ['pointerdown', 'keydown', 'scroll'];
    for (const evt of events) {
      window.addEventListener(evt, resetTimer, { passive: true });
    }
    return () => {
      window.clearTimeout(timer);
      for (const evt of events) {
        window.removeEventListener(evt, resetTimer);
      }
    };
  }, [authStatus?.pinEnabled, authStatus?.authenticated, authStatus?.autoLockMinutes, handleLockApp]);

  const refreshContext = useCallback(async () => {
    if (!isUnlocked) return;
    try {
      const res = await apiRequest<GlobalContextData>('/context', { role });
      setContextData(res);
    } catch {
      // Ignore context fetch errors on initial mount
    }
  }, [role, isUnlocked]);

  useEffect(() => {
    if (isUnlocked) {
      refreshContext();
    }
  }, [refreshContext, isUnlocked]);

  useEffect(() => {
    if (!isUnlocked) return;
    const q = searchQuery.trim();
    if (q.length < 2) {
      setSearchResults([]);
      return;
    }
    const timer = setTimeout(() => {
      apiRequest<GlobalContextData>(`/context?q=${encodeURIComponent(q)}`, { role })
        .then((res) => setSearchResults(res.searchResults || []))
        .catch(() => setSearchResults([]));
    }, 180);
    return () => clearTimeout(timer);
  }, [searchQuery, role, isUnlocked]);

  const flatCommandItems = useMemo<CommandNavItem[]>(
    () =>
      NAV_GROUPS.flatMap((g) =>
        g.items.map((item) => ({
          id: item.id,
          label: item.label,
          group: g.label,
          icon: item.icon,
        }))
      ),
    []
  );

  if (!authChecked) {
    return (
      <div className="eios-canvas min-h-screen flex items-center justify-center text-xs" style={{ color: 'var(--text-muted)' }}>
        Memeriksa status keamanan aplikasi...
      </div>
    );
  }

  if (authStatus && authStatus.pinEnabled && !authStatus.authenticated) {
    return (
      <PinLoginScreen
        authStatus={authStatus}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((prev) => !prev)}
        onUnlocked={async () => {
          await fetchAuthStatus();
        }}
      />
    );
  }

  const usdRate = contextData.exchangeRates.find((r) => r.from_currency === 'USD')?.rate ?? 15850;
  const activePeriod = contextData.periods.find((p) => !p.is_locked)?.period_code || contextData.periods[0]?.period_code || '2026-12';
  const holdingName =
    contextData.entities.find((e) => e.entity_type === 'HOLDING')?.name ||
    contextData.entities[0]?.name ||
    'Workspace Bersih';

  function navigateTo(center: CenterId) {
    setActiveCenter(center);
    setMobileMenuOpen(false);
    setSearchQuery('');
    setSearchResults([]);
  }

  function cycleDensity() {
    setDensity((prev) => (prev === 'compact' ? 'comfortable' : prev === 'comfortable' ? 'spacious' : 'compact'));
  }

  const renderSidebar = (collapsed: boolean) => (
    <div className="flex flex-col h-full">
      {/* Brand Header */}
      <div
        className={`px-3 py-3 border-b flex items-center ${collapsed ? 'justify-center' : 'justify-between gap-2'}`}
        style={{ borderColor: 'var(--border-hairline)' }}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className="w-7 h-7 rounded-lg text-white flex items-center justify-center shrink-0"
            style={{ backgroundColor: 'var(--brand-primary)' }}
          >
            <Layers className="w-4 h-4" aria-hidden="true" />
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <div className="text-xs font-bold tracking-tight truncate" style={{ color: 'var(--text-primary)' }}>
                {authStatus?.appTitle || 'EIOS Platform'}
              </div>
              <div className="text-[10px] truncate" style={{ color: 'var(--text-muted)' }}>
                {holdingName}
              </div>
            </div>
          )}
        </div>
        {!collapsed && (
          <button
            type="button"
            onClick={() => setSidebarCollapsed(true)}
            className="hidden lg:inline-flex eios-focus p-1 rounded-md"
            style={{ color: 'var(--text-muted)' }}
            aria-label="Ciutkan sidebar"
            title="Ciutkan sidebar"
          >
            <PanelLeftClose className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Navigation Groups */}
      <nav className="flex-1 overflow-y-auto px-2 py-3 space-y-4" aria-label="Navigasi utama">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            {!collapsed && (
              <div
                className="px-2.5 mb-1.5 text-[10px] font-semibold uppercase tracking-[0.06em]"
                style={{ color: 'var(--text-muted)' }}
              >
                {group.label}
              </div>
            )}
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = activeCenter === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigateTo(item.id)}
                    title={collapsed ? `${item.label} (${group.label})` : undefined}
                    aria-current={active ? 'page' : undefined}
                    className={`eios-focus relative w-full flex items-center ${
                      collapsed ? 'justify-center px-2 py-2' : 'gap-2.5 px-2.5 py-1.5'
                    } rounded-md text-xs font-medium transition-colors whitespace-nowrap`}
                    style={{
                      backgroundColor: active ? 'var(--surface-selected)' : 'transparent',
                      color: active ? 'var(--brand-primary)' : 'var(--text-secondary)',
                    }}
                  >
                    {active && !collapsed && (
                      <span
                        className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r"
                        style={{ backgroundColor: 'var(--brand-primary)' }}
                        aria-hidden="true"
                      />
                    )}
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom Institutional System Status Footer */}
      <div
        className="px-2.5 py-2.5 border-t text-[10.5px]"
        style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--surface-subtle)' }}
      >
        {collapsed ? (
          <button
            type="button"
            onClick={() => setSidebarCollapsed(false)}
            className="eios-focus w-full flex items-center justify-center p-1.5 rounded-md"
            style={{ color: 'var(--text-muted)' }}
            aria-label="Perluas sidebar"
            title="Perluas sidebar"
          >
            <PanelLeftOpen className="w-4 h-4" aria-hidden="true" />
          </button>
        ) : (
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-mono truncate" style={{ color: 'var(--text-muted)' }}>
              <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: 'var(--fin-profit)' }} aria-hidden="true" />
              SQLite WAL
            </span>
            <span
              className="inline-flex items-center gap-1 font-medium shrink-0"
              style={{ color: authStatus?.pinEnabled ? 'var(--fin-profit)' : 'var(--fin-warning)' }}
            >
              <ShieldCheck className="w-3 h-3" aria-hidden="true" />
              {authStatus?.pinEnabled ? 'PIN Aktif' : 'PIN Off'}
            </span>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="eios-canvas min-h-screen flex">
      {/* Desktop Sidebar Rail */}
      <aside
        className={`hidden lg:block shrink-0 border-r eios-sidebar sticky top-0 h-screen transition-[width] duration-200 ${
          sidebarCollapsed ? 'w-14' : 'w-60'
        }`}
      >
        {renderSidebar(sidebarCollapsed)}
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-64 eios-sidebar border-r h-full flex flex-col">
            <div
              className="flex justify-end p-1.5 border-b"
              style={{ borderColor: 'var(--border-hairline)' }}
            >
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="eios-focus p-1.5 rounded"
                style={{ color: 'var(--text-muted)' }}
                aria-label="Tutup menu"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <div className="flex-1 min-h-0">{renderSidebar(false)}</div>
          </div>
          <div className="flex-1 bg-slate-950/60 backdrop-blur-xs" onClick={() => setMobileMenuOpen(false)} />
        </div>
      )}

      {/* Main Executive Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Utility Bar */}
        <header className="eios-header sticky top-0 z-30 border-b backdrop-blur px-4 py-2 flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden eios-focus p-1.5 rounded-md border"
              style={{ borderColor: 'var(--border-default)', color: 'var(--text-secondary)' }}
              aria-label="Buka navigasi"
            >
              <Menu className="w-4 h-4" aria-hidden="true" />
            </button>

            {/* Global Ontology Search */}
            <div className="relative flex-1 max-w-xs sm:max-w-sm">
              <Search
                className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                style={{ color: 'var(--text-muted)' }}
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari entitas, aset, budget, risiko..."
                aria-label="Pencarian cepat ontologi"
                className="eios-field w-full pl-8 pr-2.5 py-1.5 text-xs rounded-md border"
                style={{
                  borderColor: 'var(--border-default)',
                  backgroundColor: 'var(--surface-subtle)',
                  color: 'var(--text-primary)',
                }}
              />
              {searchResults.length > 0 && (
                <div
                  className="absolute left-0 right-0 mt-1.5 rounded-lg border shadow-xl z-40 divide-y max-h-72 overflow-y-auto"
                  style={{
                    backgroundColor: 'var(--surface-elevated)',
                    borderColor: 'var(--border-strong)',
                  }}
                >
                  {searchResults.map((res) => (
                    <button
                      key={`${res.type}-${res.id}`}
                      type="button"
                      onClick={() => navigateTo(res.domain)}
                      className="w-full text-left px-3 py-2 text-xs flex items-center justify-between gap-2 hover:opacity-90"
                      style={{ borderColor: 'var(--border-hairline)' }}
                    >
                      <div className="min-w-0">
                        <div className="font-semibold truncate" style={{ color: 'var(--text-primary)' }}>
                          {res.label}
                        </div>
                        <div className="font-mono text-[10.5px]" style={{ color: 'var(--text-muted)' }}>
                          {res.type} · {res.code}
                        </div>
                      </div>
                      <span className="text-[11px] font-semibold shrink-0" style={{ color: 'var(--brand-primary)' }}>
                        Buka
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Command Palette Trigger */}
            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              className="hidden md:inline-flex eios-focus items-center gap-1.5 px-2.5 py-1.5 rounded-md border text-[11px] font-medium whitespace-nowrap"
              style={{
                borderColor: 'var(--border-default)',
                backgroundColor: 'var(--surface-subtle)',
                color: 'var(--text-muted)',
              }}
              title="Buka Command Palette (Ctrl+K)"
            >
              <Command className="w-3 h-3" aria-hidden="true" />
              <span>Navigasi</span>
              <kbd
                className="font-mono text-[10px] px-1 py-0.2 rounded border"
                style={{ borderColor: 'var(--border-default)', color: 'var(--text-secondary)' }}
              >
                Ctrl K
              </kbd>
            </button>
          </div>

          {/* Right Context Controls */}
          <div className="flex items-center gap-1.5 shrink-0">
            <div
              className="hidden xl:flex items-center gap-1.5 border rounded-md px-2 py-1"
              style={{ borderColor: 'var(--border-default)', backgroundColor: 'var(--surface-subtle)' }}
            >
              <Building2 className="w-3.5 h-3.5" style={{ color: 'var(--text-muted)' }} aria-hidden="true" />
              <select
                value={entityId}
                onChange={(e) => setEntityId(e.target.value)}
                aria-label="Pilih Entitas Hukum"
                className="bg-transparent text-xs font-medium focus:outline-none max-w-[155px]"
                style={{ color: 'var(--text-primary)' }}
              >
                <option value="ALL" className="dark:bg-[#111826]">Semua Entitas</option>
                {contextData.entities.map((ent) => (
                  <option key={ent.id} value={ent.id} className="dark:bg-[#111826]">
                    {ent.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Segmented Currency Switcher */}
            <div
              className="inline-flex rounded-md border p-0.5"
              role="group"
              aria-label="Mata uang tampilan"
              style={{ borderColor: 'var(--border-default)', backgroundColor: 'var(--surface-subtle)' }}
            >
              {(['IDR', 'USD'] as const).map((cur) => (
                <button
                  key={cur}
                  type="button"
                  onClick={() => setCurrency(cur)}
                  aria-pressed={currency === cur}
                  className="eios-focus px-2 py-0.5 rounded text-[11px] font-mono font-semibold transition-colors"
                  style={{
                    backgroundColor: currency === cur ? 'var(--brand-primary)' : 'transparent',
                    color: currency === cur ? '#FFFFFF' : 'var(--text-muted)',
                  }}
                >
                  {cur}
                </button>
              ))}
            </div>

            <select
              value={role}
              onChange={(e) => setRole(e.target.value as PersonaRole)}
              aria-label="Konteks Peran Aktif"
              className="eios-field rounded-md border px-2 py-1 text-xs font-medium max-w-[115px]"
              style={{
                borderColor: 'var(--border-default)',
                backgroundColor: 'var(--surface-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              {PERSONA_ROLES.map((r) => (
                <option key={r} value={r} className="dark:bg-[#111826]">
                  {r}
                </option>
              ))}
            </select>

            {/* Density Cycle Toggle */}
            <button
              type="button"
              onClick={cycleDensity}
              className="hidden 2xl:inline-flex eios-focus items-center gap-1 px-2 py-1 rounded-md border text-xs font-medium whitespace-nowrap"
              style={{
                borderColor: 'var(--border-default)',
                backgroundColor: 'var(--surface-subtle)',
                color: 'var(--text-secondary)',
              }}
              title="Ubah kerapatan tampilan (Compact / Normal / Spacious)"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{DENSITY_LABELS[density]}</span>
            </button>

            <button
              type="button"
              onClick={() => setDarkMode(!darkMode)}
              className="eios-focus inline-flex items-center gap-1 px-2 py-1 rounded-md border text-xs font-medium whitespace-nowrap"
              style={{
                borderColor: 'var(--border-default)',
                backgroundColor: 'var(--surface-subtle)',
                color: 'var(--text-secondary)',
              }}
              aria-label={darkMode ? 'Aktifkan Light Mode' : 'Aktifkan Dark Mode'}
            >
              {darkMode ? (
                <Sun className="w-3.5 h-3.5" style={{ color: 'var(--brand-gold)' }} aria-hidden="true" />
              ) : (
                <Moon className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">{darkMode ? 'Ivory' : 'Obsidian'}</span>
            </button>

            <button
              type="button"
              onClick={() => navigateTo('settings')}
              className="eios-focus inline-flex items-center gap-1 px-2 py-1 rounded-md border text-xs font-medium whitespace-nowrap transition-colors"
              style={{
                borderColor: activeCenter === 'settings' ? 'var(--brand-primary)' : 'var(--border-default)',
                backgroundColor: activeCenter === 'settings' ? 'var(--surface-selected)' : 'var(--surface-subtle)',
                color: activeCenter === 'settings' ? 'var(--brand-primary)' : 'var(--text-secondary)',
              }}
              aria-label="Pengaturan Aplikasi, PIN & Design Tokens"
              title="Pengaturan Aplikasi, PIN & Design Tokens"
            >
              <Settings className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden xl:inline">Pengaturan</span>
            </button>

            {authStatus?.pinEnabled && (
              <button
                type="button"
                onClick={handleLockApp}
                className="eios-focus inline-flex items-center gap-1 px-2 py-1 rounded-md border text-xs font-medium whitespace-nowrap transition-colors"
                style={{
                  borderColor: 'var(--border-default)',
                  backgroundColor: 'var(--surface-subtle)',
                  color: 'var(--text-secondary)',
                }}
                aria-label="Kunci Aplikasi (PIN)"
                title="Kunci Aplikasi (PIN)"
              >
                <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Kunci</span>
              </button>
            )}
          </div>
        </header>

        {/* Executive Context & FX Ribbon */}
        <div
          className="px-4 py-1.5 border-b flex flex-wrap items-center justify-between gap-2 text-[11px]"
          style={{
            backgroundColor: 'var(--surface-subtle)',
            borderColor: 'var(--border-hairline)',
            color: 'var(--text-muted)',
          }}
        >
          <div className="flex flex-wrap items-center gap-3 font-mono">
            <span>
              PERIODE <strong style={{ color: 'var(--text-primary)' }}>{activePeriod}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              USD/IDR <strong style={{ color: 'var(--brand-gold)' }}>Rp {usdRate.toLocaleString('id-ID')}</strong>
            </span>
            <span aria-hidden="true" className="hidden sm:inline">·</span>
            <span className="hidden sm:inline">
              ENTITAS <strong style={{ color: 'var(--text-primary)' }}>{contextData.entities.length}</strong>
            </span>
          </div>

          <div className="flex items-center gap-3">
            {authStatus?.pinEnabled && authStatus.isDefaultPin && activeCenter !== 'settings' && (
              <button
                type="button"
                onClick={() => navigateTo('settings')}
                className="inline-flex items-center gap-1 font-semibold underline hover:opacity-80"
                style={{ color: 'var(--brand-primary)' }}
              >
                <KeyRound className="w-3 h-3" aria-hidden="true" />
                PIN masih default (123456) — Ubah di Pengaturan
              </button>
            )}
            <span className="hidden md:inline font-mono text-[10.5px]">
              MODE: <strong style={{ color: 'var(--text-secondary)' }}>{contextData.workspaceMode.toUpperCase()}</strong>
            </span>
          </div>
        </div>

        {/* Conditional Synthetic Data Isolation Notice */}
        {(contextData.syntheticRecordCount || 0) > 0 && (
          <div
            className="border-b px-4 py-1 flex items-center justify-between gap-2 text-[11px]"
            style={{
              backgroundColor: 'var(--fin-warning-bg)',
              borderColor: 'color-mix(in srgb, var(--fin-warning) 30%, transparent)',
              color: 'var(--fin-warning)',
            }}
          >
            <div className="flex items-center gap-1.5 truncate">
              <FlaskConical className="w-3 h-3 shrink-0" aria-hidden="true" />
              <span className="font-mono font-semibold">DATA SIMULASI</span>
              <span className="hidden sm:inline font-mono">
                · {(contextData.syntheticRecordCount || 0).toLocaleString('id-ID')} record (
                {contextData.activeSyntheticScenario || 'BASE_CASE'})
              </span>
            </div>
            <button
              type="button"
              onClick={() => navigateTo('synthetic-data')}
              className="text-[11px] font-semibold underline hover:opacity-80 whitespace-nowrap shrink-0"
            >
              Kelola / Reset
            </button>
          </div>
        )}

        {/* Main Workspace */}
        <main className="flex-1 p-3.5 sm:p-5 max-w-[1640px] w-full mx-auto">
          {activeCenter === 'executive' && (
            <ExecutiveIntelligenceCenter
              entityId={entityId}
              onSelectEntity={setEntityId}
              role={role}
              currency={currency}
              usdRate={usdRate}
              onNavigate={navigateTo}
              onRefreshContext={refreshContext}
            />
          )}
          {activeCenter === 'data-input' && (
            <DataInputCenter
              contextData={contextData}
              selectedEntityId={entityId}
              role={role}
              currency={currency}
              usdRate={usdRate}
              onRefreshContext={refreshContext}
              onNavigate={navigateTo}
            />
          )}
          {activeCenter === 'synthetic-data' && (
            <SyntheticDataCenter
              contextData={contextData}
              entityId={entityId}
              role={role}
              currency={currency}
              usdRate={usdRate}
              onRefreshContext={refreshContext}
            />
          )}
          {activeCenter === 'graph' && (
            <OntologyGraphExplorer entityId={entityId} role={role} onNavigate={navigateTo} />
          )}
          {activeCenter === 'ai-analyst' && <AiExecutiveAnalyst entityId={entityId} role={role} />}
          {activeCenter === 'blueprint' && <FrameworkAndWorkflowsView onNavigate={navigateTo} />}
          {activeCenter === 'econ-overview' && <EconomicOverviewCenter entityId={entityId} role={role} onNavigate={navigateTo} />}
          {activeCenter === 'econ-monetary-fx' && <MonetaryInflationFxCenter entityId={entityId} role={role} onNavigate={navigateTo} />}
          {activeCenter === 'econ-commodity-trade' && <CommodityTradeLaborCenter entityId={entityId} role={role} onNavigate={navigateTo} />}
          {activeCenter === 'econ-industry-regional' && <IndustryAndRegionalCenter role={role} onNavigate={navigateTo} />}
          {activeCenter === 'econ-demographic-regional' && (
            <DemographicRegionalCenter role={role} onNavigate={navigateTo} />
          )}
          {activeCenter === 'econ-lab-sim' && <EconometricAndScenarioLab entityId={entityId} role={role} />}
          {activeCenter === 'econ-impact-market' && <BusinessImpactMarketCenter entityId={entityId} role={role} onNavigate={navigateTo} />}
          {activeCenter === 'econ-transmission-map' && <MacroTransmissionMapCenter entityId={entityId} role={role} />}
          {activeCenter === 'econ-scenario-lab' && <EconomicScenarioLabCenter entityId={entityId} role={role} />}
          {activeCenter === 'econ-sensitivity-matrix' && <EconomicSensitivityMatrixCenter entityId={entityId} role={role} />}
          {activeCenter === 'econ-ontology-graph' && (
            <EconomicOntologyGraphCenter entityId={entityId} role={role} onNavigate={navigateTo} />
          )}
          {activeCenter === 'econ-research-center' && (
            <EconomicKnowledgeCenter entityId={entityId} role={role} onNavigate={navigateTo} />
          )}
          {activeCenter === 'econ-investment-executive' && (
            <InvestmentDecisionCenter entityId={entityId} role={role} currency={currency} usdRate={usdRate} />
          )}
          {activeCenter === 'econ-connectors' && <EconomicConnectorsCenter role={role} />}
          {activeCenter === 'financial' && (
            <FinancialControlCenter
              entityId={entityId}
              entities={contextData.entities}
              role={role}
              currency={currency}
              usdRate={usdRate}
            />
          )}
          {activeCenter === 'cost' && (
            <CostIntelligenceCenter entityId={entityId} role={role} currency={currency} usdRate={usdRate} />
          )}
          {activeCenter === 'budget' && (
            <BudgetManagementCenter entityId={entityId} role={role} currency={currency} usdRate={usdRate} />
          )}
          {activeCenter === 'procurement' && (
            <ProcurementControlCenter entityId={entityId} role={role} currency={currency} usdRate={usdRate} />
          )}
          {activeCenter === 'fixed-assets' && (
            <FixedAssetCenter entityId={entityId} role={role} currency={currency} usdRate={usdRate} />
          )}
          {activeCenter === 'leases' && (
            <LeaseAccountingCenter entityId={entityId} role={role} currency={currency} usdRate={usdRate} />
          )}
          {activeCenter === 'treasury' && (
            <TreasuryLiquidityCenter entityId={entityId} role={role} currency={currency} usdRate={usdRate} />
          )}
          {activeCenter === 'tax' && (
            <TaxComplianceCenter entityId={entityId} role={role} currency={currency} usdRate={usdRate} />
          )}
          {activeCenter === 'risk' && (
            <EnterpriseRiskCenter entityId={entityId} role={role} currency={currency} usdRate={usdRate} />
          )}
          {(activeCenter === 'data-foundation' ||
            activeCenter === 'calculations' ||
            activeCenter === 'workflows' ||
            activeCenter === 'audit') && (
            <PlatformGovernanceView role={role} currency={currency} usdRate={usdRate} mode={activeCenter} />
          )}
          {activeCenter === 'settings' && (
            <AppSettingsCenter
              role={role}
              darkMode={darkMode}
              onToggleDarkMode={() => setDarkMode((prev) => !prev)}
              density={density}
              onChangeDensity={setDensity}
              onLockNow={handleLockApp}
              onSettingsUpdated={fetchAuthStatus}
              onApplyDefaults={({ currency: nextCurrency, role: nextRole }) => {
                if (nextCurrency) setCurrency(nextCurrency);
                if (nextRole) setRole(nextRole);
              }}
            />
          )}
        </main>
      </div>

      {/* Native <dialog> Executive Command Palette (Ctrl+K) */}
      <CommandPalette
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        navItems={flatCommandItems}
        onNavigate={navigateTo}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((prev) => !prev)}
        currency={currency}
        onChangeCurrency={setCurrency}
        density={density}
        onChangeDensity={setDensity}
        pinEnabled={Boolean(authStatus?.pinEnabled)}
        onLockNow={handleLockApp}
      />
    </div>
  );
}
