import { useState } from 'react';
import { DollarSign, TrendingDown, TrendingUp } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { WebAnalyticsBundle, formatPkr } from '../data/analyticsBundle';
import { SIMULATION_FIELDS } from '../data/projectData';
import { useTheme } from '../context/ThemeContext';
import { DataOriginLabel } from './DataOriginLabel';
import {
  FinancialAssumptionsPanel,
  FinancialAssumptionsState,
  resolveFinancialMetrics,
} from './FinancialAssumptionsPanel';
import { EmptyState, PageHero } from './PagePrimitives';
import { Reveal } from './Reveal';

interface ProfitAnalysisViewProps {
  bundle: WebAnalyticsBundle | null;
  financialAssumptions: FinancialAssumptionsState;
  onChangeFinancialAssumptions: (next: FinancialAssumptionsState) => void;
}

export function ProfitAnalysisView({
  bundle,
  financialAssumptions,
  onChangeFinancialAssumptions,
}: ProfitAnalysisViewProps) {
  const { chart } = useTheme();
  const [energyKwh, setEnergyKwh] = useState(40);
  const [tariffPkr, setTariffPkr] = useState(60);
  const [costPkr, setCostPkr] = useState(35);

  const revenue = energyKwh * tariffPkr;
  const cost = energyKwh * costPkr;
  const profit = revenue - cost;
  const marginPct = revenue > 0 ? (profit / revenue) * 100 : 0;

  const kpis = bundle?.kpis;
  const fin = resolveFinancialMetrics(bundle, financialAssumptions);
  const stationProfits = (bundle?.stationMetrics ?? []).filter((s) => s.profitPkr !== undefined).slice(0, 10);
  const profitTrends = (bundle?.monthlyTrends ?? []).filter((m) => m.profitPkr !== undefined);

  return (
    <div className="space-y-10">
      <Reveal immediate>
        <PageHero
          kicker="Page 06 · Profit Analysis"
          title="Revenue, Operating Cost &amp; Contribution Profit"
          description="Transparent PKR equations shared identically across PySpark, Gradio, and Power BI DAX. Estimated contribution profit is never presented as audited net profit."
          rightSlot={
            <div className="ev-dark-panel px-4 py-3 font-mono tabular-nums text-xs">
              <p className="text-slate-400 font-sans text-[11px]">Verified Manual Check</p>
              <p className="text-[#34D399] font-semibold mt-0.5">40 kWh × (60 − 35) = PKR 1,000</p>
            </div>
          }
        />
      </Reveal>

      {/* Light KPI Cards */}
      <Reveal>
        <section className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="ev-card ev-card-hover p-6 space-y-2">
              <div className="flex items-center justify-between text-xs ev-text-muted">
                <span className="inline-flex items-center gap-1.5"><DollarSign className="w-3.5 h-3.5 ev-accent-blue" /> Total Revenue</span>
                <DataOriginLabel origin={fin.revenueOrigin} />
              </div>
              <p className="text-2xl font-semibold font-mono tabular-nums ev-text-primary">{formatPkr(fin.revenue)}</p>
              <p className="text-xs ev-text-muted">
                {fin.revenueOrigin === 'Estimated' ? `Estimated · PKR ${fin.tariffRate}/kWh` : 'Total Energy × Selling Tariff'}
              </p>
            </div>

            <div className="ev-card ev-card-hover p-6 space-y-2">
              <div className="flex items-center justify-between text-xs ev-text-muted">
                <span className="inline-flex items-center gap-1.5"><TrendingDown className="w-3.5 h-3.5 ev-amber" /> Operating Cost</span>
                <DataOriginLabel origin={fin.costOrigin} />
              </div>
              <p className="text-2xl font-semibold font-mono tabular-nums ev-text-primary">{formatPkr(fin.cost)}</p>
              <p className="text-xs ev-text-muted">
                {fin.costOrigin === 'Estimated' ? `Estimated · PKR ${fin.costRate}/kWh` : 'Total Energy × Operating Cost Rate'}
              </p>
            </div>

            <div className="ev-card ev-card-hover p-6 space-y-2">
              <div className="flex items-center justify-between text-xs ev-text-muted">
                <span className="inline-flex items-center gap-1.5"><TrendingUp className="w-3.5 h-3.5 ev-profit" /> Estimated Profit</span>
                <DataOriginLabel origin={fin.profitOrigin} />
              </div>
              <p className={`text-2xl font-semibold font-mono tabular-nums ${fin.profit === undefined ? 'ev-text-primary' : fin.profit >= 0 ? 'ev-profit' : 'ev-loss'}`}>
                {formatPkr(fin.profit)}
              </p>
              <p className="text-xs ev-text-muted">
                {fin.profitOrigin === 'Estimated' && fin.marginPct !== undefined
                  ? `Estimated · ${fin.marginPct.toFixed(1)}% margin`
                  : 'Total Revenue − Operating Cost'}
              </p>
            </div>
          </div>

          <FinancialAssumptionsPanel
            totalEnergyKwh={kpis?.totalEnergyKwh}
            assumptions={financialAssumptions}
            onChange={onChangeFinancialAssumptions}
            variant="light"
          />
        </section>
      </Reveal>

      {/* Interactive Formula Simulator + Waterfall */}
      <Reveal>
        <section className="ev-card p-6 sm:p-7 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold ev-text-primary">Interactive Financial Formula Simulator (PKR)</h2>
              <p className="text-xs ev-text-muted mt-0.5">
                Adjust energy, tariff, and operating cost to test profit sensitivity and inspect the live waterfall bridge
              </p>
            </div>
            <DataOriginLabel origin="Simulated" suffix="Interactive formula" />
          </div>

          <div className="ev-panel p-4 font-mono text-xs ev-text-secondary space-y-1">
            <div>Revenue_PKR = Energy_Consumed_kWh × Electricity_Tariff_PKR_per_kWh</div>
            <div>Electricity_Cost_PKR = Energy_Consumed_kWh × Operating_Cost_PKR_per_kWh</div>
            <div className="ev-accent-blue font-medium">Profit_PKR = Revenue_PKR − Electricity_Cost_PKR</div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium ev-text-secondary">Energy Consumed (kWh)</span>
              <input
                type="number"
                min={0}
                step="1"
                value={energyKwh}
                onChange={(e) => setEnergyKwh(Math.max(0, Number(e.target.value) || 0))}
                className="ev-input w-full px-3 py-2 text-sm font-mono tabular-nums"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-medium ev-text-secondary">Electricity Tariff (PKR/kWh)</span>
              <input
                type="number"
                min={0}
                step="1"
                value={tariffPkr}
                onChange={(e) => setTariffPkr(Math.max(0, Number(e.target.value) || 0))}
                className="ev-input w-full px-3 py-2 text-sm font-mono tabular-nums"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-medium ev-text-secondary">Operating Cost (PKR/kWh)</span>
              <input
                type="number"
                min={0}
                step="1"
                value={costPkr}
                onChange={(e) => setCostPkr(Math.max(0, Number(e.target.value) || 0))}
                className="ev-input w-full px-3 py-2 text-sm font-mono tabular-nums"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="ev-panel p-4">
              <p className="text-xs ev-text-muted">Estimated Revenue</p>
              <p className="text-xl font-mono font-semibold tabular-nums ev-text-primary mt-1">PKR {revenue.toLocaleString()}</p>
            </div>
            <div className="ev-panel p-4">
              <p className="text-xs ev-text-muted">Operating Cost</p>
              <p className="text-xl font-mono font-semibold tabular-nums ev-amber mt-1">PKR {cost.toLocaleString()}</p>
            </div>
            <div
              className="rounded-xl p-4 border"
              style={{
                backgroundColor: profit >= 0 ? 'var(--ev-profit-soft)' : 'var(--ev-loss-soft)',
                borderColor: profit >= 0 ? 'rgba(5,150,105,0.25)' : 'rgba(220,38,38,0.25)',
              }}
            >
              <p className="text-xs ev-text-secondary">Estimated Profit ({marginPct.toFixed(1)}%)</p>
              <p className={`text-xl font-mono font-semibold tabular-nums mt-1 ${profit >= 0 ? 'ev-profit' : 'ev-loss'}`}>
                {profit < 0 ? '−' : ''}PKR {Math.abs(profit).toLocaleString()} {profit >= 0 ? 'Gain' : 'Loss'}
              </p>
            </div>
          </div>

          <div className="pt-4 border-t ev-border">
            <p className="text-xs font-medium ev-text-secondary mb-3">Live Formula Waterfall Bridge (PKR)</p>
            <div className="h-[220px]">
              <ResponsiveContainer width="100%" height={220}>
                <BarChart
                  data={[
                    { name: 'Revenue', base: 0, value: revenue, display: revenue },
                    { name: 'Operating Cost', base: Math.max(0, revenue - cost), value: cost, display: -cost },
                    { name: 'Estimated Profit', base: profit >= 0 ? 0 : profit, value: Math.abs(profit), display: profit },
                  ]}
                  margin={{ top: 6, right: 12, left: 0, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={chart.grid} vertical={false} />
                  <XAxis dataKey="name" tick={chart.axisTick} />
                  <YAxis tick={chart.axisTick} />
                  <Tooltip
                    contentStyle={chart.tooltipStyle}
                    formatter={(_v, _n, item) => formatPkr((item?.payload as { display?: number })?.display)}
                  />
                  <Bar dataKey="base" stackId="simwf" fill="transparent" isAnimationActive={false} />
                  <Bar dataKey="value" stackId="simwf" radius={[5, 5, 5, 5]}>
                    <Cell fill={chart.blue} />
                    <Cell fill={chart.amber} />
                    <Cell fill={profit >= 0 ? chart.green : chart.red} />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>
      </Reveal>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
        <Reveal>
          <div className="ev-card p-6 h-full">
            <div className="flex items-baseline justify-between mb-4">
              <h2 className="text-base font-semibold ev-text-primary">Station-Wise Profit Comparison</h2>
              <DataOriginLabel origin={stationProfits.length ? 'Calculated' : 'Pending'} />
            </div>
            {stationProfits.length ? (
              <ResponsiveContainer width="100%" height={270}>
                <BarChart data={stationProfits} layout="vertical" margin={{ left: 10, right: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={chart.grid} horizontal={false} />
                  <XAxis type="number" tick={chart.axisTick} />
                  <YAxis type="category" dataKey="stationName" width={135} tick={chart.axisTickStrong} />
                  <Tooltip contentStyle={chart.tooltipStyle} formatter={(val) => formatPkr(Number(val ?? 0))} />
                  <Bar dataKey="profitPkr" name="Profit (PKR)" radius={[0, 4, 4, 0]}>
                    {stationProfits.map((st) => (
                      <Cell key={st.stationName} fill={(st.profitPkr ?? 0) >= 0 ? chart.green : chart.red} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState icon={<DollarSign className="w-5 h-5" />} title="Station profits pending" description="Activates after approved tariff simulation and JSON export." heightClass="min-h-[260px]" />
            )}
          </div>
        </Reveal>

        <Reveal delayMs={60}>
          <div className="ev-card p-6 h-full">
            <div className="flex items-baseline justify-between mb-4">
              <h2 className="text-base font-semibold ev-text-primary">Revenue, Cost &amp; Profit Trends</h2>
              <DataOriginLabel origin={profitTrends.length ? 'Calculated' : 'Pending'} />
            </div>
            {profitTrends.length ? (
              <ResponsiveContainer width="100%" height={270}>
                <LineChart data={profitTrends}>
                  <CartesianGrid strokeDasharray="3 3" stroke={chart.grid} />
                  <XAxis dataKey="period" tick={chart.axisTick} />
                  <YAxis tick={chart.axisTick} />
                  <Tooltip contentStyle={chart.tooltipStyle} formatter={(val) => formatPkr(Number(val ?? 0))} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Line type="monotone" dataKey="revenuePkr" name="Revenue" stroke={chart.blue} strokeWidth={2.2} dot={false} />
                  <Line type="monotone" dataKey="costPkr" name="Cost" stroke={chart.red} strokeWidth={2.2} dot={false} />
                  <Line type="monotone" dataKey="profitPkr" name="Profit" stroke={chart.green} strokeWidth={2.2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState icon={<TrendingUp className="w-5 h-5" />} title="Financial trends pending" description="Activates after approved tariff simulation and JSON export." heightClass="min-h-[260px]" />
            )}
          </div>
        </Reveal>
      </section>

      <Reveal>
        <section className="ev-card overflow-hidden">
          <div className="px-6 py-4 border-b ev-border">
            <h2 className="text-base font-semibold ev-text-primary">Original vs Simulated Data Transparency Matrix</h2>
            <p className="text-xs ev-text-muted mt-0.5">
              Simulated columns remain gated behind <span className="font-mono ev-accent-blue">--approve-simulation</span> (seed 42)
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="ev-table-head text-xs font-medium">
                <tr>
                  <th className="py-3 px-6">Field(s)</th>
                  <th className="py-3 px-4">Flag</th>
                  <th className="py-3 px-4">Method &amp; Range</th>
                  <th className="py-3 px-4 whitespace-nowrap">Seed</th>
                  <th className="py-3 px-6 whitespace-nowrap">Approval</th>
                </tr>
              </thead>
              <tbody className="ev-divide-y">
                {SIMULATION_FIELDS.map((row) => (
                  <tr key={row.field} className="ev-row-hover transition-colors align-top">
                    <td className="py-3 px-6">
                      <p className="font-mono text-xs font-medium ev-text-primary">{row.field}</p>
                      <p className="text-xs ev-text-muted mt-0.5">{row.missingReason}</p>
                    </td>
                    <td className="py-3 px-4 font-mono text-xs ev-text-secondary whitespace-nowrap">{row.flagField}</td>
                    <td className="py-3 px-4 text-xs ev-text-secondary">{row.method}</td>
                    <td className="py-3 px-4 font-mono text-xs ev-text-secondary whitespace-nowrap">{row.seed}</td>
                    <td className={`py-3 px-6 text-xs font-semibold whitespace-nowrap ${
                      row.approvalStatus === 'Pending Approval'
                        ? 'ev-amber'
                        : row.approvalStatus === 'Real / Derived'
                        ? 'ev-profit'
                        : 'ev-accent-blue'
                    }`}>
                      {row.approvalStatus}
                    </td>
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
