import { AlertTriangle, MessageCircle, Play, Store, Users } from 'lucide-react';
import type { AdminPost, AdminReport, AdminVendor, OverviewStats } from '../shared/types';

interface OverviewViewProps {
  stats: OverviewStats;
  vendors: AdminVendor[];
  posts: AdminPost[];
  reports: AdminReport[];
  onNavigate: (tab: 'vendors' | 'moderation' | 'reports') => void;
}

export function OverviewView({
  stats,
  vendors,
  posts,
  reports,
  onNavigate,
}: OverviewViewProps) {
  const kpis = [
    { label: 'Members', value: stats.members, icon: Users, tone: 'bg-blue-50 text-blue-700' },
    { label: 'Approved Vendors', value: stats.approvedVendors, icon: Store, tone: 'bg-emerald-50 text-emerald-700' },
    { label: 'Pending Approvals', value: stats.pendingVendors, icon: Store, tone: 'bg-amber-50 text-amber-700' },
    { label: 'Published Reels & Photos', value: stats.publishedPosts, icon: Play, tone: 'bg-orange-50 text-[#D9480F]' },
    { label: 'Chat Messages', value: stats.chatMessages, icon: MessageCircle, tone: 'bg-teal-50 text-teal-700' },
    { label: 'Open Reports', value: stats.openReports, icon: AlertTriangle, tone: 'bg-red-50 text-red-700' },
  ];

  const pendingVendors = vendors.filter((v) => v.status === 'pending').slice(0, 4);
  const flaggedPosts = posts.filter((p) => p.status === 'flagged').slice(0, 4);
  const openReports = reports.filter((r) => r.status === 'open').slice(0, 4);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold">Community Overview</h1>
        <p className="text-sm text-[#78716C]">Live snapshot of BiteClub vendors, reels, photos, chat &amp; moderation.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="flex items-center justify-between rounded-2xl border border-[#1C1917]/10 bg-white p-5 shadow-xs"
            >
              <div>
                <p className="text-xs font-semibold text-[#78716C] uppercase">{kpi.label}</p>
                <p className="mt-1 font-display text-3xl font-extrabold">{kpi.value}</p>
              </div>
              <div className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl ${kpi.tone}`}>
                <Icon className="h-5 w-5" />
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="rounded-2xl border border-[#1C1917]/10 bg-white p-5 shadow-xs">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-base font-bold">Pending Vendors</h2>
            <button onClick={() => onNavigate('vendors')} className="text-xs font-bold text-[#D9480F] hover:underline">
              Review →
            </button>
          </div>
          {pendingVendors.length === 0 ? (
            <p className="text-xs text-[#78716C]">All vendor applications reviewed.</p>
          ) : (
            <ul className="space-y-2.5">
              {pendingVendors.map((v) => (
                <li key={v.id} className="rounded-xl bg-[#F6F5F2] p-3">
                  <p className="text-sm font-bold">{v.name}</p>
                  <p className="text-xs text-[#78716C]">{v.category} · {v.area}</p>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-2xl border border-[#1C1917]/10 bg-white p-5 shadow-xs">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-base font-bold">Flagged Posts</h2>
            <button onClick={() => onNavigate('moderation')} className="text-xs font-bold text-[#D9480F] hover:underline">
              Moderate →
            </button>
          </div>
          {flaggedPosts.length === 0 ? (
            <p className="text-xs text-[#78716C]">No flagged posts right now.</p>
          ) : (
            <ul className="space-y-2.5">
              {flaggedPosts.map((p) => (
                <li key={p.id} className="rounded-xl bg-red-50/70 p-3">
                  <p className="line-clamp-2 text-xs font-semibold text-[#1C1917]">{p.caption}</p>
                  <p className="mt-1 text-[11px] text-[#78716C]">{p.media_type} by {p.author_name || p.author_id}</p>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-2xl border border-[#1C1917]/10 bg-white p-5 shadow-xs">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-base font-bold">Open Reports</h2>
            <button onClick={() => onNavigate('reports')} className="text-xs font-bold text-[#D9480F] hover:underline">
              Queue →
            </button>
          </div>
          {openReports.length === 0 ? (
            <p className="text-xs text-[#78716C]">Report queue is empty.</p>
          ) : (
            <ul className="space-y-2.5">
              {openReports.map((r) => (
                <li key={r.id} className="rounded-xl bg-amber-50/70 p-3">
                  <p className="text-xs font-bold uppercase text-amber-800">{r.target_type} · {r.target_id}</p>
                  <p className="mt-1 line-clamp-2 text-xs text-[#57534E]">{r.reason}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
