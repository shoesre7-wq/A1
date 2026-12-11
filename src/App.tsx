import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
import { runViewTransition } from './lib/topLayer';
import { AuthStatusData, CenterId, GlobalContextData, PERSONA_ROLES, PersonaRole } from './types/eios';
import { UiDensity } from './design/tokens';
import { PinLoginScreen } from './components/auth/PinLoginScreen';
import { CommandPalette, CommandNavItem } from './components/layout/CommandPalette';
import { UnifiedModuleHub } from './components/ui/UnifiedModuleHub';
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

/**
 * Consolidated 20-module executive navigation (reduced from 34 overlapping entries).
 * All legacy CenterId targets automatically resolve to their consolidated module + exact sub-tab.
 */
const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Executive & Intelligence Hub',
    items: [
      { id: 'executive', label: 'Executive & Investment', icon: BarChart3 },
      { id: 'data-input', label: 'Data Hub & Connectors', icon: Database },
      { id: 'graph', label: 'Ontology & Knowledge Graph', icon: Network },
      { id: 'ai-analyst', label: 'AI Analyst & Research', icon: Sparkles },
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
    label: 'Economic & Simulation Suite',
    items: [
      { id: 'econ-overview', label: 'Macro, Monetary & Trade', icon: Globe2 },
      { id: 'econ-industry-regional', label: 'Industry, Regional & Spatial', icon: Factory },
      { id: 'econ-transmission-map', label: 'Transmission & Impact', icon: Link2 },
      { id: 'econ-scenario-lab', label: 'Simulation & Stress Lab', icon: FlaskConical },
    ],
  },
  {
    label: 'Governance, Flow & System',
    items: [
      { id: 'blueprint', label: 'Alur Logis & Panduan', icon: Workflow },
      { id: 'workflows', label: 'Governance, Rules & Audit', icon: CheckSquare },
      { id: 'settings', label: 'Pengaturan, PIN & Tokens', icon: Settings },
    ],
  },
];

function resolveConsolidatedRoute(target: CenterId): { primary: CenterId; subTab?: string } {
  switch (target) {
    case 'executive':
      return { primary: 'executive', subTab: 'overview' };
    case 'econ-investment-executive':
      return { primary: 'executive', subTab: 'investment' };
    case 'data-input':
      return { primary: 'data-input', subTab: 'input' };
    case 'econ-connectors':
      return { primary: 'data-input', subTab: 'connectors' };
    case 'data-foundation':
      return { primary: 'data-input', subTab: 'foundation' };
    case 'graph':
      return { primary: 'graph', subTab: 'enterprise' };
    case 'econ-ontology-graph':
      return { primary: 'graph', subTab: 'economic' };
    case 'ai-analyst':
      return { primary: 'ai-analyst', subTab: 'copilot' };
    case 'econ-research-center':
      return { primary: 'ai-analyst', subTab: 'library' };
    case 'econ-overview':
      return { primary: 'econ-overview', subTab: 'macro' };
    case 'econ-monetary-fx':
      return { primary: 'econ-overview', subTab: 'monetary' };
    case 'econ-commodity-trade':
      return { primary: 'econ-overview', subTab: 'commodity' };
    case 'econ-industry-regional':
      return { primary: 'econ-industry-regional', subTab: 'industry' };
    case 'econ-demographic-regional':
      return { primary: 'econ-industry-regional', subTab: 'demographic' };
    case 'econ-transmission-map':
      return { primary: 'econ-transmission-map', subTab: 'map' };
    case 'econ-impact-market':
      return { primary: 'econ-transmission-map', subTab: 'impact' };
    case 'econ-scenario-lab':
      return { primary: 'econ-scenario-lab', subTab: 'scenario' };
    case 'econ-sensitivity-matrix':
      return { primary: 'econ-scenario-lab', subTab: 'sensitivity' };
    case 'econ-lab-sim':
      return { primary: 'econ-scenario-lab', subTab: 'econometrics' };
    case 'synthetic-data':
      return { primary: 'econ-scenario-lab', subTab: 'synthetic' };
    case 'workflows':
      return { primary: 'workflows', subTab: 'approvals' };
    case 'calculations':
      return { primary: 'workflows', subTab: 'rules' };
    case 'audit':
      return { primary: 'workflows', subTab: 'audit' };
    default:
      return { primary: target };
  }
}

const DENSITY_LABELS: Record<UiDensity, string> = {
  compact: 'Compact',
  comfortable: 'Normal',
  spacious: 'Spacious',
};

export default function App() {
  const [activeCenter, setActiveCenter] = useState<CenterId>('executive');
  const [subTabs, setSubTabs] = useState<Record<string, string>>({
    executive: 'overview',
    'data-input': 'input',
    graph: 'enterprise',
    'ai-analyst': 'copilot',
    'econ-overview': 'macro',
    'econ-industry-regional': 'industry',
    'econ-transmission-map': 'map',
    'econ-scenario-lab': 'scenario',
    workflows: 'approvals',
  });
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

  const mainRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
      root.dataset.theme = 'dark';
      localStorage.setItem('eios-theme', 'dark');
    } else {
      root.classList.remove('dark');
      root.dataset.theme = 'light';
      localStorage.setItem('eios-theme', 'light');
    }
  }, [darkMode]);

  const toggleDarkMode = useCallback(() => {
    runViewTransition(() => {
      setDarkMode((prev) => !prev);
    });
  }, []);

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

  const activeNavMeta = useMemo(
    () => flatCommandItems.find((item) => item.id === activeCenter),
    [flatCommandItems, activeCenter]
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
        onToggleDarkMode={toggleDarkMode}
        onUnlocked={async () => {
          await fetchAuthStatus();
        }}
      />
    );
  }

  const usdRate = contextData.exchangeRates.find((r) => r.from_currency === 'USD')?.rate ?? 15850;
  const activePeriod =
    contextData.periods.find((p) => !p.is_locked)?.period_code || contextData.periods[0]?.period_code || '2026-12';
  const holdingName =
    contextData.entities.find((e) => e.entity_type === 'HOLDING')?.name ||
    contextData.entities[0]?.name ||
    'Workspace Bersih';

  function navigateTo(center: CenterId) {
    const resolved = resolveConsolidatedRoute(center);
    const changed = resolved.primary !== activeCenter;
    runViewTransition(
      () => {
        setActiveCenter(resolved.primary);
        if (resolved.subTab) {
          setSubTabs((prev) => ({ ...prev, [resolved.primary]: resolved.subTab! }));
        }
        setMobileMenuOpen(false);
        setSearchQuery('');
        setSearchResults([]);
      },
      changed
        ? () => {
            mainRef.current?.focus({ preventScroll: true });
          }
        : undefined
    );
  }

  function setModuleSubTab(moduleKey: string, tabId: string) {
    runViewTransition(() => {
      setSubTabs((prev) => ({ ...prev, [moduleKey]: tabId }));
    });
  }

  function cycleDensity() {
    setDensity((prev) => (prev === 'compact' ? 'comfortable' : prev === 'comfortable' ? 'spacious' : 'compact'));
  }

  const renderSidebar = (collapsed: boolean) => (
    <div className="flex flex-col h-full">
      <div
        className={`px-3 py-3 border-b flex items-center ${collapsed ? 'justify-center' : 'justify-between gap-2'}`}
        style={{ borderColor: 'var(--border-hairline)' }}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className="w-8 h-8 rounded-lg text-white flex items-center justify-center shrink-0"
            style={{
              background: 'linear-gradient(135deg var(--in-oklab), var(--brand-primary), var(--brand-primary-hover))',
              boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.22)',
            }}
          >
            <Layers className="w-4 h-4" aria-hidden="true" />
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-display text-xs font-bold tracking-tight truncate" style={{ color: 'var(--text-primary)' }}>
                  {authStatus?.appTitle || 'EIOS Platform'}
                </span>
                <span
                  className="text-[9px] font-mono font-bold px-1 py-0.5 rounded border shrink-0"
                  style={{
                    borderColor: 'color-mix(in oklab, var(--brand-gold) 40%, transparent)',
                    backgroundColor: 'var(--brand-gold-soft)',
                    color: 'var(--brand-gold)',
                  }}
                >
                  v3
                </span>
              </div>
              <div className="text-[10.5px] truncate" style={{ color: 'var(--text-muted)' }}>
                {holdingName}
              </div>
            </div>
          )}
        </div>
        {!collapsed && (
          <button
            type="button"
            onClick={() => setSidebarCollapsed(true)}
            className="hidden lg:inline-flex eios-focus p-1.5 rounded-md transition-colors hover:opacity-80"
            style={{ color: 'var(--text-muted)' }}
            aria-label="Ciutkan sidebar"
            title="Ciutkan sidebar"
          >
            <PanelLeftClose className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto px-2 py-3 space-y-4 eios-scroll-shadows" aria-label="Navigasi utama">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            {!collapsed && (
              <div
                className="px-2.5 mb-1.5 text-[10px] font-bold uppercase tracking-[0.07em]"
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
                    className={`eios-nav-item eios-focus ${
                      collapsed ? 'justify-center px-2 py-2' : 'gap-2.5 px-2.5 py-1.5'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div
        className="px-3 py-2.5 border-t text-[10.5px]"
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
              className="inline-flex items-center gap-1 font-semibold shrink-0"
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
      <aside
        className={`hidden lg:block shrink-0 border-r eios-sidebar sticky top-0 h-screen transition-[width] duration-200 ${
          sidebarCollapsed ? 'w-14' : 'w-56'
        }`}
      >
        {renderSidebar(sidebarCollapsed)}
      </aside>

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-64 eios-sidebar border-r h-full flex flex-col">
            <div className="flex justify-end p-1.5 border-b" style={{ borderColor: 'var(--border-hairline)' }}>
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
          <div className="flex-1 bg-black/55 backdrop-blur-xs" onClick={() => setMobileMenuOpen(false)} />
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="eios-header sticky top-0 z-30 border-b px-3.5 py-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden eios-btn eios-btn-secondary eios-focus !px-2 shrink-0"
              aria-label="Buka navigasi"
            >
              <Menu className="w-4 h-4" aria-hidden="true" />
            </button>

            <div className="relative flex-1 min-w-[140px] max-w-[260px]">
              <Search
                className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                style={{ color: 'var(--text-muted)' }}
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari entitas, aset, risiko..."
                aria-label="Pencarian cepat ontologi"
                className="eios-field w-full min-h-8 pl-8 pr-2.5 py-1 text-xs rounded-lg border"
                style={{
                  borderColor: 'var(--border-default)',
                  backgroundColor: 'var(--surface-card)',
                  color: 'var(--text-primary)',
                }}
              />
              {searchResults.length > 0 && (
                <div
                  className="absolute left-0 right-0 mt-1.5 rounded-xl border shadow-xl z-40 divide-y max-h-72 overflow-y-auto eios-scroll-shadows"
                  style={{
                    backgroundColor: 'var(--surface-elevated)',
                    borderColor: 'var(--border-strong)',
                    boxShadow: 'var(--shadow-elevated)',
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

            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              className="hidden md:inline-flex eios-btn eios-btn-secondary eios-focus shrink-0 !px-2 !text-[11px] !font-medium"
              style={{ color: 'var(--text-muted)' }}
              title="Buka Command Palette (Ctrl+K)"
            >
              <Command className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden 2xl:inline">Navigasi</span>
              <kbd
                className="font-mono text-[10px] px-1 rounded border"
                style={{ borderColor: 'var(--border-default)', color: 'var(--text-secondary)' }}
              >
                Ctrl K
              </kbd>
            </button>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <div
              className="hidden xl:flex items-center gap-1.5 border rounded-lg px-2 min-h-8"
              style={{ borderColor: 'var(--border-default)', backgroundColor: 'var(--surface-card)' }}
            >
              <Building2 className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--brand-gold)' }} aria-hidden="true" />
              <select
                value={entityId}
                onChange={(e) => setEntityId(e.target.value)}
                aria-label="Pilih Entitas Hukum"
                className="bg-transparent text-xs font-medium focus:outline-none max-w-[132px]"
                style={{ color: 'var(--text-primary)' }}
              >
                <option value="ALL">Semua Entitas</option>
                {contextData.entities.map((ent) => (
                  <option key={ent.id} value={ent.id}>
                    {ent.name}
                  </option>
                ))}
              </select>
            </div>

            <div
              className="inline-flex rounded-lg border p-0.5 min-h-8 items-center"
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
                  className="eios-focus px-2 py-0.5 rounded-md text-[11px] font-mono font-semibold transition-colors"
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
              className="eios-field rounded-lg border px-2 min-h-8 text-xs font-semibold max-w-[96px]"
              style={{
                borderColor: 'var(--border-default)',
                backgroundColor: 'var(--surface-card)',
                color: 'var(--text-primary)',
              }}
            >
              {PERSONA_ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={cycleDensity}
              className="hidden 2xl:inline-flex eios-btn eios-btn-secondary eios-focus !px-2"
              title="Ubah kerapatan tampilan (Compact / Normal / Spacious)"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{DENSITY_LABELS[density]}</span>
            </button>

            <button
              type="button"
              onClick={toggleDarkMode}
              className="eios-btn eios-btn-secondary eios-focus !px-2.5"
              aria-label={darkMode ? 'Aktifkan Alabaster Light Mode' : 'Aktifkan Carbon Vault Dark Mode'}
            >
              {darkMode ? (
                <Sun className="w-3.5 h-3.5" style={{ color: 'var(--brand-gold)' }} aria-hidden="true" />
              ) : (
                <Moon className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">{darkMode ? 'Alabaster' : 'Carbon'}</span>
            </button>

            <button
              type="button"
              onClick={() => navigateTo('settings')}
              className="eios-btn eios-btn-secondary eios-focus !px-2"
              style={
                activeCenter === 'settings'
                  ? {
                      borderColor: 'var(--brand-primary)',
                      backgroundColor: 'var(--surface-selected)',
                      color: 'var(--brand-primary)',
                    }
                  : undefined
              }
              aria-label="Pengaturan Aplikasi, PIN & Design Tokens"
              title="Pengaturan Aplikasi, PIN & Design Tokens"
            >
              <Settings className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden 2xl:inline">Pengaturan</span>
            </button>

            {authStatus?.pinEnabled && (
              <button
                type="button"
                onClick={handleLockApp}
                className="eios-btn eios-btn-secondary eios-focus !px-2.5"
                aria-label="Kunci Aplikasi (PIN)"
                title="Kunci Aplikasi (PIN)"
              >
                <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Kunci</span>
              </button>
            )}
          </div>
        </header>

        <div
          className="px-4 py-1.5 border-b flex flex-wrap items-center justify-between gap-2 text-[11px]"
          style={{
            backgroundColor: 'var(--surface-subtle)',
            borderColor: 'var(--border-hairline)',
            color: 'var(--text-muted)',
          }}
        >
          <div className="flex flex-wrap items-center gap-2.5 font-mono">
            {activeNavMeta && (
              <>
                <span className="hidden lg:inline-flex items-center gap-1.5 font-sans font-semibold" style={{ color: 'var(--text-secondary)' }}>
                  <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: 'var(--brand-gold)' }} aria-hidden="true" />
                  {activeNavMeta.label}
                </span>
                <span aria-hidden="true" className="hidden lg:inline opacity-40">|</span>
              </>
            )}
            <span>
              PERIODE <strong style={{ color: 'var(--text-primary)' }}>{activePeriod}</strong>
            </span>
            <span aria-hidden="true" className="opacity-40">·</span>
            <span>
              USD/IDR <strong style={{ color: 'var(--brand-gold)' }}>Rp {usdRate.toLocaleString('id-ID')}</strong>
            </span>
            <span aria-hidden="true" className="hidden sm:inline opacity-40">·</span>
            <span className="hidden sm:inline">
              ENTITAS <strong style={{ color: 'var(--text-primary)' }}>{contextData.entities.length}</strong>
            </span>
          </div>

          <div className="flex items-center gap-3">
            {authStatus?.pinEnabled && authStatus.isDefaultPin && activeCenter !== 'settings' && (
              <button
                type="button"
                onClick={() => navigateTo('settings')}
                className="eios-focus inline-flex items-center gap-1 font-semibold underline hover:opacity-80 rounded"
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

        {(contextData.syntheticRecordCount || 0) > 0 && (
          <div
            className="border-b px-4 py-1.5 flex items-center justify-between gap-2 text-[11px]"
            style={{
              backgroundColor: 'var(--fin-warning-bg)',
              borderColor: 'color-mix(in oklab, var(--fin-warning) 30%, transparent)',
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
              className="eios-focus text-[11px] font-semibold underline hover:opacity-80 whitespace-nowrap shrink-0 rounded"
            >
              Kelola / Reset
            </button>
          </div>
        )}

        <main
          ref={mainRef}
          tabIndex={-1}
          className="eios-stage flex-1 p-4 sm:p-5 max-w-[1660px] w-full mx-auto focus:outline-none"
        >
          {/* PILAR 1: EXECUTIVE & INTELLIGENCE HUB (Consolidated) */}
          {activeCenter === 'executive' && (
            <UnifiedModuleHub
              moduleTitle="Executive & Investment Intelligence"
              moduleTagline="Ringkasan performa lintas 9 domain operasional serta penilaian keputusan investasi modal."
              activeTab={subTabs.executive || 'overview'}
              onSelectTab={(t) => setModuleSubTab('executive', t)}
              tabs={[
                {
                  id: 'overview',
                  label: 'Executive Overview',
                  summary: 'Ringkasan P&L Sankey, Health Radar, Live Value-Chain Flow, Insights, dan Scenario Simulator.',
                  icon: BarChart3,
                },
                {
                  id: 'investment',
                  label: 'Investment & Capital',
                  summary: 'Evaluasi proyek modal (NPV, IRR, Payback, WACC) dan prioritas investasi eksekutif.',
                  icon: Landmark,
                },
              ]}
            >
              {(subTabs.executive || 'overview') === 'overview' ? (
                <ExecutiveIntelligenceCenter
                  entityId={entityId}
                  onSelectEntity={setEntityId}
                  role={role}
                  currency={currency}
                  usdRate={usdRate}
                  onNavigate={navigateTo}
                  onRefreshContext={refreshContext}
                />
              ) : (
                <InvestmentDecisionCenter entityId={entityId} role={role} currency={currency} usdRate={usdRate} />
              )}
            </UnifiedModuleHub>
          )}

          {activeCenter === 'data-input' && (
            <UnifiedModuleHub
              moduleTitle="Data Hub — Input, Konektor & Lineage"
              moduleTagline="Satu pintu masuk seluruh data transaksi, sinkronisasi makro otomatis, dan pengawasan kualitas batch."
              activeTab={subTabs['data-input'] || 'input'}
              onSelectTab={(t) => setModuleSubTab('data-input', t)}
              tabs={[
                {
                  id: 'input',
                  label: 'Input & Import Batch',
                  summary: 'Tambahkan entitas hukum, jurnal, anggaran, aset, atau unggah batch CSV/JSON secara tervalidasi.',
                  icon: FilePlus2,
                },
                {
                  id: 'connectors',
                  label: 'Konektor Ekonomi & Sync',
                  summary: 'Sinkronisasi data makro resmi (World Bank, ECB Frankfurter, BPS, FRED) dengan proteksi SSRF.',
                  icon: Globe2,
                },
                {
                  id: 'foundation',
                  label: 'Data Foundation & Lineage',
                  summary: 'Pantau sumber data terdaftar, uji idempotency batch ingestion, dan lacak silsilah transformasi data.',
                  icon: Database,
                },
              ]}
            >
              {(subTabs['data-input'] || 'input') === 'input' && (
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
              {subTabs['data-input'] === 'connectors' && <EconomicConnectorsCenter role={role} />}
              {subTabs['data-input'] === 'foundation' && (
                <PlatformGovernanceView role={role} currency={currency} usdRate={usdRate} mode="data-foundation" />
              )}
            </UnifiedModuleHub>
          )}

          {activeCenter === 'graph' && (
            <UnifiedModuleHub
              moduleTitle="Ontology & Knowledge Graph"
              moduleTagline="Peta keterhubungan hulu-hilir antara objek bisnis internal perusahaan dan jejaring pengetahuan ekonomi."
              activeTab={subTabs.graph || 'enterprise'}
              onSelectTab={(t) => setModuleSubTab('graph', t)}
              tabs={[
                {
                  id: 'enterprise',
                  label: 'Enterprise Ontology Graph',
                  summary: 'Telusuri relasi multi-hop antara entitas, anggaran, PO, aset, risiko, dan keputusan eksekutif.',
                  icon: GitBranch,
                },
                {
                  id: 'economic',
                  label: 'Economic Knowledge Graph',
                  summary: 'Eksplorasi graf pengetahuan temporal 8 domain ekonomi, sentralitas PageRank, dan snapshot diff.',
                  icon: Network,
                },
              ]}
            >
              {(subTabs.graph || 'enterprise') === 'enterprise' ? (
                <OntologyGraphExplorer entityId={entityId} role={role} onNavigate={navigateTo} />
              ) : (
                <EconomicOntologyGraphCenter entityId={entityId} role={role} onNavigate={navigateTo} />
              )}
            </UnifiedModuleHub>
          )}

          {activeCenter === 'ai-analyst' && (
            <UnifiedModuleHub
              moduleTitle="AI Analyst & Research Knowledge Center"
              moduleTagline="Asisten riset AI berbasis data SQLite aktual sekaligus perpustakaan dokumen, sitasi, dan publikasi."
              activeTab={subTabs['ai-analyst'] || 'copilot'}
              onSelectTab={(t) => setModuleSubTab('ai-analyst', t)}
              tabs={[
                {
                  id: 'copilot',
                  label: 'AI Executive & Copilot',
                  summary: 'Tanya jawab analitik 9 domain bisnis & riset ekonomi multi-agen yang terikat ketat pada data aktual.',
                  icon: Sparkles,
                },
                {
                  id: 'library',
                  label: 'Research & Knowledge Library',
                  summary: 'Unggah PDF/DOCX/XLSX, ekstraksi klaim & tabel otomatis, tinjauan literatur, dan ekspor laporan.',
                  icon: BookOpen,
                },
              ]}
            >
              {(subTabs['ai-analyst'] || 'copilot') === 'copilot' ? (
                <AiExecutiveAnalyst entityId={entityId} role={role} />
              ) : (
                <EconomicKnowledgeCenter entityId={entityId} role={role} onNavigate={navigateTo} />
              )}
            </UnifiedModuleHub>
          )}

          {/* PILAR 2: FINANCE & OPERATIONS (01-09) */}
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

          {/* PILAR 3: ECONOMIC & SIMULATION SUITE (Consolidated) */}
          {activeCenter === 'econ-overview' && (
            <UnifiedModuleHub
              moduleTitle="Macro, Monetary & Commodities Intelligence"
              moduleTagline="Pantau indikator makro global/nasional, inflasi, suku bunga, kurs FX, komoditas, dan tenaga kerja dalam satu ruang."
              activeTab={subTabs['econ-overview'] || 'macro'}
              onSelectTab={(t) => setModuleSubTab('econ-overview', t)}
              tabs={[
                {
                  id: 'macro',
                  label: 'Macro Overview',
                  summary: 'Ringkasan PDB, siklus ekonomi, watchlist indikator kunci, dan peringatan anomali makro.',
                  icon: Globe2,
                },
                {
                  id: 'monetary',
                  label: 'Monetary, CPI & FX',
                  summary: 'Analisis inflasi (CPI), suku bunga riil Fisher, volatilitas kurs USD/IDR, dan kebijakan moneter.',
                  icon: DollarSign,
                },
                {
                  id: 'commodity',
                  label: 'Commodity & Labor',
                  summary: 'Tren 6 komoditas utama, neraca perdagangan, produktivitas pekerja, dan Unit Labor Cost (ULC).',
                  icon: PackageSearch,
                },
              ]}
            >
              {(subTabs['econ-overview'] || 'macro') === 'macro' && (
                <EconomicOverviewCenter entityId={entityId} role={role} onNavigate={navigateTo} />
              )}
              {subTabs['econ-overview'] === 'monetary' && (
                <MonetaryInflationFxCenter entityId={entityId} role={role} onNavigate={navigateTo} />
              )}
              {subTabs['econ-overview'] === 'commodity' && (
                <CommodityTradeLaborCenter entityId={entityId} role={role} onNavigate={navigateTo} />
              )}
            </UnifiedModuleHub>
          )}

          {activeCenter === 'econ-industry-regional' && (
            <UnifiedModuleHub
              moduleTitle="Industry, Regional & Demographic Intelligence"
              moduleTagline="Pahami daya saing 20 sektor industri serta dinamika wilayah, demografi, dan potensi pasar daerah."
              activeTab={subTabs['econ-industry-regional'] || 'industry'}
              onSelectTab={(t) => setModuleSubTab('econ-industry-regional', t)}
              tabs={[
                {
                  id: 'industry',
                  label: 'Industry & Regional',
                  summary: 'Profil 20 sektor industri Indonesia, pertumbuhan regional provinsi/kota, dan kode wilayah BPS.',
                  icon: Factory,
                },
                {
                  id: 'demographic',
                  label: 'Demographic & Spatial',
                  summary: 'Analisis struktur populasi, Location Quotient (LQ), Shift-Share, Gini rasio, dan skor lokasi ekspansi.',
                  icon: Globe2,
                },
              ]}
            >
              {(subTabs['econ-industry-regional'] || 'industry') === 'industry' ? (
                <IndustryAndRegionalCenter role={role} onNavigate={navigateTo} />
              ) : (
                <DemographicRegionalCenter role={role} onNavigate={navigateTo} />
              )}
            </UnifiedModuleHub>
          )}

          {activeCenter === 'econ-transmission-map' && (
            <UnifiedModuleHub
              moduleTitle="Macro Transmission & Business Impact"
              moduleTagline="Lacak bagaimana guncangan makro (kurs, bunga, inflasi) merambat langsung ke margin, utang, dan kas perusahaan."
              activeTab={subTabs['econ-transmission-map'] || 'map'}
              onSelectTab={(t) => setModuleSubTab('econ-transmission-map', t)}
              tabs={[
                {
                  id: 'map',
                  label: 'Transmission Map',
                  summary: 'Peta jalur transmisi kausal 14 sektor dengan koefisien elastisitas dan jeda waktu (T+0 hingga T+12M).',
                  icon: GitBranch,
                },
                {
                  id: 'impact',
                  label: 'Business Impact & Market',
                  summary: 'Jembatan dampak makro ke WACC, biaya modal, eskalasi keputusan, dan arsip laporan dampak pasar.',
                  icon: Link2,
                },
              ]}
            >
              {(subTabs['econ-transmission-map'] || 'map') === 'map' ? (
                <MacroTransmissionMapCenter entityId={entityId} role={role} />
              ) : (
                <BusinessImpactMarketCenter entityId={entityId} role={role} onNavigate={navigateTo} />
              )}
            </UnifiedModuleHub>
          )}

          {activeCenter === 'econ-scenario-lab' && (
            <UnifiedModuleHub
              moduleTitle="Simulation, Econometrics & Stress Lab"
              moduleTagline="Laboratorium lengkap untuk uji skenario what-if, matriks sensitivitas, peramalan statistik, dan stress-test volume data."
              activeTab={subTabs['econ-scenario-lab'] || 'scenario'}
              onSelectTab={(t) => setModuleSubTab('econ-scenario-lab', t)}
              tabs={[
                {
                  id: 'scenario',
                  label: 'Scenario Lab',
                  summary: 'Rancang skenario Base/Upside/Downside/Shock, simulasi Monte Carlo, dan proyeksi lintasan multi-periode.',
                  icon: FlaskConical,
                },
                {
                  id: 'sensitivity',
                  label: 'Sensitivity Matrix',
                  summary: 'Uji sensitivitas 2D lintas variabel makro × operasional terhadap 15 output keuangan & ambang batas risiko.',
                  icon: Grid3x3,
                },
                {
                  id: 'econometrics',
                  label: 'Econometrics & Forecast',
                  summary: 'Regresi OLS berganda, matriks korelasi Pearson, peramalan Holt/ARIMA, dan volatilitas GARCH.',
                  icon: LineChart,
                },
                {
                  id: 'synthetic',
                  label: 'Synthetic Stress Lab',
                  summary: 'Generator dataset sintetis terisolasi (hingga ratusan ribu baris) untuk benchmark performa & stress testing.',
                  icon: Activity,
                },
              ]}
            >
              {(subTabs['econ-scenario-lab'] || 'scenario') === 'scenario' && (
                <EconomicScenarioLabCenter entityId={entityId} role={role} />
              )}
              {subTabs['econ-scenario-lab'] === 'sensitivity' && (
                <EconomicSensitivityMatrixCenter entityId={entityId} role={role} />
              )}
              {subTabs['econ-scenario-lab'] === 'econometrics' && (
                <EconometricAndScenarioLab entityId={entityId} role={role} />
              )}
              {subTabs['econ-scenario-lab'] === 'synthetic' && (
                <SyntheticDataCenter
                  contextData={contextData}
                  entityId={entityId}
                  role={role}
                  currency={currency}
                  usdRate={usdRate}
                  onRefreshContext={refreshContext}
                />
              )}
            </UnifiedModuleHub>
          )}

          {/* PILAR 4: GOVERNANCE, FLOW & SYSTEM */}
          {activeCenter === 'blueprint' && <FrameworkAndWorkflowsView onNavigate={navigateTo} />}

          {activeCenter === 'workflows' && (
            <UnifiedModuleHub
              moduleTitle="Governance, Rules & Immutable Audit"
              moduleTagline="Pastikan kepatuhan internal melalui antrian otorisasi SoD, verifikasi formula deterministik, dan jejak audit permanen."
              activeTab={subTabs.workflows || 'approvals'}
              onSelectTab={(t) => setModuleSubTab('workflows', t)}
              tabs={[
                {
                  id: 'approvals',
                  label: 'Approvals (SoD)',
                  summary: 'Antrian persetujuan lintas domain dengan Segregation of Duties yang mencegah self-approval.',
                  icon: CheckSquare,
                },
                {
                  id: 'rules',
                  label: 'Rules & Formula Suite',
                  summary: 'Registri aturan bisnis aktif dan uji otomatis presisi kalkulasi akuntansi, pajak, dan PSAK 116.',
                  icon: Calculator,
                },
                {
                  id: 'audit',
                  label: 'Audit Trail',
                  summary: 'Rekaman kronologis append-only untuk setiap jurnal, perubahan anggaran, otorisasi, dan login PIN.',
                  icon: Scale,
                },
              ]}
            >
              {(subTabs.workflows || 'approvals') === 'approvals' && (
                <PlatformGovernanceView role={role} currency={currency} usdRate={usdRate} mode="workflows" />
              )}
              {subTabs.workflows === 'rules' && (
                <PlatformGovernanceView role={role} currency={currency} usdRate={usdRate} mode="calculations" />
              )}
              {subTabs.workflows === 'audit' && (
                <PlatformGovernanceView role={role} currency={currency} usdRate={usdRate} mode="audit" />
              )}
            </UnifiedModuleHub>
          )}

          {activeCenter === 'settings' && (
            <AppSettingsCenter
              role={role}
              darkMode={darkMode}
              onToggleDarkMode={toggleDarkMode}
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

      <CommandPalette
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        navItems={flatCommandItems}
        onNavigate={navigateTo}
        darkMode={darkMode}
        onToggleDarkMode={toggleDarkMode}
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
