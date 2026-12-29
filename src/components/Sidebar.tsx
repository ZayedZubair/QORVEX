import {
  Activity,
  BarChart3,
  BatteryCharging,
  Brain,
  Database,
  DollarSign,
  FileBarChart2,
  FileText,
  Info,
  LayoutDashboard,
  MapPin,
  PanelLeftClose,
  PanelLeftOpen,
  ShieldCheck,
  TrendingUp,
  X,
} from 'lucide-react';
import { QorvexLogo } from './QorvexLogo';

export type NavKey =
  | 'overview'
  | 'data-analysis'
  | 'energy-consumption'
  | 'demand-prediction'
  | 'station-performance'
  | 'profit-analysis'
  | 'machine-learning'
  | 'big-data'
  | 'streaming'
  | 'data-quality'
  | 'power-bi'
  | 'reports'
  | 'about';

export const SIDEBAR_ITEMS: { key: NavKey; label: string; group: string; icon: typeof LayoutDashboard }[] = [
  { key: 'overview', label: 'Overview', group: 'Analytics', icon: LayoutDashboard },
  { key: 'data-analysis', label: 'Dataset Explorer', group: 'Analytics', icon: BarChart3 },
  { key: 'energy-consumption', label: 'Energy Analytics', group: 'Analytics', icon: BatteryCharging },
  { key: 'demand-prediction', label: 'Demand Analysis', group: 'Analytics', icon: TrendingUp },
  { key: 'station-performance', label: 'Station Performance', group: 'Analytics', icon: MapPin },
  { key: 'profit-analysis', label: 'Profit Analysis', group: 'Analytics', icon: DollarSign },
  { key: 'machine-learning', label: 'Machine Learning', group: 'Engineering', icon: Brain },
  { key: 'big-data', label: 'Big Data Processing', group: 'Engineering', icon: Database },
  { key: 'streaming', label: 'Streaming', group: 'Engineering', icon: Activity },
  { key: 'data-quality', label: 'Data Quality', group: 'Engineering', icon: ShieldCheck },
  { key: 'power-bi', label: 'Power BI', group: 'Delivery', icon: FileBarChart2 },
  { key: 'reports', label: 'Reports', group: 'Delivery', icon: FileText },
  { key: 'about', label: 'About Project', group: 'Delivery', icon: Info },
];

const GROUPS = ['Analytics', 'Engineering', 'Delivery'];

interface SidebarProps {
  activePage: NavKey;
  onSelect: (key: NavKey) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  hasBundle: boolean;
  sessionCount?: number;
}

export function Sidebar({
  activePage,
  onSelect,
  mobileOpen,
  onCloseMobile,
  collapsed,
  onToggleCollapse,
  hasBundle,
  sessionCount,
}: SidebarProps) {
  const renderNav = (isCompact: boolean) => (
    <div className="flex flex-col h-full ev-sidebar select-none">
      {/* Brand mark */}
      <div className={`h-16 border-b ev-border flex items-center shrink-0 ${isCompact ? 'justify-center px-2' : 'justify-between px-4'}`}>
        <button
          type="button"
          onClick={() => {
            onSelect('overview');
            onCloseMobile();
          }}
          title="QORVEX — Intelligence in Every Charge."
          aria-label="QORVEX Home"
          className="cursor-pointer whitespace-nowrap min-w-0"
        >
          <QorvexLogo compact={isCompact} size="md" />
        </button>

        {!isCompact && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="lg:hidden p-1.5 rounded-lg ev-text-muted hover:ev-text-primary cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Navigation groups */}
      <nav className={`flex-1 overflow-y-auto py-4 space-y-5 ${isCompact ? 'px-2' : 'px-3'}`} aria-label="Sidebar navigation">
        {GROUPS.map((group) => {
          const items = SIDEBAR_ITEMS.filter((i) => i.group === group);
          return (
            <div key={group} className="space-y-0.5">
              {!isCompact && (
                <p className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] ev-text-subtle">
                  {group}
                </p>
              )}
              {items.map((item) => {
                const Icon = item.icon;
                const active = activePage === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    title={isCompact ? item.label : undefined}
                    aria-label={item.label}
                    aria-current={active ? 'page' : undefined}
                    onClick={() => {
                      onSelect(item.key);
                      onCloseMobile();
                    }}
                    className={`w-full flex items-center rounded-lg border text-[13px] font-medium transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                      isCompact ? 'justify-center px-2 py-2.5' : 'gap-2.5 px-3 py-2'
                    } ${active ? 'ev-sidebar-active font-semibold' : 'ev-sidebar-idle'}`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    {!isCompact && <span className="truncate">{item.label}</span>}
                  </button>
                );
              })}
            </div>
          );
        })}
      </nav>

      {/* Bottom status + collapse toggle */}
      <div className="border-t ev-border p-3 space-y-2 shrink-0">
        {!isCompact && (
          <div className="px-2.5 py-2 rounded-lg ev-panel text-[11px] space-y-0.5">
            <p className="font-semibold ev-text-primary truncate">Boulder Open Data (CC0)</p>
            <p className="ev-text-muted font-mono tabular-nums truncate">
              {hasBundle ? `${(sessionCount ?? 148136).toLocaleString()} sessions` : 'Audit baseline'}
            </p>
          </div>
        )}

        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={isCompact ? 'Expand sidebar' : 'Collapse sidebar'}
          title={isCompact ? 'Expand sidebar' : 'Collapse sidebar'}
          className={`hidden lg:flex w-full items-center rounded-lg text-xs font-medium ev-sidebar-idle transition-colors cursor-pointer ${
            isCompact ? 'justify-center p-2' : 'gap-2 px-2.5 py-2'
          }`}
        >
          {isCompact ? <PanelLeftOpen className="w-4 h-4 shrink-0" /> : <PanelLeftClose className="w-4 h-4 shrink-0" />}
          {!isCompact && <span>Collapse</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside
        className={`hidden lg:block shrink-0 h-screen sticky top-0 border-r ev-border transition-[width] duration-200 ease-out ${
          collapsed ? 'w-[72px]' : 'w-60'
        }`}
      >
        {renderNav(collapsed)}
      </aside>

      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-40 flex">
          <button
            type="button"
            aria-label="Close overlay"
            onClick={onCloseMobile}
            className="fixed inset-0 bg-[#0B1220]/60 backdrop-blur-[2px] cursor-pointer"
          />
          <aside className="relative w-64 max-w-[82vw] h-full border-r ev-border shadow-2xl z-50">
            {renderNav(false)}
          </aside>
        </div>
      )}
    </>
  );
}
