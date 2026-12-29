import { useMemo, useState } from 'react';
import { Activity, Layers, SlidersHorizontal } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { WebAnalyticsBundle } from '../data/analyticsBundle';
import { useTheme } from '../context/ThemeContext';
import { DataOriginLabel } from './DataOriginLabel';
import { EmptyState, PageHero } from './PagePrimitives';
import { Reveal } from './Reveal';

interface DemandPredictionViewProps {
  bundle: WebAnalyticsBundle | null;
}

export function DemandPredictionView({ bundle }: DemandPredictionViewProps) {
  const { chart } = useTheme();
  const demand = bundle?.demand;
  const [testEnergy, setTestEnergy] = useState(18);
  const [p33Input, setP33Input] = useState(demand?.p33ThresholdKwh ?? 12);
  const [p67Input, setP67Input] = useState(demand?.p67ThresholdKwh ?? 28);

  const p33 = demand ? demand.p33ThresholdKwh : p33Input;
  const p67 = demand ? demand.p67ThresholdKwh : p67Input;

  const assignedClass =
    testEnergy <= p33 ? 'Low Demand' : testEnergy <= p67 ? 'Medium Demand' : 'High Demand';
  const assignedColor =
    assignedClass === 'Low Demand'
      ? 'ev-accent-teal'
      : assignedClass === 'Medium Demand'
      ? 'ev-accent-blue'
      : 'ev-text-primary';

  const pieData = demand
    ? [
        { name: 'Low Demand', value: demand.low },
        { name: 'Medium Demand', value: demand.medium },
        { name: 'High Demand', value: demand.high },
      ]
    : [];

  const peakHour = useMemo(() => {
    const hours = bundle?.hourlyDemand;
    if (!hours?.length) return undefined;
    return hours.reduce((best, cur) => (cur.energyKwh > best.energyKwh ? cur : best), hours[0]);
  }, [bundle?.hourlyDemand]);

  const actualVsPred = bundle?.regression?.samples ?? [];

  return (
    <div className="space-y-10">
      <Reveal immediate>
        <PageHero
          kicker="Page 04 · Demand Analysis"
          title="Station-Hour Demand Classification &amp; Peak Windows"
          description="Low, Medium, and High demand categories defined strictly by chronological 80% training-only P33 and P67 percentiles to prevent data leakage."
          rightSlot={
            demand ? (
              <div className="ev-dark-panel px-4 py-3 font-mono tabular-nums text-xs">
                <p className="text-slate-400 font-sans text-[11px]">Locked Train Cutoffs</p>
                <p className="text-[#2DD4BF] font-semibold mt-0.5">
                  P33: {demand.p33ThresholdKwh.toFixed(2)} · P67: {demand.p67ThresholdKwh.toFixed(2)} kWh
                </p>
              </div>
            ) : undefined
          }
        />
      </Reveal>

      {demand && (
        <Reveal>
          <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="ev-card ev-card-hover p-5 space-y-2">
              <div className="flex items-center gap-1.5 text-xs ev-text-muted">
                <Layers className="w-3.5 h-3.5 ev-accent-teal" /> Low Demand Hours
              </div>
              <p className="text-3xl font-semibold font-mono tabular-nums ev-accent-teal">{demand.low.toLocaleString()}</p>
              <p className="text-xs ev-text-muted font-mono">≤ {demand.p33ThresholdKwh.toFixed(2)} kWh</p>
            </div>
            <div className="ev-card ev-card-hover p-5 space-y-2">
              <div className="flex items-center gap-1.5 text-xs ev-text-muted">
                <SlidersHorizontal className="w-3.5 h-3.5 ev-accent-blue" /> Medium Demand Hours
              </div>
              <p className="text-3xl font-semibold font-mono tabular-nums ev-accent-blue">{demand.medium.toLocaleString()}</p>
              <p className="text-xs ev-text-muted font-mono">({demand.p33ThresholdKwh.toFixed(1)}, {demand.p67ThresholdKwh.toFixed(1)}] kWh</p>
            </div>
            <div className="ev-card ev-card-hover p-5 space-y-2">
              <div className="flex items-center gap-1.5 text-xs ev-text-muted">
                <Activity className="w-3.5 h-3.5 ev-text-primary" /> High Demand Hours
              </div>
              <p className="text-3xl font-semibold font-mono tabular-nums ev-text-primary">{demand.high.toLocaleString()}</p>
              <p className="text-xs ev-text-muted font-mono">&gt; {demand.p67ThresholdKwh.toFixed(2)} kWh</p>
            </div>
          </section>
        </Reveal>
      )}

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <Reveal className="lg:col-span-7">
          <div className="ev-card p-6 h-full flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="text-base font-semibold ev-text-primary">Station-Hour Demand Classifier</h2>
                <DataOriginLabel origin={demand ? 'Calculated' : 'Pending'} suffix={demand ? 'Train cutoffs' : 'Demo inputs'} />
              </div>
              <div className="ev-panel p-4 font-mono text-xs ev-text-secondary space-y-1">
                <div>Hourly Demand = SUM(Energy_Consumed_kWh) per (Station_Name, Date, Hour)</div>
                <div className="ev-accent-blue font-medium">Low ≤ P33(train) · Medium: (P33, P67] · High &gt; P67(train)</div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <label className="block space-y-1.5">
                  <span className="text-xs font-medium ev-text-secondary">Test Station-Hour kWh</span>
                  <input
                    type="number"
                    min={0}
                    step="0.5"
                    value={testEnergy}
                    onChange={(e) => setTestEnergy(Math.max(0, Number(e.target.value) || 0))}
                    className="ev-input w-full px-3 py-2 text-sm font-mono tabular-nums"
                  />
                </label>
                <label className="block space-y-1.5">
                  <span className="text-xs font-medium ev-text-secondary">P33 Threshold {demand ? '(locked)' : '(demo)'}</span>
                  <input
                    type="number"
                    min={0}
                    step="0.5"
                    disabled={!!demand}
                    value={p33}
                    onChange={(e) => setP33Input(Math.max(0, Number(e.target.value) || 0))}
                    className="ev-input w-full px-3 py-2 text-sm font-mono tabular-nums disabled:opacity-60"
                  />
                </label>
                <label className="block space-y-1.5">
                  <span className="text-xs font-medium ev-text-secondary">P67 Threshold {demand ? '(locked)' : '(demo)'}</span>
                  <input
                    type="number"
                    min={p33}
                    step="0.5"
                    disabled={!!demand}
                    value={p67}
                    onChange={(e) => setP67Input(Math.max(p33, Number(e.target.value) || p33))}
                    className="ev-input w-full px-3 py-2 text-sm font-mono tabular-nums disabled:opacity-60"
                  />
                </label>
              </div>
            </div>

            <div className="pt-4 border-t ev-border flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <p className="text-xs ev-text-muted">Classified Category</p>
                <p className={`text-2xl font-semibold mt-0.5 ${assignedColor}`}>{assignedClass}</p>
              </div>
              <p className="text-xs ev-text-muted max-w-xs sm:text-right">
                Joined back to session records as a station-hour label so concurrent sessions share the hour’s demand class.
              </p>
            </div>
          </div>
        </Reveal>

        <Reveal delayMs={60} className="lg:col-span-5">
          <div className="ev-card p-6 h-full flex flex-col">
            <div className="flex items-baseline justify-between mb-3">
              <h2 className="text-base font-semibold ev-text-primary">Demand Class Distribution</h2>
              <DataOriginLabel origin={demand ? 'Calculated' : 'Pending'} />
            </div>
            {demand ? (
              <div className="flex-1 min-h-[240px]">
                <ResponsiveContainer width="100%" height={240}>
                  <PieChart>
                    <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={58} outerRadius={88} paddingAngle={3} stroke="none">
                      <Cell fill={chart.donutLow} />
                      <Cell fill={chart.donutMed} />
                      <Cell fill={chart.donutHigh} />
                    </Pie>
                    <Tooltip contentStyle={chart.tooltipStyle} formatter={(val) => `${Number(val ?? 0).toLocaleString()} hrs`} />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <EmptyState icon={<Activity className="w-5 h-5" />} title="Demand split pending" description="Run 05_Demand_Classification.ipynb and import your JSON export." />
            )}
          </div>
        </Reveal>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
        <Reveal>
          <div className="ev-card p-6 h-full">
            <div className="flex items-baseline justify-between mb-4">
              <div>
                <h2 className="text-base font-semibold ev-text-primary">Demand by Hour of Day</h2>
                {peakHour && (
                  <p className="text-xs ev-text-muted mt-0.5">
                    Peak at {String(peakHour.hour).padStart(2, '0')}:00 ({peakHour.energyKwh.toLocaleString(undefined, { maximumFractionDigits: 0 })} kWh)
                  </p>
                )}
              </div>
              <DataOriginLabel origin={bundle?.hourlyDemand ? 'Calculated' : 'Pending'} />
            </div>
            {bundle?.hourlyDemand?.length ? (
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={bundle.hourlyDemand}>
                  <CartesianGrid strokeDasharray="3 3" stroke={chart.grid} vertical={false} />
                  <XAxis dataKey="hour" tickFormatter={(h) => `${h}h`} tick={chart.axisTick} />
                  <YAxis tick={chart.axisTick} tickFormatter={(v) => `${Math.round(Number(v) / 1000)}k`} />
                  <Tooltip contentStyle={chart.tooltipStyle} formatter={(val) => `${Number(val ?? 0).toLocaleString()} kWh`} />
                  <Bar dataKey="energyKwh" name="Total Energy (kWh)" radius={[4, 4, 0, 0]}>
                    {bundle.hourlyDemand.map((h) => (
                      <Cell key={h.hour} fill={peakHour && h.hour === peakHour.hour ? chart.teal : chart.barMuted} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState icon={<Activity className="w-5 h-5" />} title="Hourly profile pending" description="Import local JSON export." />
            )}
          </div>
        </Reveal>

        <Reveal delayMs={60}>
          <div className="ev-card p-6 h-full">
            <div className="flex items-baseline justify-between mb-4">
              <div>
                <h2 className="text-base font-semibold ev-text-primary">Actual vs Predicted Energy (kWh)</h2>
                <p className="text-xs ev-text-muted mt-0.5">Spark MLlib Elastic Net Regression comparison</p>
              </div>
              <DataOriginLabel origin={actualVsPred.length ? 'Predicted' : 'Pending'} />
            </div>
            {actualVsPred.length ? (
              <ResponsiveContainer width="100%" height={260}>
                <LineChart data={actualVsPred}>
                  <CartesianGrid strokeDasharray="3 3" stroke={chart.grid} />
                  <XAxis dataKey="label" tick={chart.axisTick} />
                  <YAxis tick={chart.axisTick} />
                  <Tooltip contentStyle={chart.tooltipStyle} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Line type="monotone" dataKey="actual" name="Actual kWh" stroke={chart.teal} strokeWidth={2.2} />
                  <Line type="monotone" dataKey="predicted" name="Predicted kWh" stroke={chart.blue} strokeWidth={2.2} strokeDasharray="4 4" />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState
                heightClass="min-h-[260px]"
                icon={<SlidersHorizontal className="w-5 h-5" />}
                title="ML comparison pending"
                description="Run notebooks 08 & 09 locally and import web_analytics_bundle.json to plot real actual vs predicted curves."
              />
            )}
          </div>
        </Reveal>
      </section>
    </div>
  );
}
