import { useMemo, useState } from 'react';
import { Award, BatteryCharging, MapPin, Search, Zap } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from 'recharts';
import { WebAnalyticsBundle } from '../data/analyticsBundle';
import { useTheme } from '../context/ThemeContext';
import { DataOriginLabel } from './DataOriginLabel';
import { PageHero, SectionHeader } from './PagePrimitives';
import { Reveal } from './Reveal';

interface StationPerformanceViewProps {
  bundle: WebAnalyticsBundle | null;
}

type SortKey = 'energyKwh' | 'sessions' | 'avgEnergyKwh';

export function StationPerformanceView({ bundle }: StationPerformanceViewProps) {
  const { chart } = useTheme();
  const [operatorFilter, setOperatorFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<SortKey>('energyKwh');

  const allStations = bundle?.stationMetrics ?? [];

  const operators = useMemo(
    () => ['All', ...Array.from(new Set(allStations.map((s) => s.operator))).sort()],
    [allStations],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...allStations]
      .filter(
        (s) =>
          (operatorFilter === 'All' || s.operator === operatorFilter) &&
          (!q || s.stationName.toLowerCase().includes(q) || s.zipCode.includes(q)),
      )
      .sort((a, b) => b[sortBy] - a[sortBy]);
  }, [allStations, operatorFilter, search, sortBy]);

  const totalEnergy = allStations.reduce((acc, s) => acc + s.energyKwh, 0);
  const topEnergy = useMemo(
    () => (allStations.length ? [...allStations].sort((a, b) => b.energyKwh - a.energyKwh)[0] : undefined),
    [allStations],
  );
  const topSessions = useMemo(
    () => (allStations.length ? [...allStations].sort((a, b) => b.sessions - a.sessions)[0] : undefined),
    [allStations],
  );
  const topAvg = useMemo(
    () => (allStations.length ? [...allStations].sort((a, b) => b.avgEnergyKwh - a.avgEnergyKwh)[0] : undefined),
    [allStations],
  );

  const top10Chart = filtered.slice(0, 10).map((s) => ({
    name: s.stationName.replace(/^BOULDER \/ |^COMM VITALITY \/ |^MUNICIPAL SC \/ |^BOULDERJUNCTION \/ /, ''),
    energyKwh: s.energyKwh,
    sessions: s.sessions,
    avgEnergyKwh: s.avgEnergyKwh,
  }));

  const scatterData = filtered.map((s) => ({
    name: s.stationName,
    sessions: s.sessions,
    avgEnergyKwh: s.avgEnergyKwh,
    energyKwh: s.energyKwh,
  }));

  return (
    <div className="space-y-10">
      <Reveal immediate>
        <PageHero
          kicker="Page 05 · Station Performance"
          title="Station Ranking, Utilization &amp; Efficiency"
          description="Compare session throughput, cumulative kWh delivered, and average session energy across all 50 verified City of Boulder charging stations."
          metaLine={`${allStations.length} active stations · 4 operator prefixes · real cumulative totals (2018–2023)`}
        />
      </Reveal>

      {/* Leader Highlights */}
      <Reveal>
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="ev-card ev-card-hover p-6 space-y-2.5">
            <div className="flex items-center justify-between text-xs ev-text-muted">
              <span className="inline-flex items-center gap-1.5"><Award className="w-4 h-4 ev-accent-blue" /> Highest Energy Delivered</span>
              <DataOriginLabel origin="Original" />
            </div>
            <p className="text-2xl font-semibold font-mono tabular-nums ev-text-primary">
              {topEnergy ? `${topEnergy.energyKwh.toLocaleString(undefined, { maximumFractionDigits: 0 })} kWh` : 'Pending'}
            </p>
            <p className="text-xs font-mono ev-accent-blue truncate">{topEnergy?.stationName ?? '—'}</p>
          </div>

          <div className="ev-card ev-card-hover p-6 space-y-2.5">
            <div className="flex items-center justify-between text-xs ev-text-muted">
              <span className="inline-flex items-center gap-1.5"><Zap className="w-4 h-4 ev-accent-teal" /> Most Demanding Station</span>
              <DataOriginLabel origin="Original" />
            </div>
            <p className="text-2xl font-semibold font-mono tabular-nums ev-text-primary">
              {topSessions ? `${topSessions.sessions.toLocaleString()} sessions` : 'Pending'}
            </p>
            <p className="text-xs font-mono ev-accent-teal truncate">{topSessions?.stationName ?? '—'}</p>
          </div>

          <div className="ev-card ev-card-hover p-6 space-y-2.5">
            <div className="flex items-center justify-between text-xs ev-text-muted">
              <span className="inline-flex items-center gap-1.5"><BatteryCharging className="w-4 h-4 ev-profit" /> Highest Avg / Session</span>
              <DataOriginLabel origin="Calculated" />
            </div>
            <p className="text-2xl font-semibold font-mono tabular-nums ev-text-primary">
              {topAvg ? `${topAvg.avgEnergyKwh.toFixed(2)} kWh` : 'Pending'}
            </p>
            <p className="text-xs font-mono ev-profit truncate">{topAvg?.stationName ?? '—'}</p>
          </div>
        </section>
      </Reveal>

      {/* Comparison Visuals */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        <Reveal className="xl:col-span-7">
          <div className="ev-card p-6 h-full flex flex-col">
            <div className="flex items-baseline justify-between gap-2 mb-4">
              <div>
                <h2 className="text-sm font-semibold ev-text-primary">
                  Top 10 Stations by {sortBy === 'energyKwh' ? 'Total Energy (kWh)' : sortBy === 'sessions' ? 'Sessions' : 'Avg kWh / Session'}
                </h2>
                <p className="text-xs ev-text-muted mt-0.5">Dynamically reflects your active filter &amp; sort metric</p>
              </div>
              <DataOriginLabel origin="Original" />
            </div>
            <div className="flex-1 min-h-[280px]">
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={top10Chart} layout="vertical" margin={{ top: 4, right: 20, left: 10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={chart.grid} horizontal={false} />
                  <XAxis type="number" tick={chart.axisTick} />
                  <YAxis type="category" dataKey="name" width={140} tick={chart.axisTickStrong} />
                  <Tooltip contentStyle={chart.tooltipStyle} />
                  <Bar dataKey={sortBy} name={sortBy === 'energyKwh' ? 'Energy (kWh)' : sortBy === 'sessions' ? 'Sessions' : 'Avg kWh'} radius={[0, 4, 4, 0]}>
                    {top10Chart.map((entry, idx) => (
                      <Cell key={entry.name} fill={idx === 0 ? chart.blue : idx < 3 ? chart.teal : chart.barMuted} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </Reveal>

        <Reveal delayMs={60} className="xl:col-span-5">
          <div className="ev-card p-6 h-full flex flex-col">
            <div className="flex items-baseline justify-between gap-2 mb-4">
              <div>
                <h2 className="text-sm font-semibold ev-text-primary">Sessions vs Avg Energy / Session</h2>
                <p className="text-xs ev-text-muted mt-0.5">Bubble size encodes total delivered kWh</p>
              </div>
              <DataOriginLabel origin="Calculated" />
            </div>
            <div className="flex-1 min-h-[280px]">
              <ResponsiveContainer width="100%" height={280}>
                <ScatterChart margin={{ top: 10, right: 16, left: 0, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={chart.grid} />
                  <XAxis type="number" dataKey="sessions" name="Sessions" tick={chart.axisTick} />
                  <YAxis type="number" dataKey="avgEnergyKwh" name="Avg kWh" tick={chart.axisTick} />
                  <ZAxis type="number" dataKey="energyKwh" range={[40, 320]} name="Total kWh" />
                  <Tooltip cursor={{ strokeDasharray: '3 3', stroke: chart.blue }} contentStyle={chart.tooltipStyle} />
                  <Scatter name="Stations" data={scatterData} fill={chart.blue} fillOpacity={0.72} />
                </ScatterChart>
              </ResponsiveContainer>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Filterable Detailed Table */}
      <Reveal>
        <section className="space-y-4">
          <SectionHeader
            kicker="Complete Directory"
            title={`All Matching Stations (${filtered.length})`}
            description="Search by station name or Boulder ZIP code, filter by operator prefix, and rank by key utilization metrics."
          />

          <div className="ev-card overflow-hidden">
            <div className="px-5 py-4 border-b ev-border flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {operators.map((op) => (
                  <button
                    key={op}
                    type="button"
                    onClick={() => setOperatorFilter(op)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                      operatorFilter === op
                        ? 'ev-btn-primary border-transparent'
                        : 'ev-panel ev-text-secondary hover:ev-text-primary'
                    }`}
                  >
                    {op}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortKey)}
                  aria-label="Sort stations"
                  className="ev-input px-3 py-1.5 text-xs font-medium"
                >
                  <option value="energyKwh">Sort: Total kWh</option>
                  <option value="sessions">Sort: Sessions</option>
                  <option value="avgEnergyKwh">Sort: Avg / Session</option>
                </select>
                <div className="relative w-full sm:w-56">
                  <Search className="w-4 h-4 ev-text-muted absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search name or ZIP..."
                    className="ev-input w-full pl-9 pr-3 py-1.5 text-xs"
                  />
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left font-mono tabular-nums">
                <thead className="ev-table-head font-sans">
                  <tr>
                    <th className="py-3 px-5 font-medium">#</th>
                    <th className="py-3 px-4 font-medium">Station</th>
                    <th className="py-3 px-4 font-medium">Operator</th>
                    <th className="py-3 px-4 font-medium">ZIP</th>
                    <th className="py-3 px-4 text-right font-medium">Sessions</th>
                    <th className="py-3 px-4 text-right font-medium">Total kWh</th>
                    <th className="py-3 px-4 text-right font-medium">Avg kWh</th>
                    <th className="py-3 px-5 font-medium">Share</th>
                  </tr>
                </thead>
                <tbody className="ev-divide-y">
                  {filtered.map((st, idx) => {
                    const sharePct = totalEnergy > 0 ? (st.energyKwh / totalEnergy) * 100 : 0;
                    return (
                      <tr key={st.stationName} className="ev-row-hover transition-colors">
                        <td className="py-2.5 px-5 ev-text-muted">{idx + 1}</td>
                        <td className="py-2.5 px-4 ev-text-primary font-medium whitespace-nowrap">
                          <span className="inline-flex items-center gap-1.5">
                            <MapPin className="w-3 h-3 ev-accent-blue shrink-0" />
                            {st.stationName}
                          </span>
                        </td>
                        <td className="py-2.5 px-4 font-sans ev-text-secondary whitespace-nowrap">{st.operator}</td>
                        <td className="py-2.5 px-4 ev-text-muted">{st.zipCode}</td>
                        <td className="py-2.5 px-4 text-right ev-text-secondary">{st.sessions.toLocaleString()}</td>
                        <td className="py-2.5 px-4 text-right font-semibold ev-accent-blue">
                          {st.energyKwh.toLocaleString(undefined, { maximumFractionDigits: 1 })}
                        </td>
                        <td className="py-2.5 px-4 text-right ev-text-secondary">{st.avgEnergyKwh.toFixed(2)}</td>
                        <td className="py-2.5 px-5 min-w-[120px]">
                          <div className="flex items-center gap-2">
                            <div className="flex-1 h-1.5 ev-panel rounded-full overflow-hidden border-0">
                              <div
                                className="h-full bg-[#2563EB] rounded-full"
                                style={{ width: `${Math.min(100, sharePct * 6)}%` }}
                              />
                            </div>
                            <span className="text-[11px] ev-text-muted w-9 text-right">{sharePct.toFixed(1)}%</span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </Reveal>
    </div>
  );
}
