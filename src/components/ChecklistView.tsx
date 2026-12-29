import { useMemo, useState } from 'react';
import { Check, ChevronDown, ChevronRight, Search } from 'lucide-react';
import { CHECKLIST_ITEMS } from '../data/projectData';
import { SectionHeader } from './PagePrimitives';
import { Reveal } from './Reveal';

interface ChecklistViewProps {
  checkedIds: Record<string, boolean>;
  onToggle: (id: string) => void;
  onReset: () => void;
}

const PART_FILTERS = ['All', 'Setup', 'Part 1', 'Part 2', 'Part 3', 'Part 4', 'Part 5', 'Part 6', 'Part 7', 'Part 8'];

export function ChecklistView({ checkedIds, onToggle, onReset }: ChecklistViewProps) {
  const [partFilter, setPartFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>('p1-1');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return CHECKLIST_ITEMS.filter((item) => {
      const matchPart = partFilter === 'All' || item.part === partFilter;
      const matchText =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.step.toLowerCase().includes(q) ||
        item.plannedFile.toLowerCase().includes(q);
      return matchPart && matchText;
    });
  }, [partFilter, search]);

  const completedInView = filtered.filter((i) => checkedIds[i.id]).length;

  return (
    <div className="space-y-6">
      <SectionHeader
        kicker="Assignment Traceability"
        title="Requirements Checklist"
        description="Complete traceability from Setup Parts A–I through Part 8 and all 8 Live Challenges. Local progress saves in your browser."
        action={
          <div className="flex items-center gap-3">
            <span className="text-xs font-mono ev-accent-blue font-semibold tabular-nums">
              {completedInView} / {filtered.length} done
            </span>
            <button
              type="button"
              onClick={onReset}
              className="ev-btn-secondary px-3.5 py-1.5 text-xs whitespace-nowrap shrink-0 cursor-pointer"
            >
              Reset ticks
            </button>
          </div>
        }
      />

      {/* Filter Toolbar */}
      <Reveal>
        <div className="ev-card p-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1">
              {PART_FILTERS.map((part) => (
                <button
                  key={part}
                  type="button"
                  onClick={() => setPartFilter(part)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    partFilter === part
                      ? 'ev-btn-primary border-transparent'
                      : 'border-transparent ev-text-secondary hover:ev-text-primary'
                  }`}
                >
                  {part}
                </button>
              ))}
            </div>
            <div className="relative w-full lg:w-64 shrink-0">
              <Search className="w-4 h-4 ev-text-muted absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search steps or files..."
                className="ev-input w-full pl-9 pr-3 py-1.5 text-sm"
              />
            </div>
          </div>
        </div>
      </Reveal>

      {/* Checklist Rows */}
      <Reveal>
        <div className="ev-card overflow-hidden">
          {filtered.length === 0 ? (
            <div className="py-12 text-center text-sm ev-text-muted">
              No requirements match your current filter.
            </div>
          ) : (
            <div className="ev-divide-y">
              {filtered.map((item) => {
                const isChecked = !!checkedIds[item.id];
                const isExpanded = expandedId === item.id;
                return (
                  <div key={item.id} className={isChecked ? 'opacity-80' : ''}>
                    <div className="px-4 sm:px-6 py-3.5 flex items-center gap-3 ev-row-hover transition-colors">
                      <button
                        type="button"
                        onClick={() => onToggle(item.id)}
                        aria-label={`Mark ${item.step} complete`}
                        className={`w-5 h-5 rounded border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                          isChecked
                            ? 'bg-[#2563EB] border-[#2563EB] text-white'
                            : 'ev-border ev-input'
                        }`}
                      >
                        {isChecked && <Check className="w-3.5 h-3.5" />}
                      </button>

                      <button
                        type="button"
                        onClick={() => setExpandedId(isExpanded ? null : item.id)}
                        className="flex-1 min-w-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-left cursor-pointer"
                      >
                        <div className="flex items-baseline gap-2.5 min-w-0">
                          <span className="text-xs font-mono font-medium ev-accent-blue whitespace-nowrap shrink-0">
                            {item.part} · {item.step}
                          </span>
                          <span
                            className={`text-sm font-medium truncate ${
                              isChecked ? 'line-through ev-text-muted' : 'ev-text-primary'
                            }`}
                          >
                            {item.title}
                          </span>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                          <span className="text-xs ev-text-muted whitespace-nowrap">
                            {item.stageStatus}
                          </span>
                          {isExpanded ? (
                            <ChevronDown className="w-4 h-4 ev-text-muted" />
                          ) : (
                            <ChevronRight className="w-4 h-4 ev-text-muted" />
                          )}
                        </div>
                      </button>
                    </div>

                    {isExpanded && (
                      <div className="px-4 sm:px-14 pb-4 pt-3 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs border-t ev-border ev-panel rounded-none">
                        <div>
                          <p className="font-medium uppercase tracking-wider text-[10px] ev-text-muted">Planned file / folder</p>
                          <p className="mt-1 font-mono ev-text-primary break-all">{item.plannedFile}</p>
                        </div>
                        <div>
                          <p className="font-medium uppercase tracking-wider text-[10px] ev-text-muted">Proof to complete step</p>
                          <p className="mt-1 ev-text-secondary leading-relaxed">{item.proof}</p>
                        </div>
                        <div>
                          <p className="font-medium uppercase tracking-wider text-[10px] ev-text-muted">Screenshot must show</p>
                          <p className="mt-1 ev-text-secondary leading-relaxed">{item.screenshot}</p>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </Reveal>
    </div>
  );
}
