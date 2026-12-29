import { Download, Layers, Database, Code2, Youtube } from 'lucide-react';
import { WebAnalyticsBundle } from '../data/analyticsBundle';
import { DataOriginLabel } from './DataOriginLabel';
import { downloadTextFile } from './FilesView';
import { PageHero, SectionHeader, ToastKind } from './PagePrimitives';
import { Reveal } from './Reveal';

interface PowerBiViewProps {
  bundle: WebAnalyticsBundle | null;
  onNotify?: (kind: ToastKind, message: string) => void;
}

const POWERBI_THEME_JSON = JSON.stringify(
  {
    name: 'QORVEX — Minimal Mixed Light & Midnight',
    dataColors: ['#2563EB', '#0D9488', '#0F172A', '#059669', '#D97706', '#DC2626', '#64748B', '#94A3B8'],
    background: '#F6F7F9',
    foreground: '#0F172A',
    tableAccent: '#2563EB',
    good: '#059669',
    bad: '#DC2626',
    neutral: '#D97706',
    visualStyles: {
      '*': {
        '*': {
          background: [{ color: { solid: { color: '#FFFFFF' } }, transparency: 0 }],
          border: [{ show: true, color: { solid: { color: '#E5E8EE' } }, radius: 10 }],
        },
      },
    },
  },
  null,
  2,
);

const PAGES = [
  { page: '1. Executive Overview', visuals: 'KPI Cards (Sessions, kWh, Revenue, Expenses, Profit), Monthly Trend, Operator Pie, Navigation Buttons' },
  { page: '2. Station Demand & Heat Map', visuals: 'Station-Hour Matrix Heat Map, Top 5 & Bottom 5 Stations, Max Highlighting, Detail Table 1' },
  { page: '3. Revenue, Costs & Profit', visuals: 'Stacked Column (Rev vs Cost), Profit by Location, Yearly Trend + Forecast, Detail Table 2' },
  { page: '4. Geography & Trends', visuals: 'Boulder ZIP/Station Map, Day × Hour Profile, Scatter Plot, Waterfall YOY' },
  { page: '5. YouTube Sentiment (7.7–7.8)', visuals: 'Sentiment KPI Cards, Dynamic Video Count, Polarity Pie, Trend Line, Python Word Cloud, 20-Label Audit' },
  { page: '6. Live Sheet & Sandbox', visuals: 'Google Sheets Web-CSV Refresh Table (Step 7.6), All 11 Required Practice Visuals' },
];

const DAX_SNIPPET = `Total Sessions = COUNTROWS('ev_sessions_powerbi')
Distinct Stations = DISTINCTCOUNT('ev_sessions_powerbi'[Station_Name])
Total Energy (kWh) = SUM('ev_sessions_powerbi'[Energy_kWh])
Average Energy (kWh) = AVERAGE('ev_sessions_powerbi'[Energy_kWh])
Total Revenue (PKR) = SUM('ev_sessions_powerbi'[Revenue_PKR])
Total Expenses (PKR) = SUM('ev_sessions_powerbi'[Electricity_Cost_PKR])
Total Profit (PKR) = [Total Revenue (PKR)] - [Total Expenses (PKR)]
Profit Margin (%) = DIVIDE([Total Profit (PKR)], [Total Revenue (PKR)], 0)`;

export function PowerBiView({ bundle, onNotify }: PowerBiViewProps) {
  const yt = bundle?.youtubeSentiment;

  return (
    <div className="space-y-10">
      <Reveal immediate>
        <PageHero
          kicker="Part 7 · Power BI Desktop · Star Schema · DAX"
          title="Power BI Dashboard Blueprint"
          description="Prepared star-schema datasets, shared DAX measures, importable theme JSON, and 6-page layout for Windows Power BI Desktop (no fabricated .pbix binary claims)."
          metaLine="Folder: EV_Charging_Big_Data_Project/powerbi/ · Requires Windows Power BI Desktop for final .pbix assembly"
          rightSlot={
            <button
              type="button"
              onClick={() => {
                downloadTextFile('qorvex_powerbi_theme.json', POWERBI_THEME_JSON);
                onNotify?.('success', 'Downloaded Power BI theme (qorvex_powerbi_theme.json).');
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold rounded-lg bg-[#2563EB] text-white hover:bg-[#3B82F6] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Download Theme JSON
            </button>
          }
        />
      </Reveal>

      {/* Honest Build Notice */}
      <Reveal>
        <section className="ev-card px-6 py-4 text-xs ev-text-secondary leading-relaxed border-l-2 border-l-[#2563EB]">
          <strong className="ev-text-primary">Honesty &amp; build notice:</strong> A compiled binary{' '}
          <span className="font-mono ev-accent-blue">.pbix</span> workbook must be assembled and saved on Windows inside{' '}
          <strong className="ev-text-primary">Power BI Desktop</strong> using your real CSV, Excel, JSON, MySQL, and Google Sheet Web-CSV exports (and must include a visible{' '}
          <strong className="ev-text-primary">Part 7 Code text box on every page</strong>). All preparation scripts and visuals live under{' '}
          <span className="font-mono ev-text-primary">EV_Charging_Big_Data_Project/powerbi/</span>.
        </section>
      </Reveal>

      {/* 6-Page Layout Table */}
      <Reveal>
        <section className="space-y-4">
          <SectionHeader
            kicker="Steps 7.3–7.8"
            title="6-Page Interactive Dashboard Blueprint"
            description="Unified visual language matching this platform: crisp off-white canvas, midnight highlights, electric blue & teal accents."
          />
          <div className="ev-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="ev-table-head text-[11px] uppercase tracking-wider font-medium">
                  <tr>
                    <th className="py-3.5 px-6 whitespace-nowrap">
                      <span className="inline-flex items-center gap-2">
                        <Layers className="w-3.5 h-3.5 ev-accent-blue" />
                        Report Page
                      </span>
                    </th>
                    <th className="py-3.5 px-6">Required Visuals &amp; Features</th>
                  </tr>
                </thead>
                <tbody className="ev-divide-y text-xs">
                  {PAGES.map((p) => (
                    <tr key={p.page} className="ev-row-hover transition-colors">
                      <td className="py-3.5 px-6 font-semibold ev-text-primary whitespace-nowrap">{p.page}</td>
                      <td className="py-3.5 px-6 ev-text-secondary leading-relaxed">{p.visuals}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </Reveal>

      {/* Star Schema & Core DAX */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
        <Reveal>
          <div className="ev-card p-6 sm:p-7 h-full flex flex-col justify-between gap-5">
            <div className="space-y-4">
              <div className="flex items-center gap-2.5">
                <Database className="w-4 h-4 ev-accent-blue" />
                <h2 className="text-base font-semibold ev-text-primary">Star Schema Relationships</h2>
              </div>
              <div className="space-y-2.5 font-mono text-xs ev-text-primary">
                <div className="p-3.5 ev-panel">
                  dim_station[Station_Name] (1) <span className="ev-accent-blue">→</span> ev_sessions_powerbi[Station_Name] (*)
                </div>
                <div className="p-3.5 ev-panel">
                  Dim_Date[Date] (1) <span className="ev-accent-blue">→</span> ev_sessions_powerbi[Start_Date] (*)
                </div>
                <div className="p-3.5 ev-panel">
                  youtube_videos_latest[video_id] (1) <span className="ev-accent-blue">→</span> youtube_comments_latest[video_id] (*)
                </div>
              </div>
            </div>
            <p className="text-xs ev-text-muted border-t ev-border pt-3">
              Do <strong className="ev-loss">NOT</strong> join on legacy{' '}
              <span className="font-mono ev-text-primary">ObjectID</span> — Boulder resets that identifier mid-dataset.
            </p>
          </div>
        </Reveal>

        <Reveal delayMs={60}>
          <div className="ev-card p-6 sm:p-7 h-full space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Code2 className="w-4 h-4 ev-accent-teal" />
                <h2 className="text-base font-semibold ev-text-primary">Core DAX Measures (Step 7.4)</h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  downloadTextFile('ev_core_dax.txt', DAX_SNIPPET);
                  onNotify?.('success', 'Downloaded core DAX measures (ev_core_dax.txt).');
                }}
                className="text-xs font-semibold ev-accent-blue hover:underline cursor-pointer"
              >
                Download .txt
              </button>
            </div>
            <pre className="ev-code-block p-4 text-[11px] font-mono overflow-x-auto leading-relaxed">
              {DAX_SNIPPET}
            </pre>
          </div>
        </Reveal>
      </section>

      {/* Theme Swatches */}
      <Reveal>
        <section className="ev-card p-6 space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-base font-semibold ev-text-primary">Theme Palette Included in JSON</h2>
            <span className="text-xs font-mono ev-text-muted">qorvex_powerbi_theme.json</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {[
              { name: 'Off-White', hex: '#F6F7F9' },
              { name: 'Surface', hex: '#FFFFFF' },
              { name: 'Midnight', hex: '#0F172A' },
              { name: 'Electric Blue', hex: '#2563EB' },
              { name: 'Teal', hex: '#0D9488' },
            ].map((swatch) => (
              <div key={swatch.hex} className="border ev-border rounded-lg p-3 ev-panel flex items-center gap-3">
                <span
                  className="w-7 h-7 rounded-md shrink-0 border border-black/10"
                  style={{ backgroundColor: swatch.hex }}
                />
                <div className="min-w-0">
                  <p className="text-xs font-medium ev-text-primary truncate">{swatch.name}</p>
                  <p className="text-[11px] font-mono ev-text-muted">{swatch.hex}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </Reveal>

      {/* Live YouTube Sentiment Status */}
      <Reveal>
        <section className="ev-card p-6 sm:p-7 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Youtube className="w-4 h-4 ev-accent-blue" />
              <h2 className="text-base font-semibold ev-text-primary">YouTube Live Sentiment Snapshot (Steps 7.7–7.8)</h2>
            </div>
            <DataOriginLabel origin={yt ? 'Original' : 'Pending'} />
          </div>
          {yt ? (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 font-mono tabular-nums">
              <div className="ev-panel p-4">
                <p className="font-sans text-[11px] uppercase tracking-wider ev-text-muted">Videos</p>
                <p className="text-xl font-semibold ev-text-primary mt-1.5">{yt.videosCount}</p>
              </div>
              <div className="ev-panel p-4">
                <p className="font-sans text-[11px] uppercase tracking-wider ev-text-muted">Pos / Neu / Neg</p>
                <p className="text-xl font-semibold ev-text-primary mt-1.5">
                  {yt.positiveCount} / {yt.neutralCount} / {yt.negativeCount}
                </p>
              </div>
              <div className="ev-panel p-4">
                <p className="font-sans text-[11px] uppercase tracking-wider ev-text-muted">Snapshot Date</p>
                <p className="text-lg font-semibold ev-text-primary mt-1.5">{yt.snapshotDate}</p>
              </div>
              <div className="ev-panel p-4">
                <p className="font-sans text-[11px] uppercase tracking-wider ev-text-muted">20-Label Match</p>
                <p className="text-xl font-semibold ev-accent-teal mt-1.5">
                  {yt.manualAgreementPct !== undefined ? `${yt.manualAgreementPct.toFixed(1)}%` : 'Pending'}
                </p>
              </div>
            </div>
          ) : (
            <p className="text-xs ev-text-secondary leading-relaxed">
              Run <span className="font-mono ev-text-primary">scripts/youtube_data_collection.py</span> with your private{' '}
              <span className="font-mono ev-accent-blue">YOUTUBE_API_KEY</span> environment variable, manually label the 20 exported comments, and re-export your JSON bundle to display live counts here.
            </p>
          )}
        </section>
      </Reveal>
    </div>
  );
}
