import { Cpu, HardDrive, Layers, Terminal } from 'lucide-react';
import { PageHero, SectionHeader } from './PagePrimitives';
import { Reveal } from './Reveal';

const STACK_ROWS = [
  { layer: 'Storage & Distributed FS', tool: 'Hadoop 3.4.1 / HDFS', detail: 'Single-node WSL Ubuntu 22.04 · Ports 9000 (RPC) & 9870 (NameNode UI) · Replication factor 1', artifact: 'documentation/wsl_hadoop_setup.md' },
  { layer: 'Data Engineering & Cleaning', tool: 'PySpark 3.5.7 + Pandas 2.2.3', detail: 'Dual US/ISO timestamp coalesce, session dedup, 11 filter checks, Pandas vs PySpark Live 1 match', artifact: 'notebooks/01–03_*.ipynb' },
  { layer: 'Relational & Window SQL', tool: 'Spark SQL & MySQL', detail: '4 normalized tables, inner/left/right/full/anti joins, rank/dense_rank/row_number/lead/lag, UDF optimization', artifact: 'sql/create_tables.sql, analysis_queries.sql' },
  { layer: 'Cloud Warehouse & ETL', tool: 'Google BigQuery Sandbox', detail: 'Datasets sales_dw & survey (US), idempotent to_gbq reload (Live 3), 2018 NYC Yellow Taxi Q1–Q10 + custom EV query', artifact: 'notebooks/11_BigQuery_ETL.ipynb, sql/bigquery_queries.sql' },
  { layer: 'Machine Learning', tool: 'Spark MLlib', detail: 'Elastic Net CV Linear Regression, Logistic Regression, Random Forest (100 trees, depth 5), Live 4 leakage audit', artifact: 'notebooks/08–09_*.ipynb' },
  { layer: 'BI & Real-Time APIs', tool: 'Power BI Desktop + YouTube v3', detail: 'CSV/Excel/JSON/MySQL, Live Google Sheet Web CSV, TextBlob sentiment + 20 manual labels', artifact: 'powerbi/, scripts/youtube_data_collection.py' },
];

const PIPELINE_NODES = [
  { step: '01', title: 'Boulder Open Data', sub: '148,136 raw rows · CSV/JSON' },
  { step: '02', title: 'Hadoop HDFS', sub: 'Ports 9000 / 9870 · Parquet' },
  { step: '03', title: 'PySpark ETL', sub: 'Dual timestamps · DQ rules' },
  { step: '04', title: 'MLlib & Streaming', sub: 'Elastic Net · RF · Windows' },
  { step: '05', title: 'Web / Gradio / BI', sub: 'React · Ports 7860–62 · DAX' },
];

export function BigDataView() {
  return (
    <div className="space-y-10">
      <Reveal immediate>
        <PageHero
          kicker="Page 08 · Big Data Processing"
          title="Hadoop, HDFS, PySpark &amp; Cloud ETL Architecture"
          description="End-to-end distributed data engineering pipeline preserving all 8 assignment parts with reproducible pinned dependencies."
          metaLine="Ubuntu 22.04 WSL · OpenJDK 11 · Hadoop 3.4.1 · PySpark 3.5.7 · NumPy 1.26.4"
        />
      </Reveal>

      {/* Dark Highlight Architecture Flow */}
      <Reveal>
        <section className="ev-dark-band p-6 sm:p-8 space-y-5">
          <SectionHeader onDark kicker="Architecture Flow" title="End-to-End EV Data Pipeline" />
          <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
            {PIPELINE_NODES.map((node, i) => (
              <div key={node.step} className="relative ev-dark-panel p-4 flex flex-col justify-between gap-2">
                <span className="text-[11px] font-mono text-[#60A5FA]">{node.step}</span>
                <div>
                  <p className="text-sm font-semibold text-white">{node.title}</p>
                  <p className="text-[11px] text-slate-400 mt-1">{node.sub}</p>
                </div>
                {i < PIPELINE_NODES.length - 1 && (
                  <span aria-hidden="true" className="hidden md:block absolute -right-2.5 top-1/2 -translate-y-1/2 text-[#60A5FA] font-mono text-sm z-10">→</span>
                )}
              </div>
            ))}
          </div>
        </section>
      </Reveal>

      {/* Environment Cards */}
      <Reveal>
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Runtime OS', value: 'Ubuntu 22.04 WSL', sub: 'OpenJDK 11 + personal user', icon: Terminal },
            { label: 'Hadoop Version', value: '3.4.1 (HDFS)', sub: 'Ports 9000 & 9870', icon: HardDrive },
            { label: 'Spark Engine', value: 'PySpark 3.5.7', sub: 'UTC session timezone', icon: Cpu },
            { label: 'Python Core', value: 'NumPy 1.26.4', sub: 'Pandas 2.2.3 · PyArrow 17.0', icon: Layers },
          ].map((item, idx) => {
            const Icon = item.icon;
            return (
              <Reveal key={item.label} delayMs={idx * 40}>
                <div className="ev-card ev-card-hover p-5 space-y-2 h-full">
                  <div className="flex items-center gap-1.5 text-xs ev-text-muted">
                    <Icon className="w-3.5 h-3.5 ev-accent-blue" /> {item.label}
                  </div>
                  <p className="text-lg font-semibold font-mono ev-text-primary">{item.value}</p>
                  <p className="text-xs ev-text-muted">{item.sub}</p>
                </div>
              </Reveal>
            );
          })}
        </section>
      </Reveal>

      {/* Processing Table */}
      <Reveal>
        <section className="ev-card overflow-hidden">
          <div className="px-6 py-4 border-b ev-border">
            <h2 className="text-base font-semibold ev-text-primary">Processing Stack &amp; ETL Artifacts</h2>
            <p className="text-xs ev-text-muted mt-0.5">Exact versions pinned in <span className="font-mono ev-text-secondary">requirements.txt</span></p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="ev-table-head text-xs font-medium">
                <tr>
                  <th className="py-3 px-6 whitespace-nowrap">Layer</th>
                  <th className="py-3 px-4 whitespace-nowrap">Technology</th>
                  <th className="py-3 px-4">Responsibilities</th>
                  <th className="py-3 px-6 whitespace-nowrap">Repository Files</th>
                </tr>
              </thead>
              <tbody className="ev-divide-y">
                {STACK_ROWS.map((row) => (
                  <tr key={row.layer} className="ev-row-hover transition-colors align-top">
                    <td className="py-3.5 px-6 font-medium ev-text-primary whitespace-nowrap">{row.layer}</td>
                    <td className="py-3.5 px-4 font-mono text-xs ev-accent-blue whitespace-nowrap">{row.tool}</td>
                    <td className="py-3.5 px-4 text-xs ev-text-secondary leading-relaxed">{row.detail}</td>
                    <td className="py-3.5 px-6 font-mono text-xs ev-text-muted whitespace-nowrap">{row.artifact}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </Reveal>

      <Reveal>
        <section className="ev-card p-6 space-y-3">
          <h2 className="text-base font-semibold ev-text-primary">Execution Order (WSL Ubuntu)</h2>
          <div className="ev-code-block p-4 overflow-x-auto font-mono text-xs leading-relaxed">
            <pre>{`sudo service ssh start && start-dfs.sh
jps                                 # Verify NameNode, DataNode, SecondaryNameNode
source ~/bda/bin/activate
python3 EV_Charging_Big_Data_Project/scripts/data_collection.py
python3 EV_Charging_Big_Data_Project/scripts/prepare_sheets_sample.py
jupyter notebook EV_Charging_Big_Data_Project/notebooks/
# Run notebooks in order: 01 -> 02 -> 03 -> 04 -> 05 -> 06 -> 07 -> 11 -> 08 -> 09 -> 12 -> 10`}</pre>
          </div>
        </section>
      </Reveal>
    </div>
  );
}
