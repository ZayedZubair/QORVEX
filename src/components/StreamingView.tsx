import { Activity, BookmarkCheck, Database, Layers } from 'lucide-react';
import { WebAnalyticsBundle } from '../data/analyticsBundle';
import { DataOriginLabel } from './DataOriginLabel';
import { PageHero } from './PagePrimitives';
import { Reveal } from './Reveal';

interface StreamingViewProps {
  bundle: WebAnalyticsBundle | null;
}

export function StreamingView({ bundle }: StreamingViewProps) {
  const st = bundle?.streaming;

  return (
    <div className="space-y-10">
      <Reveal immediate>
        <PageHero
          kicker="Page 09 · Real-Time Streaming"
          title="Spark Structured Streaming &amp; Checkpoint Recovery"
          description="CSV-based HDFS micro-batches (no Kafka required) featuring explicit StructType schemas, UTC event-time windows, watermarks, and live ML scoring."
          metaLine={st ? `Live run loaded · ${st.batchesProduced} batches processed` : 'Local execution pending — run streaming_producer.py & streaming_processor.py'}
        />
      </Reveal>

      <Reveal>
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="ev-card ev-card-hover p-5 space-y-2.5">
            <div className="flex items-center justify-between text-xs ev-text-muted">
              <span className="inline-flex items-center gap-1.5"><Layers className="w-3.5 h-3.5 ev-accent-blue" /> CSV Batches</span>
              <DataOriginLabel origin={st ? 'Calculated' : 'Pending'} />
            </div>
            <p className="text-2xl font-semibold font-mono tabular-nums ev-text-primary">{st ? st.batchesProduced : '≥ 20 req.'}</p>
            <p className="text-xs ev-text-muted">Chronological HDFS drop</p>
          </div>

          <div className="ev-card ev-card-hover p-5 space-y-2.5">
            <div className="flex items-center justify-between text-xs ev-text-muted">
              <span className="inline-flex items-center gap-1.5"><Activity className="w-3.5 h-3.5 ev-accent-teal" /> Rows Processed</span>
              <DataOriginLabel origin={st ? 'Calculated' : 'Pending'} />
            </div>
            <p className="text-2xl font-semibold font-mono tabular-nums ev-text-primary">{st ? st.rowsProcessed.toLocaleString() : 'Pending'}</p>
            <p className="text-xs ev-text-muted">Notebook 12 output</p>
          </div>

          <div className="ev-card ev-card-hover p-5 space-y-2.5">
            <div className="flex items-center justify-between text-xs ev-text-muted">
              <span className="inline-flex items-center gap-1.5"><BookmarkCheck className="w-3.5 h-3.5 ev-profit" /> Dupes After Restart</span>
              <DataOriginLabel origin={st ? 'Calculated' : 'Pending'} />
            </div>
            <p className={`text-2xl font-semibold font-mono tabular-nums ${st ? (st.duplicateCountAfterRestart === 0 ? 'ev-profit' : 'ev-loss') : 'ev-text-primary'}`}>
              {st ? st.duplicateCountAfterRestart : 'Pending'}
            </p>
            <p className="text-xs ev-text-muted">Idempotency check</p>
          </div>

          <div className="ev-card ev-card-hover p-5 space-y-2.5">
            <div className="flex items-center justify-between text-xs ev-text-muted">
              <span className="inline-flex items-center gap-1.5"><Database className="w-3.5 h-3.5 ev-amber" /> Checkpoint Tag</span>
              <DataOriginLabel origin={st ? 'Calculated' : 'Pending'} />
            </div>
            <p className="text-2xl font-semibold font-mono ev-text-primary">{st ? st.checkpointTag : 'v1 / v2'}</p>
            <p className="text-xs ev-text-muted">Live 5 fresh folder</p>
          </div>
        </section>
      </Reveal>

      <Reveal>
        <section className="ev-card overflow-hidden">
          <div className="px-6 py-4 border-b ev-border">
            <h2 className="text-base font-semibold ev-text-primary">Streaming Pipeline Steps (Steps 5.1–5.5 &amp; Live Challenge 5)</h2>
          </div>
          <div className="ev-divide-y text-sm">
            {[
              { step: '5.1', title: 'Chronological CSV Batch Producer', file: 'scripts/streaming_producer.py', desc: 'Sorts cleaned records by date, splits into ≥ 20 CSV files, and copies them sequentially into HDFS via hdfs dfs -put.' },
              { step: '5.2', title: 'Explicit StructType Schema Stream', file: 'scripts/streaming_processor.py', desc: 'Defines explicit types (never schema inference on streams), prints arriving micro-batches to console.' },
              { step: '5.3', title: 'Event-Time Windows & Watermark', file: 'scripts/streaming_processor.py', desc: 'Sets spark.sql.session.timeZone = UTC and compares update vs append output modes.' },
              { step: '5.4', title: 'Parquet Sink & Checkpoint Recovery', file: 'notebooks/12_Streaming.ipynb', desc: 'Stops and restarts the query to prove checkpointing prevents duplicate rows in output Parquet.' },
              { step: '5.5', title: 'Static Lookup Join & Live ML Scoring', file: 'scripts/streaming_processor.py', desc: 'Joins arriving batches with Station_Information and applies the saved LinearRegression PipelineModel.' },
              { step: 'Live 5', title: 'Window / Grouping Change with Fresh Checkpoint', file: '--checkpoint-tag v2', desc: 'Restarts stream with modified window duration using a brand-new checkpoint folder.' },
            ].map((item) => (
              <div key={item.step} className="px-6 py-4 flex flex-col md:flex-row md:items-baseline justify-between gap-2 ev-row-hover transition-colors">
                <div className="space-y-0.5 max-w-2xl">
                  <p className="font-medium ev-text-primary">
                    <span className="font-mono text-xs ev-accent-blue mr-2">Step {item.step}</span>
                    {item.title}
                  </p>
                  <p className="text-xs ev-text-secondary">{item.desc}</p>
                </div>
                <span className="font-mono text-xs ev-text-muted whitespace-nowrap shrink-0">{item.file}</span>
              </div>
            ))}
          </div>
        </section>
      </Reveal>

      <Reveal>
        <section className="ev-card p-6 space-y-3">
          <h2 className="text-base font-semibold ev-text-primary">How to Run Locally (Two WSL Terminals)</h2>
          <div className="ev-code-block p-4 overflow-x-auto font-mono text-xs leading-relaxed">
            <pre>{`# Terminal 1 — Start consumer
source ~/bda/bin/activate
python3 EV_Charging_Big_Data_Project/scripts/streaming_processor.py --mode append --checkpoint-tag v1

# Terminal 2 — Push CSV batches into HDFS
source ~/bda/bin/activate
python3 EV_Charging_Big_Data_Project/scripts/streaming_producer.py

# Live Challenge 5 (modified window + fresh checkpoint)
python3 EV_Charging_Big_Data_Project/scripts/streaming_processor.py --mode append --checkpoint-tag v2`}</pre>
          </div>
        </section>
      </Reveal>
    </div>
  );
}
