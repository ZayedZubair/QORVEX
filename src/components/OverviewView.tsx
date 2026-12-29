import { useMemo, useState } from 'react';
import {
  Activity,
  ArrowRight,
  BatteryCharging,
  Brain,
  Calendar,
  Database,
  DollarSign,
  Gauge,
  MapPin,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
  Zap,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import heroEvPhoto from '../assets/images/qorvex_hero_ev_charging_1798276628985.jpg';
import { WebAnalyticsBundle, formatPkr } from '../data/analyticsBundle';
import { ALL_STATIONS } from '../data/projectData';
import { useTheme } from '../context/ThemeContext';
import { DataOriginLabel } from './DataOriginLabel';
import { EnergyHeatmap } from './EnergyHeatmap';
import {
  FinancialAssumptionsPanel,
  FinancialAssumptionsState,
  resolveFinancialMetrics,
} from './FinancialAssumptionsPanel';
import { EmptyState, SectionHeader } from './PagePrimitives';
import { Reveal } from './Reveal';
import { NavKey } from './Sidebar';

interface OverviewViewProps {
  bundle: WebAnalyticsBundle | null;
  completedCount: number;
  totalChecklistCount: number;
  financialAssumptions: FinancialAssumptionsState;
  onChangeFinancialAssumptions: (next: FinancialAssumptionsState) => void;
  onNavigate: (page: NavKey) => void;
}

const YEAR_FILTERS = [
  { key: 'all', label: '2018–2023' },
  { key: '2021-2023', label: '2021–2023' },
  { key: '2023', label: '2023 (11 mo)' },
] as const;

type YearFilterKey = (typeof YEAR_FILTERS)[number]['key'];

function computeYoY(trends: WebAnalyticsBundle['monthlyTrends'], field: 'sessions' | 'energyKwh'): string | null {
  if (!trends?.length) return null;
  const totals: Record<string, number> = {};
  for (const row of trends) {
    const yr = row.period.slice(0, 4);
    totals[yr] = (totals[yr] || 0) + row[field];
  }
  const prev = totals['2022'];
  const cur = totals['2023'];
  if (!prev || cur === undefined || prev === 0) return null;
  const pct = ((cur - prev) / prev) * 100;
  return `${pct >= 0 ? '+' : ''}${pct.toFixed(1)}% vs 2022 (11 mo)`;
}

export function OverviewView({
  bundle,
  completedCount,
  totalChecklistCount,
  financialAssumptions,
  onChangeFinancialAssumptions,
  onNavigate,
}: OverviewViewProps) {
  const { chart } = useTheme();
  const [yearFilter, setYearFilter] = useState<YearFilterKey>('all');
  const [operatorFilter, setOperatorFilter] = useState('All');
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const kpis = bundle?.kpis;
  const demand = bundle?.demand;
  const totalEnergy = kpis?.totalEnergyKwh ?? 0;
  const fin = useMemo(
    () => resolveFinancialMetrics(bundle, financialAssumptions),
    [bundle, financialAssumptions],
  );
  const totalProfit = fin.profit;

  const sessionsYoY = useMemo(() => computeYoY(bundle?.monthlyTrends, 'sessions'), [bundle?.monthlyTrends]);
  const energyYoY = useMemo(() => computeYoY(bundle?.monthlyTrends, 'energyKwh'), [bundle?.monthlyTrends]);

  const filteredMonthly = useMemo(() => {
    const list = bundle?.monthlyTrends ?? [];
    return list.filter((m) => {
      const yr = Number(m.period.slice(0, 4));
      if (yearFilter === '2021-2023') return yr >= 2021;
      if (yearFilter === '2023') return yr === 2023;
      return true;
    });
  }, [bundle?.monthlyTrends, yearFilter]);

  const operators = useMemo(() => {
    const set = new Set((bundle?.stationMetrics ?? []).map((s) => s.operator));
    return ['All', ...Array.from(set).sort()];
  }, [bundle?.stationMetrics]);

  const filteredTopStations = useMemo(() => {
    const list = bundle?.stationMetrics ?? [];
    return list.filter((s) => operatorFilter === 'All' || s.operator === operatorFilter).slice(0, 8);
  }, [bundle?.stationMetrics, operatorFilter]);

  const peakHour = useMemo(() => {
    const hours = bundle?.hourlyDemand;
    if (!hours?.length) return undefined;
    return hours.reduce((best, cur) => (cur.energyKwh > best.energyKwh ? cur : best), hours[0]);
  }, [bundle?.hourlyDemand]);

  const duplicateCount = bundle?.dataQuality?.rules.find((r) => r.ruleId === 'DQ-05')?.violations;
  const missingEndCount = bundle?.dataQuality?.rules.find((r) => r.ruleId === 'DQ-03')?.violations;

  const demandPie = demand
    ? [
        { name: 'Low Demand', value: demand.low },
        { name: 'Medium Demand', value: demand.medium },
        { name: 'High Demand', value: demand.high },
      ]
    : [];

  const hasRealWaterfall =
    fin.revenue !== undefined && fin.cost !== undefined && fin.profit !== undefined;
  const wfRevenue = hasRealWaterfall ? fin.revenue! : 2400;
  const wfCost = hasRealWaterfall ? fin.cost! : 1400;
  const wfProfit = hasRealWaterfall ? fin.profit! : 1000;

  const waterfallData = [
    { name: 'Revenue', base: 0, value: wfRevenue, display: wfRevenue, fill: chart.blue },
    { name: 'Operating Cost', base: Math.max(0, wfRevenue - wfCost), value: wfCost, display: -wfCost, fill: chart.amber },
    { name: 'Est. Profit', base: wfProfit >= 0 ? 0 : wfProfit, value: Math.abs(wfProfit), display: wfProfit, fill: wfProfit >= 0 ? chart.green : chart.red },
  ];

  const checklistPct = totalChecklistCount ? Math.round((completedCount / totalChecklistCount) * 100) : 0;

  const heroStats = [
    {
      icon: Zap,
      value: (kpis?.cleanedSessions ?? 148136).toLocaleString(),
      label: 'Charging Sessions',
    },
    {
      icon: BatteryCharging,
      value: totalEnergy > 0 ? `${Math.round(totalEnergy).toLocaleString()} kWh` : 'Pending',
      label: 'Delivered',
    },
    {
      icon: MapPin,
      value: `${ALL_STATIONS.length}`,
      label: 'Charging Stations',
    },
    {
      icon: Calendar,
      value: '2018–2023',
      label: 'Historical Data',
    },
  ];

  const kpiCards = [
    {
      label: 'Total Charging Sessions',
      value: (kpis?.cleanedSessions ?? 148136).toLocaleString(),
      sub: sessionsYoY ?? 'Verified Boulder dataset',
      subPositive: !!sessionsYoY,
      origin: 'Original' as const,
      icon: Zap,
      accent: 'text-[#60A5FA]',
    },
    {
      label: 'Total Energy Consumption',
      value: kpis ? `${Math.round(kpis.totalEnergyKwh).toLocaleString()} kWh` : 'Pending',
      sub: energyYoY ?? 'Across 71 months',
      subPositive: !!energyYoY,
      origin: (kpis ? 'Calculated' : 'Pending') as 'Calculated' | 'Pending',
      icon: BatteryCharging,
      accent: 'text-[#2DD4BF]',
    },
    {
      label: 'Avg Energy / Session',
      value: kpis ? `${kpis.avgEnergyKwh.toFixed(2)} kWh` : 'Pending',
      sub: `${(kpis?.zeroEnergySessions ?? 16113).toLocaleString()} zero-kWh sessions`,
      origin: (kpis ? 'Calculated' : 'Pending') as 'Calculated' | 'Pending',
      icon: Gauge,
      accent: 'text-slate-400',
    },
    {
      label: 'Station Count',
      value: `${ALL_STATIONS.length}`,
      sub: '4 operator prefixes · 27 sites',
      origin: 'Original' as const,
      icon: MapPin,
      accent: 'text-slate-400',
    },
    {
      label: 'Total Revenue',
      value: formatPkr(fin.revenue),
      sub:
        fin.revenueOrigin === 'Estimated'
          ? `Estimated · PKR ${fin.tariffRate}/kWh`
          : fin.revenueOrigin === 'Calculated'
          ? 'Energy × approved tariff'
          : 'Enter selling tariff below',
      origin: fin.revenueOrigin,
      icon: DollarSign,
      accent: fin.revenue !== undefined ? 'text-[#60A5FA]' : 'text-slate-400',
    },
    {
      label: 'Operating Cost',
      value: formatPkr(fin.cost),
      sub:
        fin.costOrigin === 'Estimated'
          ? `Estimated · PKR ${fin.costRate}/kWh`
          : fin.costOrigin === 'Calculated'
          ? 'Energy × unit cost rate'
          : 'Enter cost rate below',
      origin: fin.costOrigin,
      icon: TrendingDown,
      accent: fin.cost !== undefined ? 'text-[#FBBF24]' : 'text-slate-400',
    },
    {
      label: 'Estimated Profit',
      value: formatPkr(totalProfit),
      sub:
        fin.profitOrigin === 'Estimated' && fin.marginPct !== undefined
          ? `Estimated · ${fin.marginPct.toFixed(1)}% margin`
          : fin.profitOrigin === 'Calculated'
          ? 'Contribution margin (not net)'
          : 'Enter both rates below',
      valueClass: totalProfit === undefined ? undefined : totalProfit >= 0 ? 'text-[#34D399]' : 'text-[#F87171]',
      origin: fin.profitOrigin,
      icon: TrendingUp,
      accent: totalProfit !== undefined && totalProfit < 0 ? 'text-[#F87171]' : 'text-[#34D399]',
    },
    {
      label: 'High-Demand Hours',
      value: demand ? demand.high.toLocaleString() : 'Pending',
      sub: demand ? `P33 ${demand.p33ThresholdKwh.toFixed(1)} · P67 ${demand.p67ThresholdKwh.toFixed(1)}` : 'Train-only P33 / P67',
      origin: (demand ? 'Calculated' : 'Pending') as 'Calculated' | 'Pending',
      icon: Activity,
      accent: 'text-[#2DD4BF]',
    },
  ];

  const handleScrollToAnalytics = () => {
    const el = document.getElementById('platform-overview');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      onNavigate('energy-consumption');
    }
  };

  return (
    <div className="w-full">
      {/* FULL-BLEED CINEMATIC PHOTOGRAPHIC HERO */}
      <section className="relative w-full min-h-[88svh] lg:min-h-[94svh] flex flex-col justify-between overflow-hidden bg-[#060A14]">
        {/* Background photography with resilient CSS fallback */}
        {!heroImgFailed && (
          <img
            src={heroEvPhoto}
            alt="Modern dark electric sedan connected to an architectural DC fast charging station at dusk overlooking a city skyline"
            referrerPolicy="no-referrer"
            fetchPriority="high"
            decoding="async"
            onError={() => setHeroImgFailed(true)}
            className="absolute inset-0 w-full h-full object-cover object-[76%_center] sm:object-[68%_center] lg:object-right"
          />
        )}

        {/* Fallback tonal depth when image unavailable */}
        {heroImgFailed && (
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(900px_480px_at_78%_52%,rgba(37,99,235,0.22),transparent_68%),linear-gradient(135deg,#050912_0%,#0B1426_60%,#0F1B33_100%)]"
          />
        )}

        {/* Calibrated cinematic scrims for razor-sharp white typography */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(90deg,rgba(5,9,18,0.95)_0%,rgba(5,9,18,0.86)_34%,rgba(5,9,18,0.46)_62%,rgba(5,9,18,0.12)_100%)]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(180deg,rgba(5,9,18,0.72)_0%,rgba(5,9,18,0.16)_22%,transparent_48%,rgba(6,10,20,0.9)_100%)]"
        />
        {/* Extra mobile readability scrim */}
        <div aria-hidden="true" className="absolute inset-0 bg-[#050912]/40 sm:bg-transparent" />

        {/* Spacer for fixed transparent top nav */}
        <div className="h-20 shrink-0" aria-hidden="true" />

        {/* Left-aligned main hero narrative */}
        <div className="relative z-10 w-full max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-12 py-12 sm:py-16 lg:py-20 flex-1 flex items-center">
          <div className="max-w-[660px] space-y-6">
            <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.2em] text-white font-display">
              QORVEX
            </p>

            <h1 className="font-display text-[2.45rem] sm:text-[3.5rem] lg:text-[4.35rem] font-semibold tracking-[-0.025em] leading-[1.04] text-white text-balance">
              Understand Demand.
              <br />
              Anticipate <span className="text-[#3B82F6]">What&apos;s Next.</span>
            </h1>

            <p className="text-[15px] sm:text-[17px] text-slate-300 leading-relaxed max-w-xl">
              Transforming EV charging data into demand forecasts, energy insights and financial intelligence.
            </p>

            <div className="pt-2 flex flex-col sm:flex-row sm:items-center gap-3.5">
              <button
                type="button"
                onClick={handleScrollToAnalytics}
                className="group inline-flex items-center justify-center gap-2.5 px-6 py-3 text-sm font-semibold rounded-md bg-[#2563EB] hover:bg-[#3B82F6] text-white transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer shadow-[0_8px_28px_-10px_rgba(37,99,235,0.65)]"
              >
                <span>Explore Analytics</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('machine-learning')}
                className="group inline-flex items-center justify-center gap-2.5 px-6 py-3 text-sm font-medium rounded-md bg-transparent hover:bg-white/[0.08] border border-white/40 hover:border-white/75 text-white transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>View Predictions</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Bottom verified project statistics row */}
        <div className="relative z-10 w-full border-t border-white/[0.1] bg-[#060A14]/55 backdrop-blur-sm">
          <div className="max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-12 py-5 sm:py-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-y-5 gap-x-6 lg:gap-0">
              {heroStats.map((stat, idx) => {
                const Icon = stat.icon;
                return (
                  <div
                    key={stat.label}
                    className={`flex items-center gap-3.5 ${
                      idx > 0 ? 'lg:pl-8 lg:border-l lg:border-white/[0.12]' : ''
                    } ${idx < heroStats.length - 1 ? 'lg:pr-6' : ''}`}
                  >
                    <Icon className="w-4 h-4 text-[#60A5FA] shrink-0" aria-hidden="true" />
                    <div className="min-w-0">
                      <p className="font-mono text-base sm:text-lg font-semibold text-white tabular-nums leading-tight truncate">
                        {stat.value}
                      </p>
                      <p className="text-[11px] sm:text-xs text-slate-400 mt-0.5 truncate">
                        {stat.label}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* BAND 1 (DARK): Platform Overview & Key Performance Indicators */}
      <section
        id="platform-overview"
        className="w-full bg-gradient-to-b from-[#060A14] to-[#0B1220] text-slate-100 border-t border-white/[0.06] scroll-mt-16"
      >
        <div className="max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-12 py-16 sm:py-20 space-y-10">
          <Reveal>
            <SectionHeader
              onDark
              kicker="Platform Overview · Key Performance Indicators"
              title="Verified Operational & Financial Summary"
              description="Live metrics derived from the City of Boulder charging record, labeled by data origin — Original, Calculated, Simulated, or Pending."
            />
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {kpiCards.map((item, idx) => {
              const Icon = item.icon;
              return (
                <Reveal key={item.label} delayMs={idx * 40}>
                  <div className="h-full flex flex-col justify-between gap-4 p-5 rounded-xl bg-white/[0.03] hover:bg-white/[0.055] border border-white/[0.09] hover:border-white/[0.16] transition-all duration-200">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs font-medium text-slate-400 leading-snug">{item.label}</span>
                      <Icon className={`w-4 h-4 shrink-0 ${item.accent}`} aria-hidden="true" />
                    </div>
                    <div className="space-y-1.5">
                      <p className={`text-2xl font-semibold font-mono tabular-nums tracking-tight ${item.valueClass ?? 'text-white'}`}>
                        {item.value}
                      </p>
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className={item.subPositive ? 'text-[#34D399] font-mono inline-flex items-center gap-1' : 'text-slate-400'}>
                          {item.subPositive && <TrendingUp className="w-3 h-3" aria-hidden="true" />}
                          {item.sub}
                        </span>
                        <DataOriginLabel onDark origin={item.origin} />
                      </div>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>

          <Reveal>
            <FinancialAssumptionsPanel
              totalEnergyKwh={kpis?.totalEnergyKwh}
              assumptions={financialAssumptions}
              onChange={onChangeFinancialAssumptions}
              variant="dark"
            />
          </Reveal>
        </div>
      </section>

      {/* BAND 2 (LIGHT): Charging Demand & Energy Consumption Analysis */}
      <section className="w-full ev-app-shell border-t ev-border">
        <div className="max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-12 py-16 sm:py-20 space-y-8">
          <Reveal>
            <SectionHeader
              kicker="01 · Energy Consumption Analysis"
              title="Charging Demand Trends & Seasonal Heatmap"
              description="Filter verified Boulder charging sessions across 2018–2023 to inspect multi-year growth patterns and monthly load intensity."
              action={
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-0.5 ev-seg">
                    {YEAR_FILTERS.map((opt) => (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => setYearFilter(opt.key)}
                        className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                          yearFilter === opt.key ? 'ev-seg-active' : 'ev-seg-idle'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('energy-consumption')}
                    className="text-xs font-semibold ev-accent-blue hover:underline whitespace-nowrap cursor-pointer"
                  >
                    Full Energy View →
                  </button>
                </div>
              }
            />
          </Reveal>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
            <Reveal className="xl:col-span-6">
              <div className="ev-card p-6 h-full flex flex-col">
                <div className="flex items-baseline justify-between gap-2 mb-5">
                  <div>
                    <h3 className="text-sm font-semibold ev-text-primary">Monthly Energy Delivered (kWh)</h3>
                    <p className="text-xs ev-text-muted mt-0.5">{filteredMonthly.length} verified months selected</p>
                  </div>
                  <DataOriginLabel origin={filteredMonthly.length ? 'Original' : 'Pending'} />
                </div>
                <div className="flex-1 min-h-[260px]">
                  <ResponsiveContainer width="100%" height={260}>
                    <AreaChart data={filteredMonthly} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                      <defs>
                        <linearGradient id="ovEnergyArea" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor={chart.blue} stopOpacity={0.22} />
                          <stop offset="95%" stopColor={chart.teal} stopOpacity={0.01} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke={chart.grid} vertical={false} />
                      <XAxis dataKey="period" tick={chart.axisTick} minTickGap={22} />
                      <YAxis tick={chart.axisTick} tickFormatter={(v) => `${Math.round(Number(v) / 1000)}k`} />
                      <Tooltip contentStyle={chart.tooltipStyle} formatter={(val) => `${Number(val ?? 0).toLocaleString()} kWh`} />
                      <Area type="monotone" dataKey="energyKwh" name="Energy (kWh)" stroke={chart.blue} strokeWidth={2.2} fill="url(#ovEnergyArea)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </Reveal>

            <Reveal delayMs={60} className="xl:col-span-6">
              <div className="ev-card p-6 h-full flex flex-col justify-between">
                <div className="flex items-baseline justify-between gap-2 mb-4">
                  <div>
                    <h3 className="text-sm font-semibold ev-text-primary">Year × Month Energy Heatmap</h3>
                    <p className="text-xs ev-text-muted mt-0.5">Seasonal intensity across all 71 published months</p>
                  </div>
                  <DataOriginLabel origin="Original" />
                </div>
                <EnergyHeatmap trends={filteredMonthly} metric="energyKwh" />
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* BAND 3 (DARK): Demand Forecasting & High-Demand Predictions */}
      <section className="w-full bg-gradient-to-b from-[#0B1220] to-[#080E1B] text-slate-100 border-t border-white/[0.06]">
        <div className="max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-12 py-16 sm:py-20 space-y-8">
          <Reveal>
            <SectionHeader
              onDark
              kicker="02 · Demand Forecasting & Overcrowding Risk"
              title="High-Demand Classification & Peak Load Profile"
              description="Chronological 80% training-only P33 and P67 thresholds classify station-hour utilization without data leakage and pinpoint overcrowding windows."
              action={
                <button
                  type="button"
                  onClick={() => onNavigate('demand-prediction')}
                  className="text-xs font-semibold text-[#60A5FA] hover:text-white transition-colors whitespace-nowrap cursor-pointer"
                >
                  Full Demand Analysis →
                </button>
              }
            />
          </Reveal>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
            <Reveal className="xl:col-span-5">
              <div className="ev-dark-panel p-6 h-full flex flex-col">
                <div className="flex items-baseline justify-between gap-2 mb-3">
                  <h3 className="text-sm font-semibold text-white">Demand Class Distribution</h3>
                  <DataOriginLabel onDark origin={demand ? 'Calculated' : 'Pending'} />
                </div>
                {demand ? (
                  <>
                    <div className="flex-1 min-h-[220px]">
                      <ResponsiveContainer width="100%" height={220}>
                        <PieChart>
                          <Pie data={demandPie} dataKey="value" nameKey="name" innerRadius={58} outerRadius={88} paddingAngle={3} stroke="none">
                            <Cell fill="#14B8A6" />
                            <Cell fill="#3B82F6" />
                            <Cell fill="#E2E8F0" />
                          </Pie>
                          <Tooltip contentStyle={chart.tooltipStyle} formatter={(val) => `${Number(val ?? 0).toLocaleString()} hrs`} />
                          <Legend wrapperStyle={{ fontSize: 12, color: '#CBD5E1' }} />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="mt-3 pt-4 border-t border-white/10 grid grid-cols-3 gap-2 text-center font-mono tabular-nums text-xs">
                      <div>
                        <p className="text-slate-400 font-sans text-[11px]">Low ≤ {demand.p33ThresholdKwh.toFixed(1)}</p>
                        <p className="font-semibold text-[#2DD4BF] mt-0.5">{demand.low.toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-slate-400 font-sans text-[11px]">Medium</p>
                        <p className="font-semibold text-[#60A5FA] mt-0.5">{demand.medium.toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-slate-400 font-sans text-[11px]">High &gt; {demand.p67ThresholdKwh.toFixed(1)}</p>
                        <p className="font-semibold text-white mt-0.5">{demand.high.toLocaleString()}</p>
                      </div>
                    </div>
                  </>
                ) : (
                  <EmptyState icon={<Activity className="w-5 h-5" />} title="Demand split pending" description="Run notebook 05 to compute P33/P67 thresholds." />
                )}
              </div>
            </Reveal>

            <Reveal delayMs={60} className="xl:col-span-7">
              <div className="ev-dark-panel p-6 h-full flex flex-col">
                <div className="flex items-baseline justify-between gap-2 mb-4">
                  <div>
                    <h3 className="text-sm font-semibold text-white">Peak Charging Hours (00:00–23:00)</h3>
                    {peakHour && (
                      <p className="text-xs text-slate-400 mt-0.5">
                        Peak at {String(peakHour.hour).padStart(2, '0')}:00 · {Math.round(peakHour.energyKwh).toLocaleString()} kWh ({peakHour.sessions.toLocaleString()} sessions)
                      </p>
                    )}
                  </div>
                  <DataOriginLabel onDark origin={bundle?.hourlyDemand?.length ? 'Calculated' : 'Pending'} />
                </div>
                <div className="flex-1 min-h-[260px]">
                  <ResponsiveContainer width="100%" height={260}>
                    <BarChart data={bundle?.hourlyDemand ?? []} margin={{ top: 6, right: 8, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" vertical={false} />
                      <XAxis dataKey="hour" tickFormatter={(h) => `${h}h`} tick={{ fontSize: 11, fill: '#94A3B8' }} />
                      <YAxis tick={{ fontSize: 11, fill: '#94A3B8' }} tickFormatter={(v) => `${Math.round(Number(v) / 1000)}k`} />
                      <Tooltip contentStyle={chart.tooltipStyle} formatter={(val) => `${Number(val ?? 0).toLocaleString()} kWh`} />
                      <Bar dataKey="energyKwh" name="Energy (kWh)" radius={[4, 4, 0, 0]}>
                        {(bundle?.hourlyDemand ?? []).map((h) => (
                          <Cell key={h.hour} fill={peakHour && h.hour === peakHour.hour ? '#14B8A6' : '#2D4367'} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* BAND 4 (LIGHT): Station Performance & Profit / Financial Analysis */}
      <section className="w-full ev-app-shell border-t ev-border">
        <div className="max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-12 py-16 sm:py-20 space-y-8">
          <Reveal>
            <SectionHeader
              kicker="03 · Station Performance & Financial Analysis"
              title="Profit Waterfall & Leading Charging Stations"
              description="Revenue minus operating cost defines estimated contribution profit (not audited net profit). Filter station rankings by operator prefix."
              action={
                <div className="flex flex-wrap items-center gap-3">
                  <select
                    value={operatorFilter}
                    onChange={(e) => setOperatorFilter(e.target.value)}
                    aria-label="Filter stations by operator"
                    className="ev-input px-3 py-1.5 text-xs font-medium"
                  >
                    {operators.map((op) => (
                      <option key={op} value={op}>{op === 'All' ? 'All Operators' : op}</option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => onNavigate('profit-analysis')}
                    className="text-xs font-semibold ev-accent-blue hover:underline whitespace-nowrap cursor-pointer"
                  >
                    Open Profit Simulator →
                  </button>
                </div>
              }
            />
          </Reveal>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
            <Reveal className="xl:col-span-5">
              <div className="ev-card p-6 h-full flex flex-col">
                <div className="flex items-baseline justify-between gap-2 mb-4">
                  <div>
                    <h3 className="text-sm font-semibold ev-text-primary">PKR Profit Waterfall</h3>
                    <p className="text-xs ev-text-muted mt-0.5">
                      {fin.profitOrigin === 'Estimated'
                        ? `Estimated from ${Math.round(totalEnergy).toLocaleString()} kWh · ${fin.tariffRate} / ${fin.costRate} PKR`
                        : hasRealWaterfall
                        ? 'Official imported totals'
                        : 'Formula example (40 kWh · 60 / 35 PKR)'}
                    </p>
                  </div>
                  <DataOriginLabel
                    origin={
                      fin.profitOrigin === 'Estimated'
                        ? 'Estimated'
                        : hasRealWaterfall
                        ? 'Calculated'
                        : 'Simulated'
                    }
                    suffix={hasRealWaterfall ? undefined : 'Example'}
                  />
                </div>
                <div className="flex-1 min-h-[250px]">
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={waterfallData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke={chart.grid} vertical={false} />
                      <XAxis dataKey="name" tick={chart.axisTick} />
                      <YAxis tick={chart.axisTick} />
                      <Tooltip
                        contentStyle={chart.tooltipStyle}
                        formatter={(_val, _name, item) => formatPkr((item?.payload as { display?: number })?.display)}
                      />
                      <Bar dataKey="base" stackId="ovwf" fill="transparent" isAnimationActive={false} />
                      <Bar dataKey="value" stackId="ovwf" radius={[5, 5, 5, 5]}>
                        {waterfallData.map((d) => (
                          <Cell key={d.name} fill={d.fill} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </Reveal>

            <Reveal delayMs={60} className="xl:col-span-7">
              <div className="ev-card overflow-hidden h-full flex flex-col">
                <div className="px-6 py-4 border-b ev-border flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold ev-text-primary">Top Performing Stations</h3>
                  <button
                    type="button"
                    onClick={() => onNavigate('station-performance')}
                    className="text-xs font-semibold ev-accent-blue hover:underline whitespace-nowrap cursor-pointer"
                  >
                    View all {ALL_STATIONS.length} stations →
                  </button>
                </div>
                <div className="overflow-x-auto flex-1">
                  <table className="w-full text-xs text-left font-mono tabular-nums">
                    <thead className="ev-table-head font-sans">
                      <tr>
                        <th className="py-2.5 px-5 font-medium">Station</th>
                        <th className="py-2.5 px-3 text-right font-medium">Sessions</th>
                        <th className="py-2.5 px-3 text-right font-medium">Energy (kWh)</th>
                        <th className="py-2.5 px-5 font-medium">Share</th>
                      </tr>
                    </thead>
                    <tbody className="ev-divide-y">
                      {filteredTopStations.map((st) => {
                        const sharePct = totalEnergy > 0 ? (st.energyKwh / totalEnergy) * 100 : 0;
                        return (
                          <tr key={st.stationName} className="ev-row-hover transition-colors">
                            <td className="py-2.5 px-5 ev-text-primary font-medium whitespace-nowrap">{st.stationName}</td>
                            <td className="py-2.5 px-3 text-right ev-text-secondary">{st.sessions.toLocaleString()}</td>
                            <td className="py-2.5 px-3 text-right font-semibold ev-accent-blue">
                              {st.energyKwh.toLocaleString(undefined, { maximumFractionDigits: 1 })}
                            </td>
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
            </Reveal>
          </div>
        </div>
      </section>

      {/* BAND 5 (DARK): Machine Learning Insights & Data Quality / Dataset Information */}
      <section className="w-full bg-gradient-to-b from-[#080E1B] to-[#0C1425] text-slate-100 border-t border-white/[0.06]">
        <div className="max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-12 py-16 sm:py-20 space-y-8">
          <Reveal>
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
              <SectionHeader
                onDark
                kicker="04 · Machine Learning Insights & Data Quality"
                title="Predictive Models & Audited Dataset Infrastructure"
                description={
                  bundle?.regression
                    ? `Trained Elastic Net Regression loaded — RMSE ${bundle.regression.rmse.toFixed(4)} · MAE ${bundle.regression.mae.toFixed(4)} · R² ${bundle.regression.r2.toFixed(4)}.`
                    : 'Leakage-free Spark MLlib pipelines paired with Hadoop/HDFS, Structured Streaming, 13 audited Data Quality rules, and Power BI readiness. Zero fabricated scores.'
                }
              />
              <button
                type="button"
                onClick={() => onNavigate('machine-learning')}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold rounded-md bg-[#2563EB] text-white hover:bg-[#3B82F6] transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start lg:self-auto"
              >
                <Brain className="w-3.5 h-3.5" aria-hidden="true" />
                Open ML Workspace
              </button>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {[
              {
                key: 'big-data' as NavKey,
                title: 'Hadoop & PySpark ETL',
                desc: `HDFS 3.4.1, PySpark 3.5.7, MySQL & BigQuery (${completedCount}/${totalChecklistCount})`,
                meta: `${checklistPct}% checklist`,
                icon: Database,
                color: 'text-[#60A5FA]',
              },
              {
                key: 'streaming' as NavKey,
                title: 'Real-Time Streaming',
                desc: 'CSV HDFS micro-batches, UTC windows, watermarks & checkpoints',
                meta: bundle?.streaming ? 'Loaded' : 'Pending',
                icon: Activity,
                color: 'text-[#2DD4BF]',
              },
              {
                key: 'data-quality' as NavKey,
                title: 'Data Quality & Privacy',
                desc: duplicateCount !== undefined ? `13 rules · ${duplicateCount.toLocaleString()} dupes · ${missingEndCount ?? 0} null ends` : '13 PySpark rules, masking & salted SHA-256',
                meta: bundle?.dataQuality ? 'Audited' : 'Pending',
                icon: ShieldCheck,
                color: 'text-[#34D399]',
              },
              {
                key: 'power-bi' as NavKey,
                title: 'Power BI & Exports',
                desc: 'Star schema, DAX measures, theme JSON & one-click CSV exports',
                meta: '6-page blueprint',
                icon: Brain,
                color: 'text-[#FBBF24]',
              },
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <Reveal key={item.key} delayMs={idx * 45}>
                  <button
                    type="button"
                    onClick={() => onNavigate(item.key)}
                    className="ev-dark-panel hover:bg-white/[0.08] p-5 h-full w-full text-left flex flex-col justify-between gap-4 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <Icon className={`w-4 h-4 ${item.color}`} aria-hidden="true" />
                      <span className="text-[11px] font-mono text-slate-400">{item.meta}</span>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">{item.title}</p>
                      <p className="text-xs text-slate-300 mt-1 leading-relaxed">{item.desc}</p>
                    </div>
                  </button>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
