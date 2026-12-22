import { useState } from 'react';
import { Check, Star, XCircle } from 'lucide-react';
import type { AdminVendor, VendorStatus } from '../shared/types';

interface VendorsViewProps {
  vendors: AdminVendor[];
  onUpdateVendor: (id: string, patch: { status?: VendorStatus; featured?: boolean }) => Promise<void>;
}

const STATUS_BADGE: Record<VendorStatus, string> = {
  approved: 'bg-emerald-50 text-emerald-700',
  pending: 'bg-amber-50 text-amber-700',
  rejected: 'bg-stone-100 text-stone-600',
  suspended: 'bg-red-50 text-red-700',
};

export function VendorsView({ vendors, onUpdateVendor }: VendorsViewProps) {
  const [filter, setFilter] = useState<'all' | VendorStatus>('all');
  const visible = vendors.filter((v) => filter === 'all' || v.status === filter);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold">Vendor Approvals</h1>
          <p className="text-sm text-[#78716C]">Approve caterers, bakers, butchers &amp; takeaways before they go live.</p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(['all', 'pending', 'approved', 'rejected', 'suspended'] as const).map((st) => (
            <button
              key={st}
              onClick={() => setFilter(st)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold capitalize transition ${
                filter === st ? 'bg-[#1C1917] text-white' : 'border border-[#1C1917]/15 bg-white text-[#57534E]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[#1C1917]/10 bg-white shadow-xs">
        <table className="w-full min-w-[700px] text-left text-sm">
          <thead className="border-b border-[#1C1917]/10 bg-[#FAF9F6] text-xs font-bold text-[#78716C] uppercase">
            <tr>
              <th className="px-5 py-3">Vendor</th>
              <th className="px-5 py-3">Category</th>
              <th className="px-5 py-3">Area</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3">Featured</th>
              <th className="px-5 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1C1917]/10">
            {visible.map((v) => (
              <tr key={v.id} className="hover:bg-[#FAF9F6]/60">
                <td className="px-5 py-4">
                  <p className="font-bold">{v.name}</p>
                  <p className="line-clamp-1 max-w-xs text-xs text-[#78716C]">{v.bio}</p>
                </td>
                <td className="px-5 py-4 text-xs font-semibold capitalize">{v.category.replace('_', ' ')}</td>
                <td className="px-5 py-4 text-xs text-[#57534E]">{v.area}</td>
                <td className="px-5 py-4">
                  <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold capitalize ${STATUS_BADGE[v.status]}`}>
                    {v.status}
                  </span>
                </td>
                <td className="px-5 py-4">
                  <button
                    onClick={() => onUpdateVendor(v.id, { featured: v.featured !== 1 })}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold transition ${
                      v.featured === 1
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-stone-100 text-stone-500 hover:bg-stone-200'
                    }`}
                  >
                    <Star className={`h-3.5 w-3.5 ${v.featured === 1 ? 'fill-amber-600' : ''}`} />
                    {v.featured === 1 ? 'Featured' : 'Feature'}
                  </button>
                </td>
                <td className="px-5 py-4">
                  <div className="flex justify-end gap-2">
                    {v.status !== 'approved' && (
                      <button
                        onClick={() => onUpdateVendor(v.id, { status: 'approved' })}
                        className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                      >
                        <Check className="h-3.5 w-3.5" />
                        Approve
                      </button>
                    )}
                    {v.status !== 'suspended' && (
                      <button
                        onClick={() => onUpdateVendor(v.id, { status: 'suspended' })}
                        className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700 hover:bg-red-100"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Suspend
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
