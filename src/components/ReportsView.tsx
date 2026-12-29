import { useState } from 'react';
import { Download, FileSpreadsheet } from 'lucide-react';
import { WebAnalyticsBundle } from '../data/analyticsBundle';
import { ChecklistView } from './ChecklistView';
import { FilesView, downloadTextFile } from './FilesView';
import { PageHero, SectionHeader, ToastKind } from './PagePrimitives';
import { Reveal } from './Reveal';

interface ReportsViewProps {
  bundle: WebAnalyticsBundle | null;
  checkedIds: Record<string, boolean>;
  onToggle: (id: string) => void;
  onReset: () => void;
  onNotify?: (kind: ToastKind, message: string) => void;
}

function csvEscape(value: string | number | undefined | null): string {
  if (value === undefined || value === null) return '';
  const str = String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function toCsv(headers: string[], rows: Array<Array<string | number | undefined | null>>): string {
  return [headers.map(csvEscape).join(','), ...rows.map((r) => r.map(csvEscape).join(','))].join('\n');
}

export function ReportsView({ bundle, checkedIds, onToggle, onReset, onNotify }: ReportsViewProps) {
  const [subTab, setSubTab] = useState<'files' | 'checklist'>('files');

  const exportMonthlyCsv = () => {
    const rows = bundle?.monthlyTrends ?? [];
    if (!rows.length) {
      onNotify?.('error', 'No monthly trend records loaded to export.');
      return;
    }
    const csv = toCsv(
      ['period', 'sessions', 'energy_kwh', 'revenue_pkr', 'cost_pkr', 'profit_pkr'],
      rows.map((r) => [r.period, r.sessions, r.energyKwh, r.revenuePkr ?? '', r.costPkr ?? '', r.profitPkr ?? '']),
    );
    downloadTextFile('boulder_monthly_trends.csv', csv);
    onNotify?.('success', `Exported ${rows.length} rows to boulder_monthly_trends.csv.`);
  };

  const exportHourlyCsv = () => {
    const rows = bundle?.hourlyDemand ?? [];
    if (!rows.length) {
      onNotify?.('error', 'No hourly demand records loaded to export.');
      return;
    }
    const csv = toCsv(
      ['hour', 'sessions', 'energy_kwh', 'avg_energy_kwh'],
      rows.map((r) => [r.hour, r.sessions, r.energyKwh, r.avgEnergyKwh]),
    );
    downloadTextFile('boulder_hourly_demand.csv', csv);
    onNotify?.('success', `Exported ${rows.length} rows to boulder_hourly_demand.csv.`);
  };

  const exportStationsCsv = () => {
    const rows = bundle?.stationMetrics ?? [];
    if (!rows.length) {
      onNotify?.('error', 'No station metrics loaded to export.');
      return;
    }
    const csv = toCsv(
      ['station_name', 'operator', 'zip_code', 'sessions', 'energy_kwh', 'avg_energy_kwh', 'dominant_demand', 'revenue_pkr', 'cost_pkr', 'profit_pkr'],
      rows.map((r) => [
        r.stationName,
        r.operator,
        r.zipCode,
        r.sessions,
        r.energyKwh,
        r.avgEnergyKwh,
        r.dominantDemand ?? '',
        r.revenuePkr ?? '',
        r.costPkr ?? '',
        r.profitPkr ?? '',
      ]),
    );
    downloadTextFile('boulder_station_metrics.csv', csv);
    onNotify?.('success', `Exported ${rows.length} rows to boulder_station_metrics.csv.`);
  };

  const exportDqCsv = () => {
    const rows = bundle?.dataQuality?.rules ?? [];
    if (!rows.length) {
      onNotify?.('error', 'No data quality audit rules loaded to export.');
      return;
    }
    const csv = toCsv(
      ['rule_id', 'category', 'description', 'violations', 'injected', 'detected'],
      rows.map((r) => [r.ruleId, r.category, r.description, r.violations, r.injected ?? '', r.detected ?? '']),
    );
    downloadTextFile('boulder_data_quality.csv', csv);
    onNotify?.('success', `Exported ${rows.length} rules to boulder_data_quality.csv.`);
  };

  const exports = [
    { title: 'Monthly Trends', filename: 'boulder_monthly_trends.csv', count: bundle?.monthlyTrends?.length ?? 0, unit: 'months', action: exportMonthlyCsv },
    { title: 'Hourly Demand Profile', filename: 'boulder_hourly_demand.csv', count: bundle?.hourlyDemand?.length ?? 0, unit: 'hours', action: exportHourlyCsv },
    { title: 'Station Performance', filename: 'boulder_station_metrics.csv', count: bundle?.stationMetrics?.length ?? 0, unit: 'stations', action: exportStationsCsv },
    { title: 'Data Quality Audit', filename: 'boulder_data_quality.csv', count: bundle?.dataQuality?.rules?.length ?? 0, unit: 'rules', action: exportDqCsv },
  ];

  return (
    <div className="space-y-10">
      <Reveal immediate>
        <PageHero
          kicker="Part 8 Deliverables · Real CSV Exports · Traceability"
          title="Reports, Exports &amp; Checklist"
          description="Download verified CSV datasets directly from the loaded Boulder bundle, browse project files across Stages 1–8, and track every requirement in Setup and Parts 1–8."
          rightSlot={
            <div className="flex items-center gap-1 p-1 bg-white/10 border border-white/15 rounded-lg shrink-0 self-start lg:self-auto">
              <button
                type="button"
                onClick={() => setSubTab('files')}
                className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  subTab === 'files' ? 'bg-[#2563EB] text-white' : 'text-slate-300 hover:text-white'
                }`}
              >
                Project Files
              </button>
              <button
                type="button"
                onClick={() => setSubTab('checklist')}
                className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  subTab === 'checklist' ? 'bg-[#2563EB] text-white' : 'text-slate-300 hover:text-white'
                }`}
              >
                Checklist
              </button>
            </div>
          }
        />
      </Reveal>

      {/* One-Click Verified CSV Exports */}
      <Reveal>
        <section className="space-y-4">
          <SectionHeader
            kicker="Browser-Side Exports"
            title="Verified Dataset CSV Downloads"
            description="Generated directly in-browser from the active analytics bundle (zero fabricated rows — ready for Excel, Power BI, or final report appendices)."
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {exports.map((item) => (
              <div key={item.filename} className="ev-card ev-card-hover p-5 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <FileSpreadsheet className="w-4 h-4 ev-accent-blue" />
                    <span className="text-[11px] font-mono tabular-nums ev-text-muted">
                      {item.count} {item.unit}
                    </span>
                  </div>
                  <p className="text-sm font-semibold ev-text-primary">{item.title}</p>
                  <p className="text-[11px] font-mono ev-text-muted truncate">{item.filename}</p>
                </div>
                <button
                  type="button"
                  onClick={item.action}
                  disabled={item.count === 0}
                  className="ev-btn-secondary inline-flex items-center justify-center gap-2 w-full px-3.5 py-2 text-xs font-semibold disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 ev-accent-blue" />
                  Export CSV
                </button>
              </div>
            ))}
          </div>
        </section>
      </Reveal>

      {subTab === 'files' ? (
        <FilesView onNotify={onNotify} />
      ) : (
        <ChecklistView checkedIds={checkedIds} onToggle={onToggle} onReset={onReset} />
      )}
    </div>
  );
}
