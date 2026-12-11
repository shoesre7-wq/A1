import React, { useEffect, useRef } from 'react';

export interface HubTabItem {
  id: string;
  label: string;
  summary: string;
  icon: React.ComponentType<{ className?: string }>;
}

/**
 * Token-driven single-row segmented sub-module switcher using:
 *  - CSS Anchor Positioning gliding bottom indicator (+ non-color fallback)
 *  - Horizontal scroll-driven mask fades (+ IntersectionObserver fallback)
 *  - Keyboard ArrowLeft / ArrowRight / Home / End tab navigation & scrollIntoView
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
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const current = tabs.find((t) => t.id === activeTab) || tabs[0];

  // Ensure selected tab is comfortably scrolled into view within the tablist
  useEffect(() => {
    const activeEl = tabRefs.current[activeTab];
    if (activeEl && typeof activeEl.scrollIntoView === 'function') {
      activeEl.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
  }, [activeTab]);

  // Progressive fallback for edge fade masks when scroll-driven animations are unsupported
  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller || typeof CSS === 'undefined' || CSS.supports('animation-timeline', 'scroll()')) {
      return;
    }
    const first = scroller.firstElementChild;
    const last = scroller.lastElementChild;
    if (!first || !last || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, intersectionRatio } of entries) {
          scroller.classList.toggle(
            target === first ? 'eios-more-start' : 'eios-more-end',
            intersectionRatio < 1
          );
        }
      },
      { root: scroller, threshold: 1, rootMargin: '1px' }
    );
    observer.observe(first);
    observer.observe(last);
    return () => observer.disconnect();
  }, [tabs.length]);

  function handleTabKeyDown(e: React.KeyboardEvent<HTMLButtonElement>, index: number) {
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') nextIdx = (index + 1) % tabs.length;
    else if (e.key === 'ArrowLeft') nextIdx = (index - 1 + tabs.length) % tabs.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = tabs.length - 1;

    if (nextIdx !== null) {
      e.preventDefault();
      const targetTab = tabs[nextIdx];
      if (targetTab) {
        onSelectTab(targetTab.id);
        tabRefs.current[targetTab.id]?.focus();
      }
    }
  }

  return (
    <div className="space-y-4">
      <div
        className="relative overflow-hidden rounded-xl border p-3.5 sm:px-4 sm:py-3.5"
        style={{
          backgroundColor: 'var(--surface-card)',
          borderColor: 'var(--border-default)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div
          className="absolute inset-x-0 top-0 h-[2px]"
          style={{
            background: 'linear-gradient(to right var(--in-oklab), var(--brand-gold), var(--brand-primary), transparent 85%)',
          }}
          aria-hidden="true"
        />

        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div className="min-w-0 space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: 'var(--brand-gold)' }}
                aria-hidden="true"
              />
              <span
                className="font-display text-[13px] font-bold tracking-tight truncate"
                style={{ color: 'var(--text-primary)' }}
              >
                {moduleTitle}
              </span>
              <span
                className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-md border"
                style={{
                  backgroundColor: 'var(--surface-subtle)',
                  borderColor: 'var(--border-hairline)',
                  color: 'var(--text-muted)',
                }}
              >
                {tabs.length} Sub-Modul Terpadu
              </span>
            </div>
            <p className="text-[11.5px] leading-snug truncate" style={{ color: 'var(--text-muted)' }}>
              {current?.summary || moduleTagline}
            </p>
          </div>

          <div
            ref={scrollerRef}
            role="tablist"
            aria-label={`Sub-modul ${moduleTitle}`}
            className="eios-tab-scroller shrink-0"
          >
            {tabs.map((tab, idx) => {
              const Icon = tab.icon;
              const isActive = tab.id === activeTab;
              return (
                <button
                  key={tab.id}
                  ref={(el) => {
                    tabRefs.current[tab.id] = el;
                  }}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  tabIndex={isActive ? 0 : -1}
                  onClick={() => onSelectTab(tab.id)}
                  onKeyDown={(e) => handleTabKeyDown(e, idx)}
                  className="eios-tab-item eios-focus"
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div role="tabpanel">{children}</div>
    </div>
  );
}
