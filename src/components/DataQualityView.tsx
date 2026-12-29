import { AlertTriangle, CheckCircle2, Lock, ShieldCheck } from 'lucide-react';
import { WebAnalyticsBundle } from '../data/analyticsBundle';
import { DataOriginLabel } from './DataOriginLabel';
import { PageHero } from './PagePrimitives';
import { Reveal } from './Reveal';

interface DataQualityViewProps {
  bundle: WebAnalyticsBundle | null;
}

const DEFAULT_DQ_CHECKS = [
  { id: 'DQ-01', category: 'Missing', desc: 'Null or empty Station_Name' },
  { id: 'DQ-02', category: 'Missing', desc: 'Null or empty Start_Date___Time' },
  { id: 'DQ-03', category: 'Missing', desc: 'Null or empty End_Date___Time (4 known raw rows)' },
  { id: 'DQ-04', category: 'Duplicate', desc: 'Duplicate ObjectId2 primary key' },
  { id: 'DQ-05', category: 'Duplicate', desc: 'Duplicate session tuple (Station, Start, End, Energy)' },
  { id: 'DQ-06', category: 'Range', desc: 'Negative Energy_kWh (< 0)' },
  { id: 'DQ-07', category: 'Range', desc: 'Zero Energy_kWh (= 0, 16,113 known raw rows)' },
  { id: 'DQ-08', category: 'Range', desc: 'Unrealistic single-session energy (> 150 kWh on Level 2)' },
  { id: 'DQ-09', category: 'Date', desc: 'Session End_Timestamp before Start_Timestamp' },
  { id: 'DQ-10', category: 'Date', desc: 'Out-of-range Start year (< 2018 or > 2023)' },
  { id: 'DQ-11', category: 'Domain', desc: 'ZIP code outside Boulder range (80301–80305)' },
  { id: 'DQ-12', category: 'Consistency', desc: 'Charging time exceeds total plug-in duration' },
  { id: 'DQ-13', category: 'Format', desc: 'Invalid or unrecognized timestamp format' },
];

export function DataQualityView({ bundle }: DataQualityViewProps) {
  const rules = bundle?.dataQuality?.rules ?? [];
  const biasAudit = bundle?.dataQuality?.biasAudit ?? [];
  const passingCount = rules.filter((r) => r.violations === 0).length;
  const flaggedCount = rules.filter((r) => r.violations > 0).length;

  return (
    <div className="space-y-10">
      <Reveal immediate>
        <PageHero
          kicker="Page 10 · Data Quality & Privacy"
          title="Automated Validation, Masking &amp; Bias Governance"
          description="13 PySpark data quality rules, controlled seed=7 error injection testing, PII masking with salted SHA-256 hashing, regression bias audit, and HDFS access controls."
        />
      </Reveal>

      {rules.length > 0 && (
        <Reveal>
          <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="ev-card ev-card-hover p-5 space-y-2">
              <div className="flex items-center gap-1.5 text-xs ev-text-muted">
                <ShieldCheck className="w-3.5 h-3.5 ev-accent-blue" /> Rules Evaluated
              </div>
              <p className="text-3xl font-semibold font-mono tabular-nums ev-text-primary">{rules.length}</p>
            </div>
            <div className="ev-card ev-card-hover p-5 space-y-2">
              <div className="flex items-center gap-1.5 text-xs ev-text-muted">
                <CheckCircle2 className="w-3.5 h-3.5 ev-profit" /> Clean Rules
              </div>
              <p className="text-3xl font-semibold font-mono tabular-nums ev-profit">{passingCount}</p>
            </div>
            <div className="ev-card ev-card-hover p-5 space-y-2">
              <div className="flex items-center gap-1.5 text-xs ev-text-muted">
                <AlertTriangle className="w-3.5 h-3.5 ev-loss" /> Rules with Findings
              </div>
              <p className="text-3xl font-semibold font-mono tabular-nums ev-loss">{flaggedCount}</p>
            </div>
          </section>
        </Reveal>
      )}

      <Reveal>
        <section className="ev-card overflow-hidden">
          <div className="px-6 py-4 border-b ev-border flex items-baseline justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold ev-text-primary">13 PySpark Data Quality Rules</h2>
              <p className="text-xs ev-text-muted mt-0.5">Implemented in <span className="font-mono ev-text-secondary">notebooks/10_Data_Quality.ipynb</span></p>
            </div>
            <DataOriginLabel origin={rules.length ? 'Calculated' : 'Pending'} />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="ev-table-head text-xs font-medium">
                <tr>
                  <th className="py-2.5 px-6">Rule</th>
                  <th className="py-2.5 px-4">Category</th>
                  <th className="py-2.5 px-4">Check Description</th>
                  <th className="py-2.5 px-4 text-right">Violations</th>
                  <th className="py-2.5 px-6 text-right">Injected / Detected (seed=7)</th>
                </tr>
              </thead>
              <tbody className="ev-divide-y text-xs">
                {rules.length > 0
                  ? rules.map((r) => (
                      <tr key={r.ruleId} className="ev-row-hover transition-colors">
                        <td className="py-2.5 px-6 font-mono font-semibold ev-accent-blue">{r.ruleId}</td>
                        <td className="py-2.5 px-4 ev-text-secondary">{r.category}</td>
                        <td className="py-2.5 px-4 ev-text-primary">{r.description}</td>
                        <td className={`py-2.5 px-4 text-right font-mono tabular-nums ${r.violations > 0 ? 'ev-loss font-semibold' : 'ev-profit'}`}>
                          {r.violations.toLocaleString()}
                        </td>
                        <td className="py-2.5 px-6 text-right font-mono tabular-nums ev-text-muted">
                          {r.injected !== undefined ? `${r.injected} / ${r.detected ?? 0}` : 'Pending NB 10'}
                        </td>
                      </tr>
                    ))
                  : DEFAULT_DQ_CHECKS.map((r) => (
                      <tr key={r.id} className="ev-row-hover transition-colors">
                        <td className="py-2.5 px-6 font-mono font-semibold ev-accent-blue">{r.id}</td>
                        <td className="py-2.5 px-4 ev-text-secondary">{r.category}</td>
                        <td className="py-2.5 px-4 ev-text-primary">{r.desc}</td>
                        <td className="py-2.5 px-4 text-right ev-text-muted">Pending</td>
                        <td className="py-2.5 px-6 text-right ev-text-muted">Pending</td>
                      </tr>
                    ))}
              </tbody>
            </table>
          </div>
        </section>
      </Reveal>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
        <Reveal>
          <div className="ev-card p-6 h-full space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold ev-text-primary">Privacy &amp; Access Controls (Steps 6.3 &amp; 6.5)</h2>
              <Lock className="w-4 h-4 ev-accent-teal" />
            </div>
            <ul className="space-y-2.5 text-xs ev-text-secondary leading-relaxed list-disc pl-4">
              <li><strong className="ev-text-primary">Masking:</strong> Dummy emails/phones masked before export; real PII never collected.</li>
              <li><strong className="ev-text-primary">Salted SHA-256:</strong> Reads <span className="font-mono ev-accent-blue">PRIVACY_HASH_SALT</span> strictly from environment variable (never committed to Git).</li>
              <li><strong className="ev-text-primary">Binning:</strong> Sensitive numeric values grouped into discrete ranges.</li>
              <li><strong className="ev-text-primary">HDFS Permissions:</strong> <span className="font-mono ev-text-primary">chmod 700</span> tested via <span className="font-mono ev-text-primary">HADOOP_USER_NAME=guest</span>.</li>
            </ul>
          </div>
        </Reveal>

        <Reveal delayMs={60}>
          <div className="ev-card p-6 h-full space-y-3">
            <div className="flex items-baseline justify-between">
              <h2 className="text-base font-semibold ev-text-primary">Model Error / Bias Audit (Step 6.4)</h2>
              <DataOriginLabel origin={biasAudit.length ? 'Calculated' : 'Pending'} />
            </div>
            {biasAudit.length ? (
              <div className="overflow-x-auto">
                <table className="w-full text-xs font-mono tabular-nums">
                  <thead className="ev-text-muted font-sans border-b ev-border">
                    <tr>
                      <th className="py-2 text-left font-medium">Group</th>
                      <th className="py-2 text-right font-medium">Rows</th>
                      <th className="py-2 text-right font-medium">MAE</th>
                      <th className="py-2 text-right font-medium">Mean Err</th>
                    </tr>
                  </thead>
                  <tbody className="ev-divide-y">
                    {biasAudit.map((b) => (
                      <tr key={`${b.groupType}-${b.groupValue}`}>
                        <td className="py-2 font-sans ev-text-primary">{b.groupValue}</td>
                        <td className="py-2 text-right ev-text-secondary">{b.rowCount.toLocaleString()}</td>
                        <td className="py-2 text-right ev-accent-blue">{b.mae.toFixed(3)}</td>
                        <td className="py-2 text-right ev-text-muted">{b.meanError.toFixed(3)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-xs ev-text-secondary leading-relaxed">
                Run <span className="font-mono ev-text-primary">10_Data_Quality.ipynb</span> and export your bundle to inspect MAE and residual bias across <span className="font-mono">Station_Operator</span>, <span className="font-mono">Zip_Postal_Code</span>, and demand classes.
              </p>
            )}
          </div>
        </Reveal>
      </section>
    </div>
  );
}
