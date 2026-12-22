import type { AdminUser, UserRole } from '../shared/types';

interface MembersViewProps {
  users: AdminUser[];
  onChangeRole: (id: string, role: UserRole) => Promise<void>;
}

export function MembersView({ users, onChangeRole }: MembersViewProps) {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-extrabold">Members &amp; Roles</h1>
        <p className="text-sm text-[#78716C]">Manage community member, vendor, and admin roles in D1 (pair with Auth0 Roles).</p>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[#1C1917]/10 bg-white shadow-xs">
        <table className="w-full min-w-[600px] text-left text-sm">
          <thead className="border-b border-[#1C1917]/10 bg-[#FAF9F6] text-xs font-bold text-[#78716C] uppercase">
            <tr>
              <th className="px-5 py-3">Member</th>
              <th className="px-5 py-3">Email</th>
              <th className="px-5 py-3">Location</th>
              <th className="px-5 py-3 text-right">Role</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1C1917]/10">
            {users.map((u) => (
              <tr key={u.id}>
                <td className="px-5 py-3.5 font-bold">{u.display_name}</td>
                <td className="px-5 py-3.5 text-xs text-[#57534E]">{u.email}</td>
                <td className="px-5 py-3.5 text-xs text-[#78716C]">{u.location || '—'}</td>
                <td className="px-5 py-3.5 text-right">
                  <select
                    value={u.role}
                    onChange={(e) => onChangeRole(u.id, e.target.value as UserRole)}
                    className="rounded-full border border-[#1C1917]/15 bg-[#FAF9F6] px-3 py-1 text-xs font-bold capitalize outline-none"
                  >
                    <option value="member">member</option>
                    <option value="vendor">vendor</option>
                    <option value="admin">admin</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
