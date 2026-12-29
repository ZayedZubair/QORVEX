import { ReactNode } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export type ToastKind = 'success' | 'error' | 'info';

export interface ToastItem {
  id: number;
  kind: ToastKind;
  message: string;
}

interface ToastViewportProps {
  toasts: ToastItem[];
  onDismiss: (id: number) => void;
}

const ICON_MAP: Record<ToastKind, typeof CheckCircle2> = {
  success: CheckCircle2,
  error: AlertCircle,
  info: Info,
};

const BORDER_MAP: Record<ToastKind, string> = {
  success: 'border-[#34D399]/35',
  error: 'border-[#F87171]/35',
  info: 'border-[#3B82F6]/35',
};

const ICON_COLOR: Record<ToastKind, string> = {
  success: 'text-[#34D399]',
  error: 'text-[#F87171]',
  info: 'text-[#60A5FA]',
};

export function ToastViewport({ toasts, onDismiss }: ToastViewportProps) {
  if (!toasts.length) return null;
  return (
    <div
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2.5rem)] pointer-events-none"
      aria-live="polite"
      aria-atomic="false"
    >
      {toasts.map((toast) => {
        const Icon = ICON_MAP[toast.kind];
        return (
          <div
            key={toast.id}
            role="status"
            className={`ev-toast-enter pointer-events-auto flex items-start gap-3 px-4 py-3 rounded-xl border bg-[#0B1220] text-slate-100 shadow-2xl text-xs leading-relaxed ${BORDER_MAP[toast.kind]}`}
          >
            <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${ICON_COLOR[toast.kind]}`} />
            <span className="flex-1 text-slate-100">{toast.message}</span>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="text-slate-400 hover:text-white cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}

interface SectionHeaderProps {
  kicker?: string;
  title: string;
  description?: string;
  action?: ReactNode;
  onDark?: boolean;
}

export function SectionHeader({ kicker, title, description, action, onDark = false }: SectionHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
      <div className="space-y-1">
        {kicker && (
          <p className={`text-[11px] font-semibold uppercase tracking-[0.09em] ${onDark ? 'text-[#2DD4BF]' : 'ev-accent-blue'}`}>
            {kicker}
          </p>
        )}
        <h2 className={`text-xl sm:text-2xl font-semibold tracking-tight text-balance ${onDark ? 'text-white' : 'ev-text-primary'}`}>
          {title}
        </h2>
        {description && (
          <p className={`text-sm max-w-2xl leading-relaxed ${onDark ? 'text-slate-300' : 'ev-text-secondary'}`}>
            {description}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

interface PageHeroProps {
  kicker: string;
  title: string;
  description: string;
  rightSlot?: ReactNode;
  metaLine?: ReactNode;
}

/**
 * Signature Midnight Highlight Band — anchors every page in our Mixed Light/Dark editorial rhythm.
 */
export function PageHero({ kicker, title, description, rightSlot, metaLine }: PageHeroProps) {
  return (
    <section className="ev-hero-surface p-6 sm:p-9 relative overflow-hidden">
      <div className="relative flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-3 max-w-3xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#60A5FA]">{kicker}</p>
          <h1 className="text-2xl sm:text-4xl font-semibold tracking-tight text-white text-balance leading-[1.12]">
            {title}
          </h1>
          <p className="text-sm sm:text-[15px] text-slate-300 leading-relaxed max-w-2xl">{description}</p>
          {metaLine && <div className="pt-1 text-xs text-slate-400 font-mono tabular-nums">{metaLine}</div>}
        </div>
        {rightSlot && <div className="shrink-0">{rightSlot}</div>}
      </div>
    </section>
  );
}

interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
  heightClass?: string;
}

export function EmptyState({ icon, title, description, action, heightClass = 'min-h-[200px]' }: EmptyStateProps) {
  return (
    <div
      className={`${heightClass} flex flex-col items-center justify-center text-center px-6 py-8 border border-dashed ev-border rounded-xl ev-panel`}
    >
      <div className="w-10 h-10 rounded-xl ev-card flex items-center justify-center ev-accent-blue mb-3">
        {icon}
      </div>
      <p className="text-sm font-semibold ev-text-primary">{title}</p>
      <p className="text-xs ev-text-muted mt-1.5 max-w-md leading-relaxed">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading QORVEX analytics bundle">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="w-2 h-2 rounded-full bg-[#2563EB] animate-pulse" aria-hidden="true" />
          <span className="text-xs font-semibold tracking-[0.18em] uppercase ev-text-primary">QORVEX</span>
          <span className="text-xs ev-text-muted">· Intelligence in Every Charge.</span>
        </div>
        <span className="text-xs font-mono ev-text-muted">Loading analytics bundle…</span>
      </div>
      <div className="ev-skeleton h-48 w-full" />
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="ev-skeleton h-28 w-full" />
        ))}
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="ev-skeleton h-72 xl:col-span-7" />
        <div className="ev-skeleton h-72 xl:col-span-5" />
      </div>
    </div>
  );
}
