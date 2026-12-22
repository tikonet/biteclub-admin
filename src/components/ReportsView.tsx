import { Check, X } from 'lucide-react';
import type { AdminReport, ReportStatus } from '../shared/types';

interface ReportsViewProps {
  reports: AdminReport[];
  onResolve: (id: string, status: ReportStatus) => Promise<void>;
}

export function ReportsView({ reports, onResolve }: ReportsViewProps) {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-extrabold">Reports Queue</h1>
        <p className="text-sm text-[#78716C]">Triage member reports across posts, comments, chat &amp; vendors.</p>
      </div>

      <div className="space-y-3">
        {reports.map((r) => (
          <div
            key={r.id}
            className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#1C1917]/10 bg-white p-5 shadow-xs"
          >
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded-full bg-[#1C1917] px-2.5 py-0.5 font-bold text-white uppercase">
                  {r.target_type}
                </span>
                <code className="rounded bg-[#F6F5F2] px-2 py-0.5 text-[11px]">{r.target_id}</code>
                <span
                  className={`rounded-full px-2.5 py-0.5 font-bold uppercase ${
                    r.status === 'open'
                      ? 'bg-amber-100 text-amber-800'
                      : r.status === 'resolved'
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-stone-100 text-stone-600'
                  }`}
                >
                  {r.status}
                </span>
              </div>
              <p className="text-sm font-medium text-[#1C1917]">{r.reason}</p>
              <p className="text-xs text-[#78716C]">Reported by {r.reporter_name || r.reporter_id}</p>
            </div>
            {r.status === 'open' && (
              <div className="flex gap-2">
                <button
                  onClick={() => onResolve(r.id, 'resolved')}
                  className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                >
                  <Check className="h-3.5 w-3.5" />
                  Resolve
                </button>
                <button
                  onClick={() => onResolve(r.id, 'dismissed')}
                  className="inline-flex items-center gap-1 rounded-full border border-[#1C1917]/15 bg-white px-3.5 py-1.5 text-xs font-bold text-[#57534E]"
                >
                  <X className="h-3.5 w-3.5" />
                  Dismiss
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
