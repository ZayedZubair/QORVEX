import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import {
  ALL_STATIONS,
  DATASET_REQUIREMENTS,
  REAL_SAMPLE_ROWS,
  SCHEMA_FIELDS,
  YEAR_DISTRIBUTION,
} from '../data/projectData';

const STATUS_STYLE: Record<string, string> = {
  Pass: 'text-emerald-700',
  'Partial Gap': 'text-amber-700',
  'Simulation Needed': 'text-rose-700',
  Derived: 'text-[#0F4C5C]',
};

const OPERATORS = ['All', 'BOULDER', 'COMM VITALITY', 'MUNICIPAL SC', 'BOULDERJUNCTION'];

export function DatasetView() {
  const [operatorFilter, setOperatorFilter] = useState('All');
  const [stationSearch, setStationSearch] = useState('');

  const maxCount = Math.max(...YEAR_DISTRIBUTION.map((d) => d.count));

  const filteredStations = useMemo(() => {
    const q = stationSearch.trim().toLowerCase();
    return ALL_STATIONS.filter((name) => {
      const prefix = name.split('/')[0].trim();
      const matchesOp = operatorFilter === 'All' || prefix === operatorFilter;
      const matchesText = !q || name.toLowerCase().includes(q);
      return matchesOp && matchesText;
    });
  }, [operatorFilter, stationSearch]);

  const operatorCounts = useMemo(() => {
    const counts: Record<string, number> = { All: ALL_STATIONS.length };
    ALL_STATIONS.forEach((s) => {
      const p = s.split('/')[0].trim();
      counts[p] = (counts[p] || 0) + 1;
    });
    return counts;
  }, []);

  return (
    <div className="space-y-8">
      {/* Top summary */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Live Dataset Audit</h1>
          <p className="text-sm text-slate-600 mt-1">
            Official City of Boulder ArcGIS FeatureServer inspection — 148,136 rows, 17 fields, CC0 Public Domain license.
          </p>
        </div>
        <div className="text-xs text-slate-500 font-mono tabular-nums">
          140,320 US-format + 7,816 ISO-format = 148,136 total rows
        </div>
      </div>

      {/* Year-by-Year Distribution */}
      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Record Distribution by Year &amp; Date Format</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Exact counts retrieved via SQL LIKE queries on Start_Date___Time (live FeatureServer/0)
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#0F4C5C] inline-block" />
              US format (M/D/YYYY)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-amber-600 inline-block" />
              ISO format (YYYY-MM-DD)
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-4 items-end pt-2">
          {YEAR_DISTRIBUTION.map((item) => {
            const pct = Math.max(8, Math.round((item.count / maxCount) * 100));
            return (
              <div key={item.label} className="flex flex-col items-center gap-2">
                <span className="text-xs font-mono font-medium text-slate-900 tabular-nums">
                  {item.count.toLocaleString()}
                </span>
                <div className="w-full h-36 bg-slate-100 rounded-lg flex items-end p-1">
                  <div
                    className={`w-full rounded-md transition-all duration-300 ${
                      item.isIso ? 'bg-amber-600' : 'bg-[#0F4C5C]'
                    }`}
                    style={{ height: `${pct}%` }}
                  />
                </div>
                <div className="text-center">
                  <p className="text-xs font-semibold text-slate-800 whitespace-nowrap">{item.label}</p>
                  <p className="text-[11px] text-slate-500 whitespace-nowrap">{item.sub}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Teacher Requirements Check */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="text-base font-semibold text-slate-900">Check Against Instructor Dataset Requirements</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Transparent audit identifying which fields exist natively versus which require instructor-approved simulation
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-xs font-medium text-slate-500 border-b border-slate-200">
              <tr>
                <th className="py-3 px-6">Requirement</th>
                <th className="py-3 px-4 whitespace-nowrap">Audit Status</th>
                <th className="py-3 px-6">Verified Evidence / Gap</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {DATASET_REQUIREMENTS.map((row) => (
                <tr key={row.requirement} className="hover:bg-slate-50/70">
                  <td className="py-3 px-6 font-medium text-slate-900 whitespace-nowrap">{row.requirement}</td>
                  <td className={`py-3 px-4 text-xs font-semibold whitespace-nowrap ${STATUS_STYLE[row.status]}`}>
                    {row.status}
                  </td>
                  <td className="py-3 px-6 text-slate-600 leading-relaxed">{row.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 17-Column Schema Table */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Verified 17-Column Raw Schema</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Notice that all 16 attribute fields are returned as strings — numeric and timestamp casting is mandatory
            </p>
          </div>
          <span className="text-xs font-mono text-slate-500 tabular-nums">17 fields</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-xs font-medium text-slate-500 border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-6">Field Name</th>
                <th className="py-2.5 px-4">ArcGIS Type</th>
                <th className="py-2.5 px-4 text-right">Unique</th>
                <th className="py-2.5 px-4 text-right">Null/Empty</th>
                <th className="py-2.5 px-4">Role</th>
                <th className="py-2.5 px-6">Audit Note</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {SCHEMA_FIELDS.map((field) => (
                <tr key={field.name} className="hover:bg-slate-50/70">
                  <td className="py-2.5 px-6 font-mono text-xs font-medium text-slate-900 whitespace-nowrap">
                    {field.name}
                  </td>
                  <td className="py-2.5 px-4 font-mono text-xs text-slate-600 whitespace-nowrap">
                    {field.arcgisType}
                  </td>
                  <td className="py-2.5 px-4 font-mono text-xs text-slate-700 text-right tabular-nums whitespace-nowrap">
                    {field.uniqueCount}
                  </td>
                  <td className="py-2.5 px-4 font-mono text-xs text-slate-700 text-right tabular-nums whitespace-nowrap">
                    {field.nullCount}
                  </td>
                  <td className="py-2.5 px-4 text-xs text-slate-700 whitespace-nowrap">{field.role}</td>
                  <td className="py-2.5 px-6 text-xs text-slate-600">{field.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Real Sample Preview */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="text-base font-semibold text-slate-900">Real Sample Records (First Two &amp; Final Record)</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Direct attributes from FeatureServer/0 showing ObjectID resetting (148,136 → 77941)
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left font-mono">
            <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-4 text-right">ObjectId2</th>
                <th className="py-2.5 px-4 text-right">ObjectID</th>
                <th className="py-2.5 px-4">Station_Name</th>
                <th className="py-2.5 px-4">Start_Date___Time</th>
                <th className="py-2.5 px-4">End_Date___Time</th>
                <th className="py-2.5 px-4 text-right">Energy__kWh_</th>
                <th className="py-2.5 px-4">Port_Type</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 tabular-nums">
              {REAL_SAMPLE_ROWS.map((row) => (
                <tr key={row.ObjectId2} className="hover:bg-slate-50/70">
                  <td className="py-2.5 px-4 text-right text-slate-900">{row.ObjectId2}</td>
                  <td className="py-2.5 px-4 text-right text-amber-700">{row.ObjectID}</td>
                  <td className="py-2.5 px-4 text-slate-900 whitespace-nowrap">{row.Station_Name}</td>
                  <td className="py-2.5 px-4 text-slate-600 whitespace-nowrap">{row.Start_Date___Time}</td>
                  <td className="py-2.5 px-4 text-slate-600 whitespace-nowrap">{row.End_Date___Time}</td>
                  <td className="py-2.5 px-4 text-right text-slate-900">{row.Energy__kWh_}</td>
                  <td className="py-2.5 px-4 text-slate-600 whitespace-nowrap">{row.Port_Type}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Searchable 50-Station Directory */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">All 50 Verified Stations by Operator Prefix</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Note overlapping site names across operator prefixes (e.g., COMM VITALITY vs MUNICIPAL SC at 1000WALNUT1)
            </p>
          </div>
          <div className="relative w-full lg:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={stationSearch}
              onChange={(e) => setStationSearch(e.target.value)}
              placeholder="Filter stations..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#0F4C5C]/25 focus:border-[#0F4C5C]"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {OPERATORS.map((op) => {
            const active = operatorFilter === op;
            return (
              <button
                key={op}
                type="button"
                onClick={() => setOperatorFilter(op)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#0F4C5C] text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200/70'
                }`}
              >
                {op} ({operatorCounts[op] ?? 0})
              </button>
            );
          })}
        </div>

        {filteredStations.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">No stations match your search filter.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-1.5 pt-2 border-t border-slate-100">
            {filteredStations.map((station) => (
              <div
                key={station}
                className="py-1.5 text-xs font-mono text-slate-800 border-b border-slate-50 truncate"
                title={station}
              >
                {station}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
