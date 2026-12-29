import { useState } from 'react';
import { SIMULATION_FIELDS } from '../data/projectData';

export function MethodologyView() {
  // Interactive calculator defaulted strictly to the exact worked example from the prompt
  const [energyKwh, setEnergyKwh] = useState(40);
  const [tariffPkr, setTariffPkr] = useState(60);
  const [costPkr, setCostPkr] = useState(35);

  // Illustrative percentile calculator (NOT computed from dataset yet)
  const [sampleDemand, setSampleDemand] = useState(18);
  const [p33, setP33] = useState(12);
  const [p67, setP67] = useState(28);

  const revenue = energyKwh * tariffPkr;
  const expense = energyKwh * costPkr;
  const profit = revenue - expense;
  const marginPct = revenue > 0 ? ((profit / revenue) * 100).toFixed(1) : '0.0';

  const demandCategory =
    sampleDemand <= p33 ? 'Low Demand' : sampleDemand <= p67 ? 'Medium Demand' : 'High Demand';

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Demand, Financial &amp; Simulation Methodology
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Transparent documentation of the three teacher-required methodological improvements. No simulated values are presented as real observations.
        </p>
      </div>

      {/* Calculators Split */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        {/* PKR Profit Formula & Validator */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900">01. Revenue, Expense &amp; Profit (PKR)</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Contribution profit formula — excludes unverified fixed costs (rent, salaries, taxes)
              </p>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 font-mono text-xs text-slate-800 space-y-1">
              <div>Revenue_PKR = Energy_Consumed_kWh × Electricity_Tariff_PKR_per_kWh</div>
              <div>Electricity_Cost_PKR = Energy_Consumed_kWh × Operating_Cost_PKR_per_kWh</div>
              <div>Profit_PKR = Revenue_PKR − Electricity_Cost_PKR</div>
            </div>

            <div className="grid grid-cols-3 gap-3 pt-1">
              <label className="block space-y-1">
                <span className="text-xs font-medium text-slate-600">Energy (kWh)</span>
                <input
                  type="number"
                  min={0}
                  step="1"
                  value={energyKwh}
                  onChange={(e) => setEnergyKwh(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-[#0F4C5C]"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-medium text-slate-600">Tariff (PKR/kWh)</span>
                <input
                  type="number"
                  min={0}
                  step="1"
                  value={tariffPkr}
                  onChange={(e) => setTariffPkr(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-[#0F4C5C]"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-medium text-slate-600">Cost (PKR/kWh)</span>
                <input
                  type="number"
                  min={0}
                  step="1"
                  value={costPkr}
                  onChange={(e) => setCostPkr(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-[#0F4C5C]"
                />
              </label>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 grid grid-cols-3 gap-4">
            <div>
              <p className="text-xs text-slate-500">Revenue</p>
              <p className="text-lg font-mono font-semibold text-slate-900 tabular-nums mt-0.5">
                PKR {revenue.toLocaleString()}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Electricity cost</p>
              <p className="text-lg font-mono font-semibold text-slate-900 tabular-nums mt-0.5">
                PKR {expense.toLocaleString()}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Profit ({marginPct}%)</p>
              <p className={`text-lg font-mono font-semibold tabular-nums mt-0.5 ${profit >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                PKR {profit.toLocaleString()}
              </p>
            </div>
          </div>
        </div>

        {/* Station-Hour Demand Classification */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900">02. Station-Hour Demand Classification</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Illustrative threshold tester — actual P33 &amp; P67 values will be computed from training data only in Stage 2
              </p>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 font-mono text-xs text-slate-800 space-y-1">
              <div>Hourly Demand = SUM(Energy_Consumed_kWh) per (Station_Name, Date, Hour)</div>
              <div>Low ≤ P33(train) · Medium: (P33, P67] · High &gt; P67(train)</div>
            </div>

            <div className="grid grid-cols-3 gap-3 pt-1">
              <label className="block space-y-1">
                <span className="text-xs font-medium text-slate-600">Test kWh</span>
                <input
                  type="number"
                  min={0}
                  step="1"
                  value={sampleDemand}
                  onChange={(e) => setSampleDemand(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-[#0F4C5C]"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-medium text-slate-600">P33 (demo)</span>
                <input
                  type="number"
                  min={0}
                  step="1"
                  value={p33}
                  onChange={(e) => setP33(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-[#0F4C5C]"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-medium text-slate-600">P67 (demo)</span>
                <input
                  type="number"
                  min={p33}
                  step="1"
                  value={p67}
                  onChange={(e) => setP67(Math.max(p33, Number(e.target.value) || p33))}
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-[#0F4C5C]"
                />
              </label>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
            <div>
              <p className="text-xs text-slate-500">Assigned class (illustrative)</p>
              <p className="text-lg font-semibold text-slate-900 mt-0.5">{demandCategory}</p>
            </div>
            <p className="text-xs text-slate-500 max-w-xs text-right leading-relaxed">
              Computed at station-hour level to prevent leakage across sessions sharing the same hour.
            </p>
          </div>
        </div>
      </section>

      {/* Simulated Data Transparency Matrix */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="text-base font-semibold text-slate-900">03. Simulated Data &amp; Transparency Matrix</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            No simulated field will be written until Instructor Faiza Bibi approves the assumption. Reproducible seed: 42.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-xs font-medium text-slate-500 border-b border-slate-200">
              <tr>
                <th className="py-3 px-6">Field(s)</th>
                <th className="py-3 px-4">Flag Column</th>
                <th className="py-3 px-4">Generation Method &amp; Range</th>
                <th className="py-3 px-4 whitespace-nowrap">Seed</th>
                <th className="py-3 px-6 whitespace-nowrap">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {SIMULATION_FIELDS.map((row) => (
                <tr key={row.field} className="hover:bg-slate-50/70 align-top">
                  <td className="py-3 px-6">
                    <p className="font-mono text-xs font-medium text-slate-900">{row.field}</p>
                    <p className="text-xs text-slate-500 mt-1">{row.missingReason}</p>
                  </td>
                  <td className="py-3 px-4 font-mono text-xs text-slate-700 whitespace-nowrap">
                    {row.flagField}
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-600 leading-relaxed">
                    <p>{row.method}</p>
                    <p className="text-slate-500 mt-1 font-mono">{row.assumedRange}</p>
                  </td>
                  <td className="py-3 px-4 font-mono text-xs text-slate-700 whitespace-nowrap">
                    {row.seed}
                  </td>
                  <td className="py-3 px-6 text-xs font-semibold whitespace-nowrap">
                    <span
                      className={
                        row.approvalStatus === 'Pending Approval'
                          ? 'text-amber-700'
                          : row.approvalStatus === 'Real / Derived'
                          ? 'text-emerald-700'
                          : 'text-[#0F4C5C]'
                      }
                    >
                      {row.approvalStatus}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
