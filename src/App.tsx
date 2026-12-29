/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ChangeEvent, useCallback, useEffect, useRef, useState } from 'react';
import { Database, Menu, Moon, Sun, Upload, X } from 'lucide-react';
import { WebAnalyticsBundle, validateBundleJson } from './data/analyticsBundle';
import realBoulderBundleJson from './data/realBoulderBundle.json';
import { CHECKLIST_ITEMS } from './data/projectData';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { QorvexLogo } from './components/QorvexLogo';
import { NavKey, SIDEBAR_ITEMS, Sidebar } from './components/Sidebar';
import { OverviewView } from './components/OverviewView';
import { DataAnalysisView } from './components/DataAnalysisView';
import { EnergyConsumptionView } from './components/EnergyConsumptionView';
import { DemandPredictionView } from './components/DemandPredictionView';
import { StationPerformanceView } from './components/StationPerformanceView';
import { ProfitAnalysisView } from './components/ProfitAnalysisView';
import { FinancialAssumptionsState } from './components/FinancialAssumptionsPanel';
import { MachineLearningView } from './components/MachineLearningView';
import { BigDataView } from './components/BigDataView';
import { StreamingView } from './components/StreamingView';
import { DataQualityView } from './components/DataQualityView';
import { PowerBiView } from './components/PowerBiView';
import { ReportsView } from './components/ReportsView';
import { AboutView } from './components/AboutView';
import { DashboardSkeleton, ToastItem, ToastKind, ToastViewport } from './components/PagePrimitives';

const CHECKLIST_STORAGE_KEY = 'ev_charging_stage1_checklist_v1';
const BUNDLE_STORAGE_KEY = 'ev_charging_analytics_bundle_v1';
const SIDEBAR_COLLAPSE_KEY = 'ev_charging_sidebar_collapsed_v1';
const FINANCIAL_ASSUMPTIONS_STORAGE_KEY = 'qorvex_financial_assumptions_v1';
const DEFAULT_REAL_BUNDLE = realBoulderBundleJson as unknown as WebAnalyticsBundle;

const TOP_NAV_LINKS: { label: string; target: NavKey; match: NavKey[] }[] = [
  { label: 'Overview', target: 'overview', match: ['overview'] },
  { label: 'Analytics', target: 'energy-consumption', match: ['data-analysis', 'energy-consumption', 'demand-prediction', 'station-performance', 'profit-analysis'] },
  { label: 'Predictions', target: 'machine-learning', match: ['machine-learning'] },
  { label: 'Reports', target: 'reports', match: ['reports', 'power-bi'] },
];

const OVERVIEW_NAV_LINKS: { label: string; target: NavKey }[] = [
  { label: 'Analytics', target: 'energy-consumption' },
  { label: 'Predictions', target: 'machine-learning' },
  { label: 'Dataset', target: 'data-analysis' },
];

const FOOTER_EXPLORE_LINKS: { label: string; target: NavKey }[] = [
  { label: 'Analytics Overview', target: 'overview' },
  { label: 'Demand Forecasting', target: 'demand-prediction' },
  { label: 'Station Performance', target: 'station-performance' },
  { label: 'Profit Analysis', target: 'profit-analysis' },
];

const FOOTER_RESOURCE_LINKS: { label: string; target: NavKey }[] = [
  { label: 'Project Overview', target: 'about' },
  { label: 'Methodology', target: 'machine-learning' },
  { label: 'Dataset & Sources', target: 'data-analysis' },
  { label: 'Technical Architecture', target: 'big-data' },
];

function AppShell() {
  const { isDark, toggleTheme } = useTheme();
  const [activePage, setActivePage] = useState<NavKey>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const toastIdRef = useRef(1);
  const statusRef = useRef<HTMLDivElement | null>(null);

  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(SIDEBAR_COLLAPSE_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [bundleError, setBundleError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [checkedIds, setCheckedIds] = useState<Record<string, boolean>>(() => {
    try {
      const saved = window.localStorage.getItem(CHECKLIST_STORAGE_KEY);
      if (saved) return JSON.parse(saved) as Record<string, boolean>;
    } catch {
      // ignore storage errors
    }
    return {};
  });

  const [bundle, setBundle] = useState<WebAnalyticsBundle | null>(() => {
    try {
      const saved = window.localStorage.getItem(BUNDLE_STORAGE_KEY);
      if (saved) {
        const parsed = validateBundleJson(JSON.parse(saved));
        if (parsed.ok) return parsed.data;
      }
    } catch {
      // ignore storage errors
    }
    return DEFAULT_REAL_BUNDLE;
  });

  const [financialAssumptions, setFinancialAssumptions] = useState<FinancialAssumptionsState>(() => {
    try {
      const saved = window.localStorage.getItem(FINANCIAL_ASSUMPTIONS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<FinancialAssumptionsState>;
        return {
          sellingTariff: typeof parsed.sellingTariff === 'string' ? parsed.sellingTariff : '',
          operatingCostRate: typeof parsed.operatingCostRate === 'string' ? parsed.operatingCostRate : '',
        };
      }
    } catch {
      // ignore storage errors
    }
    return { sellingTariff: '', operatingCostRate: '' };
  });

  const pushToast = useCallback((kind: ToastKind, message: string) => {
    const id = toastIdRef.current++;
    setToasts((prev) => [...prev.slice(-2), { id, kind, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(checkedIds));
    } catch {
      // ignore storage errors
    }
  }, [checkedIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(FINANCIAL_ASSUMPTIONS_STORAGE_KEY, JSON.stringify(financialAssumptions));
    } catch {
      // ignore storage errors
    }
  }, [financialAssumptions]);

  useEffect(() => {
    try {
      window.localStorage.setItem(SIDEBAR_COLLAPSE_KEY, sidebarCollapsed ? '1' : '0');
    } catch {
      // ignore storage errors
    }
  }, [sidebarCollapsed]);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!statusOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (statusRef.current && !statusRef.current.contains(e.target as Node)) {
        setStatusOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setStatusOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [statusOpen]);

  const handleSelectPage = (page: NavKey) => {
    setActivePage(page);
    setStatusOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleChecklist = (id: string) => {
    setCheckedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleResetChecklist = () => {
    setCheckedIds({});
    pushToast('info', 'Checklist progress cleared.');
  };

  const handleTriggerUpload = () => {
    setBundleError(null);
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setIsImporting(true);
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsedJson = JSON.parse(String(reader.result));
        const validated = validateBundleJson(parsedJson);
        if (!validated.ok) {
          setBundleError(validated.error);
          pushToast('error', validated.error);
          setIsImporting(false);
          return;
        }
        setBundle(validated.data);
        setBundleError(null);
        try {
          window.localStorage.setItem(BUNDLE_STORAGE_KEY, JSON.stringify(validated.data));
        } catch {
          // ignore quota error
        }
        pushToast(
          'success',
          `Loaded ${validated.data.kpis.cleanedSessions.toLocaleString()} sessions from ${file.name}.`,
        );
      } catch {
        const msg = 'Could not parse JSON file. Export web_analytics_bundle.json using scripts/export_web_bundle.py.';
        setBundleError(msg);
        pushToast('error', msg);
      } finally {
        window.setTimeout(() => setIsImporting(false), 180);
      }
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  const handleClearBundle = () => {
    setBundle(DEFAULT_REAL_BUNDLE);
    setBundleError(null);
    try {
      window.localStorage.removeItem(BUNDLE_STORAGE_KEY);
    } catch {
      // ignore
    }
    pushToast('info', 'Restored default verified Boulder Open Data bundle.');
  };

  const isCustomBundle = bundle !== DEFAULT_REAL_BUNDLE;
  const completedCount = CHECKLIST_ITEMS.filter((item) => checkedIds[item.id]).length;
  const activeMeta = SIDEBAR_ITEMS.find((i) => i.key === activePage);

  const isOverview = activePage === 'overview';

  const enterpriseFooter = (
    <footer className="relative overflow-hidden mt-auto border-t border-white/[0.08] bg-gradient-to-b from-[#0C1425] via-[#09101E] to-[#060A14] text-slate-300">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#3B82F6]/35 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(560px_240px_at_14%_0%,rgba(59,130,246,0.09),transparent_70%),radial-gradient(460px_200px_at_88%_100%,rgba(20,184,166,0.06),transparent_72%)]"
      />

      <div className="relative max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 pt-12 pb-8 sm:pt-14 sm:pb-9">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          <div className="sm:col-span-2 lg:col-span-5 space-y-3.5">
            <div className="space-y-1.5">
              <button
                type="button"
                onClick={() => handleSelectPage('overview')}
                className="font-display text-[17px] font-semibold uppercase tracking-[0.24em] text-white hover:text-slate-200 transition-colors cursor-pointer"
              >
                QORVEX
              </button>
              <p className="text-xs font-medium tracking-[0.03em] text-[#60A5FA]/90">
                Intelligence in Every Charge.
              </p>
            </div>
            <p className="text-[13px] leading-relaxed text-slate-400 max-w-sm">
              An intelligent platform for EV charging demand forecasting, operational insights and financial performance analysis.
            </p>
          </div>

          <div className="lg:col-span-3 lg:pl-6 space-y-3.5">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-200">
              Explore
            </h3>
            <ul className="space-y-2.5">
              {FOOTER_EXPLORE_LINKS.map((link) => (
                <li key={link.label}>
                  <button
                    type="button"
                    onClick={() => handleSelectPage(link.target)}
                    className="text-[13px] text-slate-400 hover:text-white transition-colors duration-200 cursor-pointer text-left"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-4 lg:pl-6 space-y-3.5">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-200">
              Resources
            </h3>
            <ul className="space-y-2.5">
              {FOOTER_RESOURCE_LINKS.map((link) => (
                <li key={link.label}>
                  <button
                    type="button"
                    onClick={() => handleSelectPage(link.target)}
                    className="text-[13px] text-slate-400 hover:text-white transition-colors duration-200 cursor-pointer text-left"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Personal Attribution */}
        <div className="mt-10 pt-8 border-t border-white/[0.08]">
          <div className="group inline-flex flex-col gap-1.5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#60A5FA]/85 transition-colors duration-200 group-hover:text-[#60A5FA]">
              AN INNOVATION BY
            </p>
            <p className="font-display text-xl sm:text-[22px] font-semibold uppercase tracking-[0.12em] text-white leading-tight transition-transform duration-200 group-hover:translate-x-0.5">
              ZAYED ZUBAIR
            </p>
            <p className="text-xs text-slate-400 tracking-[0.03em]">
              Data Science · IMSciences
            </p>
          </div>
        </div>

        <div className="mt-8 pt-5 border-t border-white/[0.07]">
          <p className="text-[11.5px] leading-relaxed text-slate-500 max-w-4xl">
            <span className="font-semibold uppercase tracking-[0.12em] text-[10px] text-slate-400 mr-2.5">
              Analytical Disclaimer
            </span>
            Forecasts and financial estimates are model-generated analytical outputs based on historical data and stated assumptions. Actual outcomes may vary.
          </p>
        </div>

        <div className="mt-5 pt-5 border-t border-white/[0.07] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <p className="text-slate-500">© 2026 QORVEX. All rights reserved.</p>
          <p className="text-slate-400 tracking-[0.01em]">Built on Data. Driven by Intelligence.</p>
        </div>
      </div>
    </footer>
  );

  return (
    <div className={`min-h-screen overflow-x-clip ${isOverview ? 'bg-[#060A14] flex flex-col' : 'ev-app-shell flex'}`}>
      <input
        ref={fileInputRef}
        type="file"
        accept="application/json,.json"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Mobile slide-over drawer available on all pages; desktop fixed sidebar on inner workspace pages */}
      <div className={isOverview ? 'lg:hidden' : 'contents'}>
        <Sidebar
          activePage={activePage}
          onSelect={handleSelectPage}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
          hasBundle={!!bundle}
          sessionCount={bundle?.kpis.cleanedSessions}
        />
      </div>

      {isOverview ? (
        <div className="flex-1 flex flex-col min-w-0">
          {/* Cinematic Minimal Transparent Sticky Top Navigation */}
          <header
            className={`fixed inset-x-0 top-0 z-30 h-16 transition-all duration-300 border-b ${
              isScrolled
                ? 'bg-[#060A14]/90 backdrop-blur-md border-white/[0.1] shadow-[0_10px_30px_-18px_rgba(0,0,0,0.8)]'
                : 'bg-[#050912]/30 backdrop-blur-[2px] border-white/[0.08]'
            }`}
          >
            <div className="max-w-[1380px] h-full mx-auto px-5 sm:px-8 lg:px-12 flex items-center justify-between gap-6">
              {/* Left: Mobile menu affordance + QORVEX wordmark */}
              <div className="flex items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(true)}
                  aria-label="Open navigation menu"
                  className="md:hidden p-1.5 -ml-1.5 rounded-md text-slate-200 hover:text-white cursor-pointer shrink-0"
                >
                  <Menu className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleSelectPage('overview');
                  }}
                  className="font-display text-[15px] sm:text-[16px] font-semibold uppercase tracking-[0.24em] text-white hover:text-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  QORVEX
                </button>
              </div>

              {/* Center: Analytics · Predictions · Dataset */}
              <nav className="hidden md:flex items-center gap-8 text-[13px] font-medium" aria-label="Primary navigation">
                {OVERVIEW_NAV_LINKS.map((link) => (
                  <button
                    key={link.label}
                    type="button"
                    onClick={() => handleSelectPage(link.target)}
                    className="py-1 text-slate-200 hover:text-[#60A5FA] transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {link.label}
                  </button>
                ))}
              </nav>

              {/* Right: Update Dataset action */}
              <div className="flex items-center gap-2 shrink-0">
                {isCustomBundle && (
                  <button
                    type="button"
                    onClick={handleClearBundle}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-md border border-white/25 text-slate-200 hover:text-white hover:border-white/50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                    Reset
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleTriggerUpload}
                  className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-md bg-[#2563EB] hover:bg-[#3B82F6] text-white transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{bundle ? 'Update Dataset' : 'Import Dataset'}</span>
                </button>
              </div>
            </div>
          </header>

          {bundleError && (
            <div className="fixed top-20 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-2xl px-4 py-3 bg-[#1F0B0D]/95 border border-[#F87171]/40 rounded-lg text-xs text-[#FCA5A5] shadow-2xl flex items-center justify-between gap-4">
              <span>{bundleError}</span>
              <button
                type="button"
                onClick={() => setBundleError(null)}
                className="font-semibold hover:underline whitespace-nowrap cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          )}

          <main key="overview" className="ev-page-enter flex-1 w-full">
            {isImporting ? (
              <div className="max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-12 pt-28 pb-16">
                <DashboardSkeleton />
              </div>
            ) : (
              <OverviewView
                bundle={bundle}
                completedCount={completedCount}
                totalChecklistCount={CHECKLIST_ITEMS.length}
                financialAssumptions={financialAssumptions}
                onChangeFinancialAssumptions={setFinancialAssumptions}
                onNavigate={handleSelectPage}
              />
            )}
          </main>

          {enterpriseFooter}
        </div>
      ) : (
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Minimal Frosted Top Navigation */}
        <header className="h-16 ev-topbar px-4 sm:px-6 lg:px-10 flex items-center justify-between gap-4 sticky top-0 z-20 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 rounded-lg ev-text-secondary hover:ev-text-primary cursor-pointer shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2.5 text-sm min-w-0">
              <span className="lg:hidden">
                <QorvexLogo size="sm" />
              </span>
              <span className="font-semibold tracking-[0.14em] text-xs uppercase ev-text-muted hidden lg:inline whitespace-nowrap">
                QORVEX
              </span>
              <span className="ev-text-subtle hidden lg:inline" aria-hidden="true">/</span>
              <span className="font-medium ev-text-primary hidden lg:inline truncate">{activeMeta?.label ?? 'Overview'}</span>
            </div>
          </div>

          <nav className="hidden xl:flex items-center gap-7 text-[13px] font-medium" aria-label="Primary sections">
            {TOP_NAV_LINKS.map((link) => {
              const isActive = link.match.includes(activePage);
              return (
                <button
                  key={link.label}
                  type="button"
                  onClick={() => handleSelectPage(link.target)}
                  className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'ev-text-primary border-[#2563EB] font-semibold'
                      : 'ev-text-muted border-transparent hover:ev-text-primary'
                  }`}
                >
                  {link.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to mixed light and dark theme' : 'Switch to full dark theme'}
              title={isDark ? 'Mixed Light + Dark' : 'Full Dark Mode'}
              className="ev-btn-secondary inline-flex items-center gap-1.5 px-2.5 py-2 text-xs whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isDark ? <Sun className="w-3.5 h-3.5 text-[#FBBF24]" /> : <Moon className="w-3.5 h-3.5 ev-text-secondary" />}
              <span className="hidden md:inline">{isDark ? 'Mixed' : 'Dark'}</span>
            </button>

            <div ref={statusRef} className="relative">
              <button
                type="button"
                onClick={() => setStatusOpen((o) => !o)}
                aria-expanded={statusOpen}
                aria-label="Inspect dataset status"
                className="ev-btn-secondary inline-flex items-center gap-1.5 px-3 py-2 text-xs whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Database className="w-3.5 h-3.5 ev-accent-blue" />
                <span className="hidden md:inline">Dataset</span>
              </button>

              {statusOpen && (
                <div className="absolute right-0 mt-2 w-80 ev-card shadow-2xl p-4 z-30 space-y-3 text-xs">
                  <div className="flex items-center justify-between border-b ev-border pb-2">
                    <span className="font-semibold ev-text-primary">Active Data Connection</span>
                    <button
                      type="button"
                      onClick={() => setStatusOpen(false)}
                      className="ev-text-muted hover:ev-text-primary cursor-pointer"
                      aria-label="Close dataset status"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="space-y-2 ev-text-secondary">
                    <div className="flex justify-between gap-2">
                      <span>Source</span>
                      <span className="font-medium ev-text-primary text-right truncate">
                        {isCustomBundle ? 'Custom JSON Import' : 'Boulder Open Data'}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span>Sessions</span>
                      <span className="font-mono font-semibold tabular-nums ev-text-primary">
                        {(bundle?.kpis.cleanedSessions ?? 0).toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span>Total Energy</span>
                      <span className="font-mono font-semibold tabular-nums ev-accent-blue">
                        {(bundle?.kpis.totalEnergyKwh ?? 0).toLocaleString(undefined, { maximumFractionDigits: 0 })} kWh
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span>Simulated PKR</span>
                      <span className="font-medium ev-text-primary">
                        {bundle?.includesSimulatedColumns ? 'Included' : 'Pending approval'}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span>ML Metrics</span>
                      <span className="font-medium ev-text-primary">
                        {bundle?.regression ? 'Loaded' : 'Pending NB 08–09'}
                      </span>
                    </div>
                  </div>
                  <div className="pt-2 border-t ev-border flex items-center justify-between gap-2">
                    <span className="text-[11px] font-mono ev-text-muted">
                      Schema v{bundle?.schemaVersion ?? '1.0'}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setStatusOpen(false);
                        handleSelectPage('data-quality');
                      }}
                      className="font-semibold ev-accent-blue hover:underline cursor-pointer"
                    >
                      View DQ Audit →
                    </button>
                  </div>
                </div>
              )}
            </div>

            {isCustomBundle && (
              <button
                type="button"
                onClick={handleClearBundle}
                className="ev-btn-secondary inline-flex items-center gap-1 px-3 py-2 text-xs whitespace-nowrap shrink-0 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                Reset
              </button>
            )}
            <button
              type="button"
              onClick={handleTriggerUpload}
              className="ev-btn-primary inline-flex items-center gap-1.5 px-3.5 py-2 text-xs whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{bundle ? 'Update Dataset' : 'Import Dataset'}</span>
            </button>
          </div>
        </header>

        {/* Inline Error Message (no window.alert) */}
        {bundleError && (
          <div className="mx-4 sm:mx-6 lg:mx-10 mt-4 px-4 py-3 bg-[#DC2626]/10 border border-[#DC2626]/30 rounded-lg text-xs ev-loss flex items-center justify-between gap-4">
            <span>{bundleError}</span>
            <button
              type="button"
              onClick={() => setBundleError(null)}
              className="font-semibold hover:underline whitespace-nowrap cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Active Page Viewport */}
        <main key={activePage} className="ev-page-enter flex-1 w-full max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-10">
          {isImporting ? (
            <DashboardSkeleton />
          ) : (
            <>
              {activePage === 'data-analysis' && <DataAnalysisView bundle={bundle} />}
              {activePage === 'energy-consumption' && <EnergyConsumptionView bundle={bundle} />}
              {activePage === 'demand-prediction' && <DemandPredictionView bundle={bundle} />}
              {activePage === 'station-performance' && <StationPerformanceView bundle={bundle} />}
              {activePage === 'profit-analysis' && (
                <ProfitAnalysisView
                  bundle={bundle}
                  financialAssumptions={financialAssumptions}
                  onChangeFinancialAssumptions={setFinancialAssumptions}
                />
              )}
              {activePage === 'machine-learning' && <MachineLearningView bundle={bundle} />}
              {activePage === 'big-data' && <BigDataView />}
              {activePage === 'streaming' && <StreamingView bundle={bundle} />}
              {activePage === 'data-quality' && <DataQualityView bundle={bundle} />}
              {activePage === 'power-bi' && <PowerBiView bundle={bundle} onNotify={pushToast} />}
              {activePage === 'reports' && (
                <ReportsView
                  bundle={bundle}
                  checkedIds={checkedIds}
                  onToggle={handleToggleChecklist}
                  onReset={handleResetChecklist}
                  onNotify={pushToast}
                />
              )}
              {activePage === 'about' && <AboutView />}
            </>
          )}
        </main>

        {enterpriseFooter}
      </div>
      )}

      <ToastViewport toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AppShell />
    </ThemeProvider>
  );
}
