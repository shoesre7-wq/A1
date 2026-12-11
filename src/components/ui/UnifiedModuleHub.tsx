import React from 'react';

export interface HubTabItem {
  id: string;
  label: string;
  summary: string;
  icon: React.ComponentType<{ className?: string }>;
}

/**
 * Token-driven segmented sub-module switcher used by consolidated modules
 * so related capabilities live under one clean entry with zero duplication.
 */
export function UnifiedModuleHub({
  moduleTitle,
  moduleTagline,
  tabs,
  activeTab,
  onSelectTab,
  children,
}: {
  moduleTitle: string;
  moduleTagline: string;
  tabs: HubTabItem[];
  activeTab: string;
  onSelectTab: (id: string) => void;
  children: React.ReactNode;
}) {
  const current = tabs.find((t) => t.id === activeTab) || tabs[0];

  return (
    <div className="space-y-4">
      <div
        className="rounded-xl border p-3 sm:p-3.5 space-y-2.5"
        style={{
          backgroundColor: 'var(--surface-card)',
          borderColor: 'var(--border-default)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2.5">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span
                className="w-1.5 h-1.5 rounded-full shrink-0"
                style={{ backgroundColor: 'var(--brand-gold)' }}
                aria-hidden="true"
              />
              <span
                className="text-xs font-bold tracking-tight truncate"
                style={{ color: 'var(--text-primary)' }}
              >
                {moduleTitle}
              </span>
              <span
                className="text-[10.5px] font-mono px-1.5 py-0.5 rounded"
                style={{
                  backgroundColor: 'var(--surface-subtle)',
                  color: 'var(--text-muted)',
                }}
              >
                {tabs.length} Sub-Modul Terpadu
              </span>
            </div>
            <p className="text-[11px] mt-0.5 truncate" style={{ color: 'var(--text-muted)' }}>
              {current?.summary || moduleTagline}
            </p>
          </div>

          <div
            role="tablist"
            aria-label={`Sub-modul ${moduleTitle}`}
            className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg border shrink-0"
            style={{
              backgroundColor: 'var(--surface-subtle)',
              borderColor: 'var(--border-hairline)',
            }}
          >
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = tab.id === activeTab;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => onSelectTab(tab.id)}
                  className="eios-focus inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap"
                  style={{
                    backgroundColor: isActive ? 'var(--brand-primary)' : 'transparent',
                    color: isActive ? '#FFFFFF' : 'var(--text-secondary)',
                  }}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div>{children}</div>
    </div>
  );
}
