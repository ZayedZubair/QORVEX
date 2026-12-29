import { useMemo, useState } from 'react';
import { BatteryCharging, Flame, Gauge, MapPin, Search, SlidersHorizontal } from 'lucide-react';
import {
  Area,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { WebAnalyticsBundle } from '../data/analyticsBundle';
import { useTheme } from '../context/ThemeContext';
import { DataOriginLabel } from './DataOriginLabel';
import { EnergyHeatmap } from './EnergyHeatmap';
import { PageHero, SectionHeader } from './PagePrimitives';
import { Reveal } from './Reveal';

interface EnergyConsumptionViewProps {
  bundle: WebAnalyticsBundle | null;
}

const YEAR_RANGES = [
  { key: 'all', label: 'All (2018–2023)' },
  { key: 'early', label: '2018–2020' },
  { key: 'recent', label: '2021–2023' },
  { key: '2023', label: '2023 (11 mo)' },
] as const;

type YearRangeKey = (typeof YEAR_RANGES)[number]['key'];

export function EnergyConsumptionView({ bundle }: EnergyConsumptionViewProps) {
  const { chart } = useTheme();
  const [yearRange, setYearRange] = useState<YearRangeKey>('all');
  const [operatorFilter, setOperatorFilter] = useState('All');
  const [heatmapMetric, setHeatmapMetric] = useState<'energyKwh' | 'sessions'>('energyKwh');
  const [stationSearch, setStationSearch] = useState('');

  const allMonthly = bundle?.monthlyTrends ?? [];
  const allStations = bundle?.stationMetrics ?? [];

  const filteredMonthly = useMemo(() => {
    return allMonthly.filter((m) => {
      const yr = Number(m.period.slice(0, 4));
      if (yearRange === 'early') return yr >= 2018 && yr <= 2020;
      if (yearRange === 'recent') return yr >= 2021 && yr <= 2023;
      if (yearRange === '2023') return yr === 2023;
      return true;
    });
  }, [allMonthly, yearRange]);

  const operators = useMemo(() => ['All', ...Array.from(new Set(allStations.map((s) => s.operator))).sort()], [allStations]);

  const filteredStations = useMemo(() => {
    const q = stationSearch.trim().toLowerCase();
    return allStations.filter(
      (s) => (operatorFilter === 'All' || s.operator === operatorFilter) && (!q || s.stationName.toLowerCase().includes(q)),
    );
  }, [allStations, operatorFilter, stationSearch]);

  const summary = useMemo(() => {
    const totalEnergy = filteredMonthly.reduce((acc, m) => acc + m.energyKwh, 0);
    const totalSessions = filteredMonthly.reduce((acc, m) => acc + m.sessions, 0);
    const avgPerSession = totalSessions > 0 ? totalEnergy / totalSessions : 0;
    const peakMonth = filteredMonthly.reduce(
      (best, cur) => (!best || cur.energyKwh > best.energyKwh ? cur : best),
      null as (typeof filteredMonthly)[number] | null,
    );
    return { totalEnergy, totalSessions, avgPerSession, peakMonth };
  }, [filteredMonthly]);

  const topStationsChart = filteredStations.slice(0, 10).map((s) => ({
    ...s,
    shortName: s.stationName.replace(/^BOULDER \/ |^COMM VITALITY \/ |^MUNICIPAL SC \/ |^BOULDERJUNCTION \/ /, ''),
  }));

  const operatorEnergy = useMemo(() => {
    const map = new Map<string, { operator: string; energyKwh: number; sessions: number; count: number }>();
    for (const s of allStations) {
      const cur = map.get(s.operator) ?? { operator: s.operator, energyKwh: 0, sessions: 0, count: 0 };
      cur.energyKwh += s.energyKwh;
      cur.sessions += s.sessions;
      cur.count += 1;
      map.set(s.operator, cur);
    }
    return Array.from(map.values()).sort((a, b) => b.energyKwh - a.energyKwh);
  }, [allStations]);

  return (
    <div className="space-y-10">
      <Reveal immediate>
        <PageHero
          kicker="Page 03 · Energy Analytics"
          title="Delivered Energy, Seasonal Intensity &amp; Station Load"
          description="Analyze verified kWh delivery across 71 months, inspect thermal seasonal heatmaps, and compare energy consumption across operators and stations."
          rightSlot={
            <div className="flex flex-wrap items-center gap-1 p-1 bg-white/10 border border-white/15 rounded-xl">
              {YEAR_RANGES.map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setYearRange(opt.key)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                    yearRange === opt.key ? 'bg-[#2563EB] text-white' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          }
        />
      </Reveal>

      {/* Light KPI Cards */}
      <Reveal>
        <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {[
            { label: 'Filtered Energy', value: summary.totalEnergy ? `${summary.totalEnergy.toLocaleString(undefined, { maximumFractionDigits: 0 })} kWh` : 'Pending', sub: `${filteredMonthly.length} months selected`, origin: 'Original' as const, icon: BatteryCharging, color: 'ev-accent-blue' },
            { label: 'Avg / Session', value: summary.totalSessions ? `${summary.avgPerSession.toFixed(2)} kWh` : 'Pending', sub: `${summary.totalSessions.toLocaleString()} sessions`, origin: 'Calculated' as const, icon: Gauge, color: 'ev-accent-teal' },
            { label: 'Peak Month', value: summary.peakMonth ? `${(summary.peakMonth.energyKwh / 1000).toFixed(1)}k kWh` : 'Pending', sub: summary.peakMonth ? summary.peakMonth.period : '—', origin: 'Original' as const, icon: Flame, color: 'ev-amber' },
            { label: 'Matching Stations', value: `${filteredStations.length}`, sub: operatorFilter === 'All' ? 'All 4 operators' : operatorFilter, origin: 'Original' as const, icon: MapPin, color: 'ev-profit' },
          ].map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <Reveal key={stat.label} delayMs={idx * 40}>
                <div className="ev-card ev-card-hover p-5 space-y-3 h-full">
                  <div className="flex items-center justify-between text-xs ev-text-muted">
                    <span className="inline-flex items-center gap-1.5">
                      <Icon className={`w-3.5 h-3.5 ${stat.color}`} />
                      {stat.label}
                    </span>
                    <DataOriginLabel origin={stat.origin} />
                  </div>
                  <p className="text-2xl font-semibold font-mono tabular-nums ev-text-primary">{stat.value}</p>
                  <p className="text-xs ev-text-muted font-mono">{stat.sub}</p>
                </div>
              </Reveal>
            );
          })}
        </section>
      </Reveal>

      {/* Thermal Heatmap */}
      <Reveal>
        <section className="ev-card p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <SectionHeader
              kicker="Thermal Matrix"
              title="Year × Month Energy Consumption"
              description="Dec 2023 is not published in the City of Boulder FeatureServer snapshot."
            />
            <div className="flex items-center gap-0.5 ev-seg shrink-0 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setHeatmapMetric('energyKwh')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  heatmapMetric === 'energyKwh' ? 'ev-seg-active' : 'ev-seg-idle'
                }`}
              >
                kWh
              </button>
              <button
                type="button"
                onClick={() => setHeatmapMetric('sessions')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  heatmapMetric === 'sessions' ? 'ev-seg-active' : 'ev-seg-idle'
                }`}
              >
                Sessions
              </button>
            </div>
          </div>
          <EnergyHeatmap trends={filteredMonthly} metric={heatmapMetric} />
        </section>
      </Reveal>

      {/* Dual Axis Trend + Operator Breakdown */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        <Reveal className="xl:col-span-7">
          <div className="ev-card p-6 h-full flex flex-col">
            <div className="flex items-baseline justify-between gap-2 mb-4">
              <div>
                <h2 className="text-sm font-semibold ev-text-primary">Energy (kWh) vs Session Volume</h2>
                <p className="text-xs ev-text-muted mt-0.5">Dual-axis comparison across the selected timeframe</p>
              </div>
              <DataOriginLabel origin="Original" />
            </div>
            <div className="flex-1 min-h-[280px]">
              <ResponsiveContainer width="100%" height={280}>
                <ComposedChart data={filteredMonthly} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="ecMixedGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={chart.blue} stopOpacity={0.22} />
                      <stop offset="95%" stopColor={chart.teal} stopOpacity={0.01} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={chart.grid} vertical={false} />
                  <XAxis dataKey="period" tick={chart.axisTick} minTickGap={20} />
                  <YAxis yAxisId="left" tick={chart.axisTick} tickFormatter={(v) => `${Math.round(Number(v) / 1000)}k`} />
                  <YAxis yAxisId="right" orientation="right" tick={chart.axisTick} />
                  <Tooltip contentStyle={chart.tooltipStyle} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Area yAxisId="left" type="monotone" dataKey="energyKwh" name="Energy (kWh)" stroke={chart.blue} strokeWidth={2.2} fill="url(#ecMixedGrad)" />
                  <Line yAxisId="right" type="monotone" dataKey="sessions" name="Sessions" stroke={chart.teal} strokeWidth={2} dot={false} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>
        </Reveal>

        <Reveal delayMs={60} className="xl:col-span-5">
          <div className="ev-card p-6 h-full flex flex-col">
            <div className="flex items-baseline justify-between gap-2 mb-4">
              <div>
                <h2 className="text-sm font-semibold ev-text-primary">Energy by Operator Prefix</h2>
                <p className="text-xs ev-text-muted mt-0.5">Cumulative kWh across all 50 stations</p>
              </div>
              <DataOriginLabel origin="Calculated" />
            </div>
            <div className="flex-1 min-h-[280px]">
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={operatorEnergy} layout="vertical" margin={{ top: 8, right: 20, left: 10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={chart.grid} horizontal={false} />
                  <XAxis type="number" tick={chart.axisTick} tickFormatter={(v) => `${Math.round(Number(v) / 1000)}k`} />
                  <YAxis type="category" dataKey="operator" width={118} tick={chart.axisTickStrong} />
                  <Tooltip contentStyle={chart.tooltipStyle} formatter={(val) => `${Number(val ?? 0).toLocaleString()} kWh`} />
                  <Bar dataKey="energyKwh" name="Energy (kWh)" radius={[0, 5, 5, 0]}>
                    {operatorEnergy.map((op, i) => (
                      <Cell key={op.operator} fill={i === 0 ? chart.blue : i === 1 ? chart.teal : i === 2 ? chart.barSecondary : chart.barMuted} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Station Comparison */}
      <Reveal>
        <section className="ev-card p-6 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <SectionHeader kicker="Station Comparison" title="Top Stations by Energy Delivered" />
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <SlidersHorizontal className="w-3.5 h-3.5 ev-text-muted absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  value={operatorFilter}
                  onChange={(e) => setOperatorFilter(e.target.value)}
                  aria-label="Filter by operator"
                  className="ev-input pl-8 pr-3 py-2 text-xs font-medium"
                >
                  {operators.map((op) => (
                    <option key={op} value={op}>{op === 'All' ? 'All Operators' : op}</option>
                  ))}
                </select>
              </div>
              <div className="relative w-full sm:w-56">
                <Search className="w-4 h-4 ev-text-muted absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={stationSearch}
                  onChange={(e) => setStationSearch(e.target.value)}
                  placeholder="Search station..."
                  className="ev-input w-full pl-9 pr-3 py-2 text-xs"
                />
              </div>
            </div>
          </div>

          {topStationsChart.length > 0 && (
            <div className="h-[260px]">
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={topStationsChart} margin={{ top: 6, right: 12, left: 0, bottom: 32 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={chart.grid} vertical={false} />
                  <XAxis dataKey="shortName" tick={chart.axisTick} angle={-18} textAnchor="end" interval={0} height={54} />
                  <YAxis tick={chart.axisTick} tickFormatter={(v) => `${Math.round(Number(v) / 1000)}k`} />
                  <Tooltip contentStyle={chart.tooltipStyle} formatter={(val) => `${Number(val ?? 0).toLocaleString()} kWh`} />
                  <Bar dataKey="energyKwh" name="Energy (kWh)" radius={[5, 5, 0, 0]} fill={chart.blue} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          <div className="overflow-x-auto border-t ev-border pt-2">
            <table className="w-full text-xs text-left font-mono tabular-nums">
              <thead className="ev-table-head font-sans">
                <tr>
                  <th className="py-2.5 px-4 font-medium">Station</th>
                  <th className="py-2.5 px-4 font-medium">Operator</th>
                  <th className="py-2.5 px-4 font-medium">ZIP</th>
                  <th className="py-2.5 px-4 text-right font-medium">Sessions</th>
                  <th className="py-2.5 px-4 text-right font-medium">Total kWh</th>
                  <th className="py-2.5 px-4 text-right font-medium">Avg / Session</th>
                </tr>
              </thead>
              <tbody className="ev-divide-y">
                {filteredStations.map((st) => (
                  <tr key={st.stationName} className="ev-row-hover transition-colors">
                    <td className="py-2.5 px-4 ev-text-primary font-medium whitespace-nowrap">{st.stationName}</td>
                    <td className="py-2.5 px-4 font-sans ev-text-secondary whitespace-nowrap">{st.operator}</td>
                    <td className="py-2.5 px-4 ev-text-muted">{st.zipCode}</td>
                    <td className="py-2.5 px-4 text-right ev-text-secondary">{st.sessions.toLocaleString()}</td>
                    <td className="py-2.5 px-4 text-right font-semibold ev-accent-blue">
                      {st.energyKwh.toLocaleString(undefined, { maximumFractionDigits: 1 })}
                    </td>
                    <td className="py-2.5 px-4 text-right ev-text-secondary">{st.avgEnergyKwh.toFixed(2)} kWh</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </Reveal>
    </div>
  );
}
