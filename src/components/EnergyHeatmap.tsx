import { useMemo, useState } from 'react';
import { MonthlyTrendPoint } from '../data/analyticsBundle';
import { useTheme } from '../context/ThemeContext';

interface EnergyHeatmapProps {
  trends: MonthlyTrendPoint[];
  metric?: 'energyKwh' | 'sessions';
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function cellStyle(value: number | undefined, max: number, isDark: boolean): { bg: string; text: string; border: string } {
  if (value === undefined) {
    return isDark
      ? { bg: '#0B1324', text: '#475569', border: 'rgba(148,163,184,0.08)' }
      : { bg: '#F4F6F9', text: '#94A3B8', border: '#E5E8EE' };
  }
  const ratio = max > 0 ? value / max : 0;
  if (isDark) {
    if (ratio >= 0.85) return { bg: '#2DD4BF', text: '#041215', border: '#2DD4BF' };
    if (ratio >= 0.65) return { bg: '#0D9488', text: '#FFFFFF', border: '#14B8A6' };
    if (ratio >= 0.45) return { bg: '#2563EB', text: '#FFFFFF', border: '#3B82F6' };
    if (ratio >= 0.25) return { bg: '#1E40AF', text: '#E2E8F0', border: '#2563EB' };
    if (ratio >= 0.12) return { bg: '#172A46', text: '#CBD5E1', border: '#243B5E' };
    return { bg: '#111C30', text: '#94A3B8', border: '#1E293B' };
  }
  if (ratio >= 0.85) return { bg: '#0F172A', text: '#FFFFFF', border: '#0F172A' };
  if (ratio >= 0.65) return { bg: '#1D4ED8', text: '#FFFFFF', border: '#1D4ED8' };
  if (ratio >= 0.45) return { bg: '#2563EB', text: '#FFFFFF', border: '#2563EB' };
  if (ratio >= 0.25) return { bg: '#0D9488', text: '#FFFFFF', border: '#0D9488' };
  if (ratio >= 0.12) return { bg: '#CCFBF1', text: '#115E59', border: '#99F6E4' };
  return { bg: '#EFF6FF', text: '#1E3A8A', border: '#DBEAFE' };
}

export function EnergyHeatmap({ trends, metric = 'energyKwh' }: EnergyHeatmapProps) {
  const { isDark } = useTheme();
  const [hovered, setHovered] = useState<{ year: string; monthIdx: number; row?: MonthlyTrendPoint } | null>(null);

  const legendSwatches = isDark
    ? ['#111C30', '#172A46', '#1E40AF', '#2563EB', '#0D9488', '#2DD4BF']
    : ['#EFF6FF', '#CCFBF1', '#0D9488', '#2563EB', '#1D4ED8', '#0F172A'];

  const { years, lookup, maxVal } = useMemo(() => {
    const map = new Map<string, MonthlyTrendPoint>();
    const yrSet = new Set<string>();
    let max = 0;
    for (const row of trends) {
      const [yr] = row.period.split('-');
      yrSet.add(yr);
      map.set(row.period, row);
      if (row[metric] > max) max = row[metric];
    }
    return {
      years: Array.from(yrSet).sort(),
      lookup: map,
      maxVal: max,
    };
  }, [trends, metric]);

  if (!years.length) {
    return (
      <div className="h-[220px] flex items-center justify-center text-xs ev-text-muted border border-dashed ev-border rounded-xl">
        No monthly records match the current filter.
      </div>
    );
  }

  return (
    <div className="space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="ev-text-secondary font-mono tabular-nums min-h-[18px]">
          {hovered?.row ? (
            <span>
              <strong className="ev-text-primary">{hovered.row.period}</strong> ·{' '}
              <span className="ev-accent-blue font-semibold">
                {hovered.row.energyKwh.toLocaleString(undefined, { maximumFractionDigits: 1 })} kWh
              </span>{' '}
              · {hovered.row.sessions.toLocaleString()} sessions
            </span>
          ) : (
            <span className="font-sans ev-text-muted">Hover any month cell to inspect exact kWh and session count</span>
          )}
        </div>
        <div className="flex items-center gap-1.5 text-[11px] ev-text-muted">
          <span>Low</span>
          {legendSwatches.map((c) => (
            <span key={c} className="w-3 h-3 rounded-[3px]" style={{ backgroundColor: c }} aria-hidden="true" />
          ))}
          <span>Peak</span>
        </div>
      </div>

      <div className="overflow-x-auto pb-1">
        <div className="min-w-[600px]">
          <div className="grid grid-cols-[54px_repeat(12,minmax(0,1fr))] gap-1.5 mb-1.5">
            <div />
            {MONTHS.map((m) => (
              <div key={m} className="text-center text-[11px] font-medium ev-text-muted">
                {m}
              </div>
            ))}
          </div>

          <div className="space-y-1.5">
            {years.map((yr) => (
              <div key={yr} className="grid grid-cols-[54px_repeat(12,minmax(0,1fr))] gap-1.5 items-center">
                <div className="text-xs font-mono font-semibold ev-text-primary tabular-nums">{yr}</div>
                {MONTHS.map((mName, mIdx) => {
                  const key = `${yr}-${String(mIdx + 1).padStart(2, '0')}`;
                  const row = lookup.get(key);
                  const val = row ? row[metric] : undefined;
                  const style = cellStyle(val, maxVal, isDark);
                  const label =
                    val === undefined
                      ? `${mName} ${yr}: no data`
                      : metric === 'energyKwh'
                      ? `${mName} ${yr}: ${val.toLocaleString(undefined, { maximumFractionDigits: 0 })} kWh`
                      : `${mName} ${yr}: ${val.toLocaleString()} sessions`;
                  return (
                    <button
                      key={key}
                      type="button"
                      title={label}
                      aria-label={label}
                      onMouseEnter={() => setHovered({ year: yr, monthIdx: mIdx, row })}
                      onMouseLeave={() => setHovered(null)}
                      onFocus={() => setHovered({ year: yr, monthIdx: mIdx, row })}
                      style={{ backgroundColor: style.bg, color: style.text, borderColor: style.border }}
                      className="h-9 rounded-md border font-mono tabular-nums text-[10px] font-semibold transition-transform duration-150 hover:scale-[1.06] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#2563EB] cursor-default flex items-center justify-center"
                    >
                      {val === undefined
                        ? '—'
                        : metric === 'energyKwh'
                        ? `${Math.round(val / 1000)}k`
                        : val >= 1000
                        ? `${(val / 1000).toFixed(1)}k`
                        : val}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
