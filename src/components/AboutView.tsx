import { BarChart3, Brain, ExternalLink, LayoutDashboard, Layers, ShieldAlert, Compass } from 'lucide-react';
import { PROJECT_META } from '../data/projectData';
import { PageHero, SectionHeader } from './PagePrimitives';
import { Reveal } from './Reveal';

const TECH_STACK = [
  { layer: 'Data & Storage', tools: 'City of Boulder Open Data (ArcGIS), HDFS, Hive/Parquet, MySQL, BigQuery' },
  { layer: 'Big Data & ETL', tools: 'Apache Hadoop 3.3, Apache Spark 3.5 (PySpark), Spark SQL, Structured Streaming' },
  { layer: 'Machine Learning', tools: 'PySpark MLlib (LinearRegression Elastic Net, Logistic Regression, Random Forest)' },
  { layer: 'Web Platform', tools: 'React 19, TypeScript, Vite 8, Tailwind CSS v4, Recharts' },
  { layer: 'ML Interface', tools: 'Gradio (Ports 7860, 7861, and Unified Studio 7862)' },
  { layer: 'Business Intelligence', tools: 'Microsoft Power BI Desktop, DAX, Star Schema, Google Sheets CSV, YouTube API' },
];

const OBJECTIVES = [
  'Clean and audit 148,136 real public EV charging sessions from the City of Boulder with transparent data-quality rules.',
  'Classify station-hour demand into Low, Medium, and High tiers using training-set-only P33/P67 energy thresholds.',
  'Predict session energy consumption (kWh) and evaluate models strictly with RMSE, MAE, R², Accuracy, Precision, Recall, and F1.',
  'Calculate station-level revenue, electricity operating cost, and profit margin under documented PKR tariff assumptions.',
  'Deliver three synchronized interfaces — Web Analytics Platform, Gradio ML Studio, and Power BI Desktop blueprint.',
];

export function AboutView() {
  return (
    <div className="space-y-10 max-w-6xl">
      <Reveal immediate>
        <PageHero
          kicker="BS Data Science (2023–2027) · IMSciences Peshawar"
          title="About This Project"
          description="Academic scope, methodology, approved City of Boulder dataset citation, three-component architecture, and transparency commitments."
          metaLine={`${PROJECT_META.student} · Instructor: ${PROJECT_META.instructor} · ${PROJECT_META.proposalDate} → ${PROJECT_META.deadline}`}
        />
      </Reveal>

      {/* Academic Identity & Problem Statement */}
      <Reveal>
        <section className="ev-card p-6 sm:p-7 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 border-b ev-border pb-4">
            <h2 className="text-lg font-semibold ev-text-primary">{PROJECT_META.title}</h2>
            <span className="text-xs font-mono ev-accent-blue font-semibold">{PROJECT_META.course}</span>
          </div>
          <p className="text-sm ev-text-secondary leading-relaxed max-w-3xl">
            <strong className="ev-text-primary">Problem Statement:</strong> As public EV infrastructure expands, municipal and commercial operators need reliable analytics to identify peak charging windows, prevent grid congestion, forecast energy demand, and assess station profitability — without obscuring data quality caveats or mixing real telemetry with synthetic assumptions.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm pt-1">
            <div className="ev-panel p-4">
              <p className="text-[11px] uppercase tracking-wider ev-text-muted">Student</p>
              <p className="font-semibold ev-text-primary mt-1">{PROJECT_META.student}</p>
            </div>
            <div className="ev-panel p-4">
              <p className="text-[11px] uppercase tracking-wider ev-text-muted">Program</p>
              <p className="font-semibold ev-text-primary mt-1">{PROJECT_META.program}</p>
            </div>
            <div className="ev-panel p-4">
              <p className="text-[11px] uppercase tracking-wider ev-text-muted">Instructor</p>
              <p className="font-semibold ev-text-primary mt-1">{PROJECT_META.instructor}</p>
            </div>
            <div className="ev-panel p-4">
              <p className="text-[11px] uppercase tracking-wider ev-text-muted">Submission Window</p>
              <p className="font-semibold ev-text-primary mt-1 font-mono text-xs">{PROJECT_META.proposalDate} → {PROJECT_META.deadline}</p>
            </div>
          </div>
        </section>
      </Reveal>

      {/* Objectives */}
      <Reveal>
        <section className="space-y-4">
          <SectionHeader
            kicker="Methodology & Scope"
            title="Core Project Objectives"
            description="Every analytical step maps to the eight parts of the approved BS Data Science Big Data Analytics syllabus."
          />
          <div className="ev-card p-6 sm:p-7">
            <ul className="space-y-3.5 text-sm ev-text-secondary">
              {OBJECTIVES.map((obj, idx) => (
                <li key={idx} className="flex items-start gap-3.5">
                  <span className="font-mono text-xs font-semibold ev-accent-blue pt-0.5 tabular-nums shrink-0">
                    0{idx + 1}
                  </span>
                  <span className="leading-relaxed">{obj}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </Reveal>

      {/* Three-Component Architecture (Midnight highlight band) */}
      <Reveal>
        <section className="ev-dark-band p-6 sm:p-8 space-y-5">
          <SectionHeader onDark kicker="System Architecture" title="Three Integrated Components" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
            <div className="ev-dark-panel p-6 space-y-3">
              <span className="w-10 h-10 rounded-xl bg-[#2563EB]/20 border border-[#3B82F6]/35 text-[#60A5FA] flex items-center justify-center">
                <LayoutDashboard className="w-5 h-5" />
              </span>
              <p className="text-sm font-semibold text-white">1. Web Analytics Platform</p>
              <p className="text-xs text-slate-300 leading-relaxed">
                React + Recharts interface displaying verified Boulder audit metrics, interactive demand &amp; profit calculators, ML/streaming/DQ summaries, Power BI prep, verified CSV exports, and local JSON export loading.
              </p>
            </div>

            <div className="ev-dark-panel p-6 space-y-3">
              <span className="w-10 h-10 rounded-xl bg-[#14B8A6]/18 border border-[#2DD4BF]/35 text-[#2DD4BF] flex items-center justify-center">
                <Brain className="w-5 h-5" />
              </span>
              <p className="text-sm font-semibold text-white">2. Gradio ML Studio</p>
              <p className="text-xs text-slate-300 leading-relaxed">
                Connects directly to the saved regression and classification PipelineModels: standalone Step 4.8 apps (ports 7860 &amp; 7861) plus unified QORVEX ML Studio (port 7862).
              </p>
            </div>

            <div className="ev-dark-panel p-6 space-y-3">
              <span className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 text-white flex items-center justify-center">
                <BarChart3 className="w-5 h-5" />
              </span>
              <p className="text-sm font-semibold text-white">3. Power BI Desktop BI</p>
              <p className="text-xs text-slate-300 leading-relaxed">
                Business intelligence layer built from exported CSV, Excel, JSON, MySQL, live Google Sheets CSV, and YouTube API snapshots with shared DAX measures.
              </p>
            </div>
          </div>
        </section>
      </Reveal>

      {/* Technology Stack */}
      <Reveal>
        <section className="space-y-4">
          <SectionHeader kicker="Technology Stack" title="Tools &amp; Frameworks" />
          <div className="ev-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="ev-table-head text-[11px] uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-6 whitespace-nowrap">
                      <span className="inline-flex items-center gap-2">
                        <Layers className="w-3.5 h-3.5 ev-accent-blue" />
                        Layer
                      </span>
                    </th>
                    <th className="py-3 px-6">Technologies</th>
                  </tr>
                </thead>
                <tbody className="ev-divide-y">
                  {TECH_STACK.map((row) => (
                    <tr key={row.layer} className="ev-row-hover transition-colors">
                      <td className="py-3 px-6 font-semibold ev-text-primary whitespace-nowrap">{row.layer}</td>
                      <td className="py-3 px-6 ev-text-secondary">{row.tools}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </Reveal>

      {/* Limitations & Future Work */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
        <Reveal>
          <div className="ev-card p-6 h-full space-y-3">
            <div className="flex items-center gap-2.5">
              <ShieldAlert className="w-4 h-4 ev-amber" />
              <h3 className="text-sm font-semibold ev-text-primary">Documented Limitations</h3>
            </div>
            <ul className="space-y-2 text-xs ev-text-secondary leading-relaxed list-disc pl-4">
              <li>Raw City of Boulder logs do not include utility tariffs or billing amounts; all PKR figures are modeled scenario calculations.</li>
              <li>Year 2023 covers 11 months (January–November), so year-over-year percentages are explicitly labeled <span className="font-mono ev-text-primary">(11 mo)</span>.</li>
              <li>56,386 duplicate session tuples (DQ-05) are audited and reported explicitly rather than silently dropped.</li>
              <li>ML training, Structured Streaming runs, and compiled Power BI <span className="font-mono ev-text-primary">.pbix</span> output require local execution environments.</li>
            </ul>
          </div>
        </Reveal>

        <Reveal delayMs={60}>
          <div className="ev-card p-6 h-full space-y-3">
            <div className="flex items-center gap-2.5">
              <Compass className="w-4 h-4 ev-accent-teal" />
              <h3 className="text-sm font-semibold ev-text-primary">Future Work</h3>
            </div>
            <ul className="space-y-2 text-xs ev-text-secondary leading-relaxed list-disc pl-4">
              <li>Integrate live utility time-of-use tariff feeds and seasonal weather covariates for higher R² energy forecasting.</li>
              <li>Expand demand classification to multi-horizon (next-hour and next-day) station-level forecasting with GBT pipelines.</li>
              <li>Automate daily ArcGIS polling into cloud object storage with scheduled PySpark Delta Lake compaction.</li>
            </ul>
          </div>
        </Reveal>
      </section>

      {/* Primary Data Source & Citation */}
      <Reveal>
        <section className="ev-card p-6 sm:p-7 space-y-3">
          <h2 className="text-base font-semibold ev-text-primary">Primary Data Source &amp; Research Reference</h2>
          <p className="text-xs ev-text-secondary leading-relaxed">
            <strong className="ev-text-primary">License:</strong> {PROJECT_META.datasetLicense}. Official City of Boulder ArcGIS FeatureServer/0 verified live at{' '}
            <span className="font-mono ev-accent-blue font-semibold">148,136</span> records.
          </p>
          <p className="text-xs ev-text-secondary leading-relaxed">
            <strong className="ev-text-primary">Citation:</strong> {PROJECT_META.paperAuthors} (2026). “{PROJECT_META.paperTitle}.” {PROJECT_META.paperMeta}.
          </p>
          <div className="flex flex-wrap gap-5 pt-2 text-xs">
            <a
              href={PROJECT_META.portalUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 ev-accent-blue hover:underline font-semibold"
            >
              Boulder Open Data Portal <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <a
              href="https://www.nature.com/articles/s41598-026-79166-x"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 ev-accent-teal hover:underline font-semibold"
            >
              Scientific Reports Paper <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </section>
      </Reveal>
    </div>
  );
}
