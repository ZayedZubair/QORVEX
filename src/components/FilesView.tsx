import { useState } from 'react';
import { Check, Copy, Download, FileCode2, FileText } from 'lucide-react';
import { PLANNED_TREE, STAGE1_FILES, StageFile } from '../data/stage1Files';
import { ToastKind, SectionHeader } from './PagePrimitives';
import { Reveal } from './Reveal';

export function downloadTextFile(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

interface FilesViewProps {
  onNotify?: (kind: ToastKind, message: string) => void;
}

export function FilesView({ onNotify }: FilesViewProps) {
  const [selected, setSelected] = useState<StageFile>(STAGE1_FILES[0]);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(selected.content);
      setCopied(true);
      onNotify?.('success', `Copied ${selected.name} to clipboard.`);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
      onNotify?.('error', 'Clipboard access was blocked by the browser.');
    }
  };

  return (
    <div className="space-y-8">
      <SectionHeader
        kicker="Repository Artifacts"
        title="Project Files (Stages 1–8)"
        description="Complete codebase, all 12 notebooks, streaming & ML pipelines, Gradio apps, Power BI/YouTube assets, final report & viva kit under EV_Charging_Big_Data_Project/."
      />

      {/* File Selector + Preview */}
      <Reveal>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-4 ev-card overflow-hidden">
            <div className="px-4 py-3 border-b ev-border ev-table-head">
              <h3 className="text-[11px] uppercase tracking-wider font-semibold ev-text-muted">
                Available Previews ({STAGE1_FILES.length})
              </h3>
            </div>
            <div className="ev-divide-y">
              {STAGE1_FILES.map((file) => {
                const active = selected.path === file.path;
                return (
                  <button
                    key={file.path}
                    type="button"
                    onClick={() => {
                      setSelected(file);
                      setCopied(false);
                    }}
                    className={`w-full px-4 py-3 text-left flex items-start gap-2.5 transition-colors cursor-pointer ${
                      active
                        ? 'ev-panel border-l-2 border-l-[#2563EB] rounded-none'
                        : 'ev-row-hover border-l-2 border-l-transparent'
                    }`}
                  >
                    {file.category === 'Code' ? (
                      <FileCode2 className={`w-4 h-4 shrink-0 mt-0.5 ${active ? 'ev-accent-blue' : 'ev-accent-teal'}`} />
                    ) : (
                      <FileText className="w-4 h-4 ev-text-muted shrink-0 mt-0.5" />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className={`text-xs font-mono truncate ${active ? 'font-semibold ev-accent-blue' : 'font-medium ev-text-primary'}`}>
                        {file.name}
                      </p>
                      <p className="text-[11px] ev-text-muted mt-0.5">
                        {file.category} · {file.sizeLabel}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-8 ev-card overflow-hidden">
            <div className="px-5 py-3.5 border-b ev-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-mono font-semibold ev-text-primary truncate">{selected.path}</p>
                <p className="text-xs ev-text-muted mt-0.5">{selected.description}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="ev-btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs whitespace-nowrap cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5 ev-profit" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    downloadTextFile(selected.name, selected.content);
                    onNotify?.('success', `Downloaded ${selected.name}.`);
                  }}
                  className="ev-btn-primary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs whitespace-nowrap cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download
                </button>
              </div>
            </div>
            <div className="bg-[#0B1220] text-slate-100 p-5 overflow-x-auto max-h-[460px] overflow-y-auto">
              <pre className="text-xs font-mono leading-relaxed whitespace-pre">{selected.content}</pre>
            </div>
          </div>
        </div>
      </Reveal>

      {/* Full Folder Structure Roadmap */}
      <Reveal>
        <section className="ev-card overflow-hidden">
          <div className="px-6 py-4 border-b ev-border">
            <h3 className="text-base font-semibold ev-text-primary">Required Project Directory Map</h3>
            <p className="text-xs ev-text-muted mt-0.5">
              Exact folder hierarchy from Part 8 of your specification — all directories already scaffolded
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="ev-table-head text-[11px] uppercase tracking-wider font-medium">
                <tr>
                  <th className="py-3 px-6">Path</th>
                  <th className="py-3 px-4 whitespace-nowrap">Stage Status</th>
                  <th className="py-3 px-6">Purpose</th>
                </tr>
              </thead>
              <tbody className="ev-divide-y">
                {PLANNED_TREE.map((row) => (
                  <tr key={row.path} className="ev-row-hover transition-colors">
                    <td className="py-3 px-6 font-mono ev-text-primary whitespace-nowrap">{row.path}</td>
                    <td className="py-3 px-4 whitespace-nowrap font-medium">
                      <span className={row.status === 'created' ? 'ev-profit' : 'ev-text-muted'}>
                        {row.status === 'created' ? 'Created' : 'Planned'}
                      </span>
                    </td>
                    <td className="py-3 px-6 ev-text-secondary">{row.note}</td>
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
