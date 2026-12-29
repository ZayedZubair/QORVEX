import { useMemo, useState } from 'react';
import { AlertTriangle, BatteryLow, CalendarClock, Database, Search } from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { WebAnalyticsBundle } from '../data/analyticsBundle';
import {
  ALL_STATIONS,
  DATASET_REQUIREMENTS,
  REAL_SAMPLE_ROWS,
  SCHEMA_FIELDS,
  YEAR_DISTRIBUTION,
} from '../data/projectData';
import { useTheme } from '../context/ThemeContext';
import { DataOriginLabel } from './DataOriginLabel';
import { PageHero, SectionHeader } from './PagePrimitives';
import { Reveal } from './Reveal';

interface DataAnalysisViewProps {
  bundle: WebAnalyticsBundle | null;
}

const OPERATORS = ['All', 'BOULDER', 'COMM VITALITY', 'MUNICIPAL SC', 'BOULDERJUNCTION'];

const STATUS_STYLE: Record<string, string> = {
  Pass: 'ev-profit',
  'Partial Gap': 'ev-amber',
  'Simulation Needed': 'ev-loss',
  Derived: 'ev-accent-blue',
};

export function DataAnalysisView({ bundle }: DataAnalysisViewProps) {
  const { chart } = useTheme();
  const [operatorFilter, setOperatorFilter] = useState('All');
  const [stationSearch, setStationSearch] = useState('');
  const [trendMode, setTrendMode] = useState<'yearly' | 'monthly' | 'hourly'>('yearly');

  const filteredStations = useMemo(() => {
    const q = stationSearch.trim().toLowerCase();
    return ALL_STATIONS.filter((name) => {
      const prefix = name.split('/')[0].trim();
      return (operatorFilter === 'All' || prefix === operatorFilter) && (!q || name.toLowerCase().includes(q));
    });
  }, [operatorFilter, stationSearch]);

  const operatorCounts = useMemo(() => {
    const counts: Record<string, number> = { All: ALL_STATIONS.length };
    ALL_STATIONS.forEach((s) => {
      const p = s.split('/')[0].trim();
      counts[p] = (counts[p] || 0) + 1;
    });
    return counts;
  }, []);

  const stationMetricsFiltered = useMemo(() => {
    const list = bundle?.stationMetrics ?? [];
    const q = stationSearch.trim().toLowerCase();
    return list.filter(
      (s) => (operatorFilter === 'All' || s.operator === operatorFilter) && (!q || s.stationName.toLowerCase().includes(q)),
    );
  }, [bundle, operatorFilter, stationSearch]);

  const peakHour = useMemo(() => {
    const hours = bundle?.hourlyDemand;
    if (!hours?.length) return undefined;
    return hours.reduce((best, cur) => (cur.energyKwh > best.energyKwh ? cur : best), hours[0]);
  }, [bundle?.hourlyDemand]);

  const hasMonthly = !!bundle?.monthlyTrends?.length;
  const hasHourly = !!bundle?.hourlyDemand?.length;
  const duplicateCount = bundle?.dataQuality?.rules.find((r) => r.ruleId === 'DQ-05')?.violations;

  return (
    <div className="space-y-10">
      <Reveal immediate>
        <PageHero
          kicker="Page 02 · Dataset Explorer"
          title="Raw Schema, Cleaning Audit &amp; Exploration"
          description="Inspect verified City of Boulder Open Data records, mixed US/ISO timestamps, duplicate tuple diagnostics, and all 17 raw attributes."
          metaLine={`148,136 rows · 17 columns · ${duplicateCount !== undefined ? `${duplicateCount.toLocaleString()} DQ-05 dupes` : 'audit verified'}`}
          rightSlot={
            <div className="flex items-center gap-1 p-1 bg-white/10 border border-white/15 rounded-xl">
              {(['yearly', 'monthly', 'hourly'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setTrendMode(mode)}
                  className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg capitalize transition-colors whitespace-nowrap cursor-pointer ${
                    trendMode === mode ? 'bg-[#2563EB] text-white' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          }
        />
      </Reveal>

      {/* Light Cleaning Summary Cards */}
      <Reveal>
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Raw Rows Verified', value: '148,136', sub: '16 strings + ObjectId2', icon: Database, color: 'ev-accent-blue', origin: 'Original' as const },
            { label: 'Mixed Timestamps', value: '7,816', sub: 'ISO rows from June 2023 onward', icon: CalendarClock, color: 'ev-amber', valueClass: 'ev-amber', origin: 'Original' as const },
            { label: 'Zero-Energy Rows', value: (bundle?.kpis?.zeroEnergySessions ?? 16113).toLocaleString(), sub: '10.9% of total sessions', icon: BatteryLow, color: 'ev-accent-teal', origin: 'Original' as const },
            { label: 'Missing End Times', value: '4', sub: 'Handled in 03_Data_Cleaning.ipynb', icon: AlertTriangle, color: 'ev-loss', valueClass: 'ev-loss', origin: 'Original' as const },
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
                  <p className={`text-2xl font-semibold font-mono tabular-nums ${stat.valueClass ?? 'ev-text-primary'}`}>
                    {stat.value}
                  </p>
                  <p className="text-xs ev-text-muted">{stat.sub}</p>
                </div>
              </Reveal>
            );
          })}
        </section>
      </Reveal>

      {/* Interactive Trend Chart */}
      <Reveal>
        <section className="ev-card p-6">
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-5">
            <div>
              <h2 className="text-base font-semibold ev-text-primary">
                {trendMode === 'yearly'
                  ? 'Yearly Record Volume (US vs ISO Date Formats)'
                  : trendMode === 'monthly'
                  ? 'Monthly Energy Consumption (kWh)'
                  : 'Hourly Charging Session Distribution (00:00–23:00)'}
              </h2>
              <p className="text-xs ev-text-muted mt-0.5">
                {trendMode === 'yearly'
                  ? 'Verified directly from City of Boulder FeatureServer/0 (amber marks ISO format transition)'
                  : trendMode === 'monthly'
                  ? hasMonthly
                    ? '71 verified months from 2018-01 through 2023-11 (kWh delivered)'
                    : 'Requires loaded web_analytics_bundle.json'
                  : hasHourly
                  ? `Peak hour ${String(peakHour?.hour ?? 8).padStart(2, '0')}:00 highlighted in teal`
                  : 'Requires loaded web_analytics_bundle.json'}
              </p>
            </div>
            <DataOriginLabel
              origin={
                trendMode === 'yearly' || (trendMode === 'monthly' && hasMonthly)
                  ? 'Original'
                  : trendMode === 'hourly' && hasHourly
                  ? 'Calculated'
                  : 'Pending'
              }
            />
          </div>

          <div className="min-h-[290px]">
            {trendMode === 'yearly' ? (
              <ResponsiveContainer width="100%" height={290}>
                <BarChart data={YEAR_DISTRIBUTION} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={chart.grid} vertical={false} />
                  <XAxis dataKey="label" tick={chart.axisTick} />
                  <YAxis tick={chart.axisTick} tickFormatter={(v) => `${Math.round(Number(v) / 1000)}k`} />
                  <Tooltip contentStyle={chart.tooltipStyle} formatter={(val) => `${Number(val ?? 0).toLocaleString()} sessions`} />
                  <Bar dataKey="count" name="Sessions" radius={[5, 5, 0, 0]}>
                    {YEAR_DISTRIBUTION.map((item) => (
                      <Cell key={item.label} fill={item.isIso ? chart.amber : chart.blue} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : trendMode === 'monthly' ? (
              hasMonthly ? (
                <ResponsiveContainer width="100%" height={290}>
                  <AreaChart data={bundle!.monthlyTrends} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="daMixedEnergy" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={chart.blue} stopOpacity={0.24} />
                        <stop offset="95%" stopColor={chart.teal} stopOpacity={0.01} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke={chart.grid} vertical={false} />
                    <XAxis dataKey="period" tick={chart.axisTick} minTickGap={24} />
                    <YAxis tick={chart.axisTick} tickFormatter={(v) => `${Math.round(Number(v) / 1000)}k`} />
                    <Tooltip contentStyle={chart.tooltipStyle} formatter={(val) => `${Number(val ?? 0).toLocaleString()} kWh`} />
                    <Area type="monotone" dataKey="energyKwh" name="Energy (kWh)" stroke={chart.blue} strokeWidth={2.2} fill="url(#daMixedEnergy)" />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[290px] flex items-center justify-center text-sm ev-text-muted border border-dashed ev-border rounded-xl">
                  Monthly trend chart will populate after importing your local PySpark export JSON.
                </div>
              )
            ) : hasHourly ? (
              <ResponsiveContainer width="100%" height={290}>
                <BarChart data={bundle!.hourlyDemand} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={chart.grid} vertical={false} />
                  <XAxis dataKey="hour" tickFormatter={(h) => `${h}h`} tick={chart.axisTick} />
                  <YAxis tick={chart.axisTick} tickFormatter={(v) => `${Math.round(Number(v) / 1000)}k`} />
                  <Tooltip contentStyle={chart.tooltipStyle} formatter={(val) => `${Number(val ?? 0).toLocaleString()} kWh`} />
                  <Bar dataKey="energyKwh" name="Energy (kWh)" radius={[5, 5, 0, 0]}>
                    {(bundle?.hourlyDemand ?? []).map((h) => (
                      <Cell key={h.hour} fill={peakHour && h.hour === peakHour.hour ? chart.teal : chart.barMuted} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[290px] flex items-center justify-center text-sm ev-text-muted border border-dashed ev-border rounded-xl">
                Hourly demand chart will populate after importing your local PySpark export JSON.
              </div>
            )}
          </div>
        </section>
      </Reveal>

      {/* Station Directory */}
      <Reveal>
        <section className="ev-card p-6 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold ev-text-primary">Station-Wise Exploration (50 Verified Stations)</h2>
              <p className="text-xs ev-text-muted mt-0.5">Filter by operator prefix or search station names</p>
            </div>
            <div className="relative w-full lg:w-64">
              <Search className="w-4 h-4 ev-text-muted absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={stationSearch}
                onChange={(e) => setStationSearch(e.target.value)}
                placeholder="Filter stations..."
                className="ev-input w-full pl-9 pr-3 py-2 text-xs"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {OPERATORS.map((op) => {
              const active = operatorFilter === op;
              return (
                <button
                  key={op}
                  type="button"
                  onClick={() => setOperatorFilter(op)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active ? 'ev-btn-primary border-transparent' : 'ev-panel ev-text-secondary hover:ev-text-primary'
                  }`}
                >
                  {op} ({operatorCounts[op] ?? 0})
                </button>
              );
            })}
          </div>

          {stationMetricsFiltered.length > 0 ? (
            <div className="overflow-x-auto border-t ev-border pt-2">
              <table className="w-full text-xs text-left font-mono tabular-nums">
                <thead className="ev-table-head font-sans">
                  <tr>
                    <th className="py-2.5 px-4 font-medium">Station</th>
                    <th className="py-2.5 px-4 font-medium">ZIP</th>
                    <th className="py-2.5 px-4 text-right font-medium">Sessions</th>
                    <th className="py-2.5 px-4 text-right font-medium">Total kWh</th>
                    <th className="py-2.5 px-4 text-right font-medium">Avg kWh</th>
                  </tr>
                </thead>
                <tbody className="ev-divide-y">
                  {stationMetricsFiltered.slice(0, 25).map((st) => (
                    <tr key={st.stationName} className="ev-row-hover transition-colors">
                      <td className="py-2.5 px-4 ev-text-primary font-medium whitespace-nowrap">{st.stationName}</td>
                      <td className="py-2.5 px-4 ev-text-muted">{st.zipCode}</td>
                      <td className="py-2.5 px-4 text-right ev-text-secondary">{st.sessions.toLocaleString()}</td>
                      <td className="py-2.5 px-4 text-right font-semibold ev-accent-blue">
                        {st.energyKwh.toLocaleString(undefined, { maximumFractionDigits: 1 })}
                      </td>
                      <td className="py-2.5 px-4 text-right ev-text-secondary">{st.avgEnergyKwh.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-1.5 pt-2 border-t ev-border">
              {filteredStations.map((station) => (
                <div key={station} className="py-1.5 text-xs font-mono ev-text-secondary border-b ev-border-subtle truncate">
                  {station}
                </div>
              ))}
            </div>
          )}
        </section>
      </Reveal>

      {/* Requirements & Schema */}
      <Reveal>
        <section className="space-y-4">
          <SectionHeader kicker="Field Audit" title="Instructor Dataset Requirements" />
          <div className="ev-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="ev-table-head text-xs font-medium">
                  <tr>
                    <th className="py-3 px-6">Requirement</th>
                    <th className="py-3 px-4 whitespace-nowrap">Status</th>
                    <th className="py-3 px-6">Verified Evidence / Gap</th>
                  </tr>
                </thead>
                <tbody className="ev-divide-y">
                  {DATASET_REQUIREMENTS.map((row) => (
                    <tr key={row.requirement} className="ev-row-hover transition-colors">
                      <td className="py-3 px-6 font-medium ev-text-primary whitespace-nowrap">{row.requirement}</td>
                      <td className={`py-3 px-4 text-xs font-semibold whitespace-nowrap ${STATUS_STYLE[row.status]}`}>{row.status}</td>
                      <td className="py-3 px-6 text-xs ev-text-secondary">{row.detail}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </Reveal>

      <Reveal>
        <section className="ev-card overflow-hidden">
          <div className="px-6 py-4 border-b ev-border">
            <h2 className="text-base font-semibold ev-text-primary">Verified 17-Column Raw Schema &amp; Sample Records</h2>
            <p className="text-xs ev-text-muted mt-0.5">All 16 attribute columns arrive as strings; ObjectID resets at row 148,136 → 77941</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left font-mono">
              <thead className="ev-table-head font-sans">
                <tr>
                  <th className="py-2.5 px-6 font-medium">Field Name</th>
                  <th className="py-2.5 px-4 font-medium">Type</th>
                  <th className="py-2.5 px-4 text-right font-medium">Unique</th>
                  <th className="py-2.5 px-4 text-right font-medium">Nulls</th>
                  <th className="py-2.5 px-4 font-sans font-medium">Role</th>
                  <th className="py-2.5 px-6 font-sans font-medium">Audit Note</th>
                </tr>
              </thead>
              <tbody className="ev-divide-y tabular-nums">
                {SCHEMA_FIELDS.map((field) => (
                  <tr key={field.name} className="ev-row-hover transition-colors">
                    <td className="py-2.5 px-6 font-medium ev-text-primary whitespace-nowrap">{field.name}</td>
                    <td className="py-2.5 px-4 ev-text-muted">{field.arcgisType}</td>
                    <td className="py-2.5 px-4 text-right ev-text-secondary">{field.uniqueCount}</td>
                    <td className="py-2.5 px-4 text-right ev-text-secondary">{field.nullCount}</td>
                    <td className="py-2.5 px-4 font-sans ev-accent-teal whitespace-nowrap">{field.role}</td>
                    <td className="py-2.5 px-6 font-sans ev-text-secondary">{field.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="border-t ev-border overflow-x-auto">
            <table className="w-full text-xs text-left font-mono tabular-nums">
              <thead className="ev-table-head">
                <tr>
                  <th className="py-2.5 px-4 text-right font-medium">ObjectId2</th>
                  <th className="py-2.5 px-4 text-right font-medium">ObjectID</th>
                  <th className="py-2.5 px-4 font-medium">Station_Name</th>
                  <th className="py-2.5 px-4 font-medium">Start_Date___Time</th>
                  <th className="py-2.5 px-4 text-right font-medium">Energy__kWh_</th>
                  <th className="py-2.5 px-4 font-medium">Port_Type</th>
                </tr>
              </thead>
              <tbody className="ev-divide-y">
                {REAL_SAMPLE_ROWS.map((row) => (
                  <tr key={row.ObjectId2} className="ev-row-hover transition-colors">
                    <td className="py-2.5 px-4 text-right ev-text-secondary">{row.ObjectId2}</td>
                    <td className="py-2.5 px-4 text-right ev-amber">{row.ObjectID}</td>
                    <td className="py-2.5 px-4 ev-text-primary whitespace-nowrap">{row.Station_Name}</td>
                    <td className="py-2.5 px-4 whitespace-nowrap ev-text-muted">{row.Start_Date___Time}</td>
                    <td className="py-2.5 px-4 text-right ev-accent-blue font-semibold">{row.Energy__kWh_}</td>
                    <td className="py-2.5 px-4 ev-text-secondary">{row.Port_Type}</td>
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
