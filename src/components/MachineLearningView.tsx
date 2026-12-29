import { Activity, Brain, Gauge, Sparkles } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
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

interface MachineLearningViewProps {
  bundle: WebAnalyticsBundle | null;
}

export function MachineLearningView({ bundle }: MachineLearningViewProps) {
  const { chart } = useTheme();
  const reg = bundle?.regression;
  const lr = bundle?.classification?.logisticRegression;
  const rf = bundle?.classification?.randomForest;
  const cm = rf?.confusionMatrix ?? lr?.confusionMatrix;

  return (
    <div className="space-y-10">
      <Reveal immediate>
        <PageHero
          kicker="Page 07 · Machine Learning"
          title="Regression, Demand Classification &amp; Real Metrics"
          description="Spark MLlib 5-fold Elastic Net Regression (Energy kWh) and Station-Hour Classification (Logistic Regression & Random Forest). Zero fabricated scores."
          rightSlot={
            <div className="ev-dark-panel px-4 py-3 text-xs">
              <p className="text-slate-400 text-[11px]">Gradio Interfaces</p>
              <p className="text-[#60A5FA] font-mono font-semibold mt-0.5">Ports 7860 · 7861 · 7862</p>
            </div>
          }
        />
      </Reveal>

      {/* Regression Section */}
      <Reveal>
        <section className="ev-card p-6 sm:p-7 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold ev-text-primary">Regression — Energy Consumption (kWh)</h2>
              <p className="text-xs ev-text-muted mt-0.5">
                Source: <span className="font-mono ev-text-secondary">08_Machine_Learning_Regression.ipynb</span> · Leakage features dropped (<span className="font-mono">GHG_Savings</span>, <span className="font-mono">Gasoline_Savings</span>, <span className="font-mono">Charging_Time</span>)
              </p>
            </div>
            <DataOriginLabel origin={reg ? 'Predicted' : 'Pending'} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="ev-panel p-5 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs ev-text-muted">RMSE (kWh)</p>
                <p className="mt-1 text-2xl font-semibold font-mono tabular-nums ev-text-primary">{reg ? reg.rmse.toFixed(4) : 'Pending'}</p>
                {reg?.baselineRmse !== undefined && (
                  <p className="text-[11px] ev-text-muted mt-1 font-mono">Baseline: {reg.baselineRmse.toFixed(4)}</p>
                )}
              </div>
              <Activity className="w-5 h-5 ev-accent-blue shrink-0" />
            </div>
            <div className="ev-panel p-5 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs ev-text-muted">MAE (kWh)</p>
                <p className="mt-1 text-2xl font-semibold font-mono tabular-nums ev-text-primary">{reg ? reg.mae.toFixed(4) : 'Pending'}</p>
                {reg?.baselineMae !== undefined && (
                  <p className="text-[11px] ev-text-muted mt-1 font-mono">Baseline: {reg.baselineMae.toFixed(4)}</p>
                )}
              </div>
              <Gauge className="w-5 h-5 ev-accent-teal shrink-0" />
            </div>
            <div className="ev-panel p-5 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs ev-text-muted">R² Score</p>
                <p className="mt-1 text-2xl font-semibold font-mono tabular-nums ev-accent-blue">{reg ? reg.r2.toFixed(4) : 'Pending'}</p>
                {reg?.baselineR2 !== undefined && (
                  <p className="text-[11px] ev-text-muted mt-1 font-mono">Baseline: {reg.baselineR2.toFixed(4)}</p>
                )}
              </div>
              <Brain className="w-5 h-5 ev-accent-blue shrink-0" />
            </div>
          </div>

          {reg?.samples?.length ? (
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={reg.samples}>
                <CartesianGrid strokeDasharray="3 3" stroke={chart.grid} />
                <XAxis dataKey="label" tick={chart.axisTick} />
                <YAxis tick={chart.axisTick} />
                <Tooltip contentStyle={chart.tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Line type="monotone" dataKey="actual" name="Actual kWh" stroke={chart.teal} strokeWidth={2.2} />
                <Line type="monotone" dataKey="predicted" name="Predicted kWh" stroke={chart.blue} strokeWidth={2.2} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <EmptyState
              heightClass="min-h-[160px]"
              icon={<Brain className="w-5 h-5" />}
              title="No trained regression export loaded"
              description="Run 08_Machine_Learning_Regression.ipynb locally and import web_analytics_bundle.json from the top bar."
            />
          )}
        </section>
      </Reveal>

      {/* Classification Metrics */}
      <Reveal>
        <section className="ev-card overflow-hidden">
          <div className="px-6 py-4 border-b ev-border flex items-baseline justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold ev-text-primary">Classification — Low / Medium / High Demand</h2>
              <p className="text-xs ev-text-muted mt-0.5">
                Source: <span className="font-mono ev-text-secondary">09_Machine_Learning_Classification.ipynb</span> (seed=7, RF: 100 trees, maxDepth=5)
              </p>
            </div>
            <DataOriginLabel origin={lr || rf ? 'Predicted' : 'Pending'} />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="ev-table-head text-xs font-medium">
                <tr>
                  <th className="py-3 px-6">Model</th>
                  <th className="py-3 px-4 text-right">Accuracy</th>
                  <th className="py-3 px-4 text-right">Precision</th>
                  <th className="py-3 px-4 text-right">Recall</th>
                  <th className="py-3 px-6 text-right">F1-Score</th>
                </tr>
              </thead>
              <tbody className="ev-divide-y font-mono text-xs tabular-nums">
                {[
                  { label: 'Logistic Regression', data: lr },
                  { label: 'Random Forest (100 trees, depth 5)', data: rf },
                ].map((row) => (
                  <tr key={row.label} className="ev-row-hover transition-colors">
                    <td className="py-3 px-6 font-sans font-medium ev-text-primary">{row.label}</td>
                    <td className="py-3 px-4 text-right ev-text-secondary">{row.data ? `${(row.data.testAccuracy * 100).toFixed(2)}%` : 'Pending'}</td>
                    <td className="py-3 px-4 text-right ev-text-secondary">{row.data ? `${(row.data.precision * 100).toFixed(2)}%` : 'Pending'}</td>
                    <td className="py-3 px-4 text-right ev-text-secondary">{row.data ? `${(row.data.recall * 100).toFixed(2)}%` : 'Pending'}</td>
                    <td className="py-3 px-6 text-right font-semibold ev-accent-blue">{row.data ? `${(row.data.f1 * 100).toFixed(2)}%` : 'Pending'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </Reveal>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
        <Reveal>
          <div className="ev-card p-6 h-full space-y-4">
            <div className="flex items-baseline justify-between">
              <h2 className="text-base font-semibold ev-text-primary">Confusion Matrix</h2>
              <DataOriginLabel origin={cm ? 'Predicted' : 'Pending'} />
            </div>
            {cm ? (
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-center font-mono tabular-nums border-collapse">
                  <thead>
                    <tr>
                      <th className="p-2 text-left ev-text-muted font-sans">Actual \ Pred</th>
                      {cm.labels.map((lbl) => (
                        <th key={lbl} className="p-2 ev-text-secondary font-sans">{lbl.replace(' Demand', '')}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {cm.matrix.map((row, rIdx) => (
                      <tr key={cm.labels[rIdx]}>
                        <td className="p-2 text-left font-sans font-medium ev-text-primary whitespace-nowrap">
                          {cm.labels[rIdx].replace(' Demand', '')}
                        </td>
                        {row.map((val, cIdx) => (
                          <td
                            key={`${rIdx}-${cIdx}`}
                            className={`p-3 border ev-border font-semibold ${
                              rIdx === cIdx ? 'bg-[#2563EB]/12 ev-accent-blue' : 'ev-panel ev-text-secondary'
                            }`}
                          >
                            {val.toLocaleString()}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <EmptyState icon={<Activity className="w-5 h-5" />} title="Confusion matrix pending" description="Renders after exporting real test predictions from your trained classifier." />
            )}
          </div>
        </Reveal>

        <Reveal delayMs={60}>
          <div className="ev-card p-6 h-full space-y-4">
            <div className="flex items-baseline justify-between">
              <h2 className="text-base font-semibold ev-text-primary">Random Forest Feature Importance</h2>
              <DataOriginLabel origin={rf?.featureImportance?.length ? 'Calculated' : 'Pending'} />
            </div>
            {rf?.featureImportance?.length ? (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={rf.featureImportance} layout="vertical" margin={{ left: 12, right: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={chart.grid} horizontal={false} />
                  <XAxis type="number" tick={chart.axisTick} />
                  <YAxis type="category" dataKey="feature" width={125} tick={chart.axisTickStrong} />
                  <Tooltip contentStyle={chart.tooltipStyle} />
                  <Bar dataKey="importance" name="Importance" fill={chart.blue} radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState icon={<Brain className="w-5 h-5" />} title="Feature importance pending" description="Populates after running Random Forest locally." />
            )}
          </div>
        </Reveal>
      </section>

      {/* DARK HIGHLIGHT BAND: Connected Gradio Studio */}
      <Reveal>
        <section className="ev-dark-band p-6 sm:p-8 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.09em] text-[#60A5FA]">Separate ML Interface</p>
              <h2 className="text-lg font-semibold text-white mt-0.5">Connected Gradio ML Prediction Apps</h2>
            </div>
            <Sparkles className="w-4 h-4 text-[#2DD4BF]" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="ev-dark-panel p-4 space-y-1">
              <p className="font-mono font-semibold text-white">energy_prediction.py</p>
              <p className="text-slate-300">Step 4.8 standalone regression app · Port 7860</p>
            </div>
            <div className="ev-dark-panel p-4 space-y-1">
              <p className="font-mono font-semibold text-white">demand_classification.py</p>
              <p className="text-slate-300">Step 4.8 standalone classifier app · Port 7861</p>
            </div>
            <div className="rounded-xl p-4 bg-[#2563EB]/20 border border-[#3B82F6]/45 space-y-1">
              <p className="font-mono font-semibold text-[#60A5FA]">ev_ml_studio.py</p>
              <p className="text-slate-200">Unified 4-tab QORVEX ML &amp; Profit Studio · Port 7862</p>
            </div>
          </div>
        </section>
      </Reveal>
    </div>
  );
}
