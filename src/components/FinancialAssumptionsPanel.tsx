import { RotateCcw } from 'lucide-react';
import { WebAnalyticsBundle } from '../data/analyticsBundle';

export interface FinancialAssumptionsState {
  sellingTariff: string;
  operatingCostRate: string;
}

export interface ResolvedFinancials {
  revenue?: number;
  cost?: number;
  profit?: number;
  marginPct?: number;
  revenueOrigin: 'Calculated' | 'Estimated' | 'Pending';
  costOrigin: 'Calculated' | 'Estimated' | 'Pending';
  profitOrigin: 'Calculated' | 'Estimated' | 'Pending';
  tariffRate?: number;
  costRate?: number;
  tariffInvalid: boolean;
  costInvalid: boolean;
  isEstimated: boolean;
}

function parseNonNegativeRate(raw: string): { value?: number; invalid: boolean } {
  const trimmed = raw.trim();
  if (!trimmed) return { value: undefined, invalid: false };
  const num = Number(trimmed);
  if (!Number.isFinite(num) || num < 0) return { value: undefined, invalid: true };
  return { value: num, invalid: false };
}

/**
 * Computes Revenue, Operating Cost, and Estimated Profit from the actual dataset's
 * total energy (kWh) and user-entered PKR/kWh assumptions.
 * Never invents missing figures: returns undefined (displayed as "Pending") when rates are absent.
 */
export function resolveFinancialMetrics(
  bundle: WebAnalyticsBundle | null,
  assumptions: FinancialAssumptionsState,
): ResolvedFinancials {
  const kpis = bundle?.kpis;
  const totalEnergy = kpis?.totalEnergyKwh;
  const hasEnergy = typeof totalEnergy === 'number' && Number.isFinite(totalEnergy);

  const parsedTariff = parseNonNegativeRate(assumptions.sellingTariff);
  const parsedCost = parseNonNegativeRate(assumptions.operatingCostRate);

  const userRevenue = hasEnergy && parsedTariff.value !== undefined ? totalEnergy * parsedTariff.value : undefined;
  const userCost = hasEnergy && parsedCost.value !== undefined ? totalEnergy * parsedCost.value : undefined;
  const userProfit = userRevenue !== undefined && userCost !== undefined ? userRevenue - userCost : undefined;

  const hasAnyUserAttempt = assumptions.sellingTariff.trim() !== '' || assumptions.operatingCostRate.trim() !== '';

  const revenue = userRevenue !== undefined
    ? userRevenue
    : !hasAnyUserAttempt
    ? kpis?.totalRevenuePkr
    : undefined;

  const cost = userCost !== undefined
    ? userCost
    : !hasAnyUserAttempt
    ? kpis?.totalOperatingCostPkr
    : undefined;

  const profit = userProfit !== undefined
    ? userProfit
    : !hasAnyUserAttempt
    ? kpis?.totalProfitPkr
    : undefined;

  const revenueOrigin: 'Calculated' | 'Estimated' | 'Pending' =
    userRevenue !== undefined ? 'Estimated' : revenue !== undefined ? 'Calculated' : 'Pending';
  const costOrigin: 'Calculated' | 'Estimated' | 'Pending' =
    userCost !== undefined ? 'Estimated' : cost !== undefined ? 'Calculated' : 'Pending';
  const profitOrigin: 'Calculated' | 'Estimated' | 'Pending' =
    userProfit !== undefined ? 'Estimated' : profit !== undefined ? 'Calculated' : 'Pending';

  const marginPct =
    profit !== undefined && revenue !== undefined && revenue > 0 ? (profit / revenue) * 100 : undefined;

  return {
    revenue,
    cost,
    profit,
    marginPct,
    revenueOrigin,
    costOrigin,
    profitOrigin,
    tariffRate: parsedTariff.value,
    costRate: parsedCost.value,
    tariffInvalid: parsedTariff.invalid,
    costInvalid: parsedCost.invalid,
    isEstimated: revenueOrigin === 'Estimated' || costOrigin === 'Estimated' || profitOrigin === 'Estimated',
  };
}

interface FinancialAssumptionsPanelProps {
  totalEnergyKwh?: number;
  assumptions: FinancialAssumptionsState;
  onChange: (next: FinancialAssumptionsState) => void;
  variant?: 'dark' | 'light';
}

export function FinancialAssumptionsPanel({
  totalEnergyKwh,
  assumptions,
  onChange,
  variant = 'dark',
}: FinancialAssumptionsPanelProps) {
  const isDark = variant === 'dark';
  const hasValue = assumptions.sellingTariff.trim() !== '' || assumptions.operatingCostRate.trim() !== '';
  const tariffInvalid = parseNonNegativeRate(assumptions.sellingTariff).invalid;
  const costInvalid = parseNonNegativeRate(assumptions.operatingCostRate).invalid;
  const energyLabel =
    typeof totalEnergyKwh === 'number' && Number.isFinite(totalEnergyKwh)
      ? `${Math.round(totalEnergyKwh).toLocaleString()} kWh`
      : 'dataset kWh';

  return (
    <div
      className={
        isDark
          ? 'rounded-xl p-5 sm:px-6 bg-white/[0.03] border border-white/[0.09] flex flex-col lg:flex-row lg:items-center justify-between gap-5'
          : 'ev-card p-5 sm:px-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5'
      }
    >
      <div className="space-y-1 max-w-xl">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <h3 className={`text-sm font-semibold ${isDark ? 'text-white' : 'ev-text-primary'}`}>
            Financial Assumptions
          </h3>
          <span className={`text-[11px] font-medium ${isDark ? 'text-[#FBBF24]' : 'ev-amber'}`}>
            Estimated · Not actual records
          </span>
        </div>
        <p className={`text-xs leading-relaxed ${isDark ? 'text-slate-400' : 'ev-text-muted'}`}>
          Enter PKR/kWh rates to estimate Revenue, Cost, and Profit using the imported dataset total ({energyLabel}).
          Leave blank to keep KPIs as <strong className={isDark ? 'text-slate-200' : 'ev-text-primary'}>Pending</strong>.
        </p>
        {(tariffInvalid || costInvalid) && (
          <p className="text-[11px] text-[#F87171]">
            Please enter non-negative numbers only.
          </p>
        )}
      </div>

      <div className="flex flex-col sm:flex-row sm:items-end gap-3 shrink-0">
        <label className="block space-y-1.5 w-full sm:w-44">
          <span className={`text-[11px] font-medium block ${isDark ? 'text-slate-300' : 'ev-text-secondary'}`}>
            Selling Tariff (PKR / kWh)
          </span>
          <input
            type="number"
            min="0"
            step="any"
            inputMode="decimal"
            placeholder="e.g. 60"
            value={assumptions.sellingTariff}
            onChange={(e) => onChange({ ...assumptions, sellingTariff: e.target.value })}
            className={
              isDark
                ? `w-full px-3 py-2 text-sm font-mono tabular-nums rounded-lg bg-[#070C16] text-white placeholder:text-slate-500 border focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/30 transition-colors ${
                    tariffInvalid ? 'border-[#F87171]' : 'border-white/[0.14] focus:border-[#3B82F6]'
                  }`
                : `ev-input w-full px-3 py-2 text-sm font-mono tabular-nums ${
                    tariffInvalid ? 'border-[#DC2626]' : ''
                  }`
            }
          />
        </label>

        <label className="block space-y-1.5 w-full sm:w-44">
          <span className={`text-[11px] font-medium block ${isDark ? 'text-slate-300' : 'ev-text-secondary'}`}>
            Operating Cost (PKR / kWh)
          </span>
          <input
            type="number"
            min="0"
            step="any"
            inputMode="decimal"
            placeholder="e.g. 35"
            value={assumptions.operatingCostRate}
            onChange={(e) => onChange({ ...assumptions, operatingCostRate: e.target.value })}
            className={
              isDark
                ? `w-full px-3 py-2 text-sm font-mono tabular-nums rounded-lg bg-[#070C16] text-white placeholder:text-slate-500 border focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/30 transition-colors ${
                    costInvalid ? 'border-[#F87171]' : 'border-white/[0.14] focus:border-[#3B82F6]'
                  }`
                : `ev-input w-full px-3 py-2 text-sm font-mono tabular-nums ${
                    costInvalid ? 'border-[#DC2626]' : ''
                  }`
            }
          />
        </label>

        {hasValue && (
          <button
            type="button"
            onClick={() => onChange({ sellingTariff: '', operatingCostRate: '' })}
            className={
              isDark
                ? 'inline-flex items-center justify-center gap-1.5 px-3 py-2 h-[38px] text-xs font-medium rounded-lg border border-white/[0.14] text-slate-300 hover:text-white hover:bg-white/[0.06] transition-colors whitespace-nowrap shrink-0 cursor-pointer'
                : 'ev-btn-secondary inline-flex items-center justify-center gap-1.5 px-3 py-2 h-[38px] text-xs whitespace-nowrap shrink-0 cursor-pointer'
            }
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Clear
          </button>
        )}
      </div>
    </div>
  );
}
