import { useState } from 'react';
import { Hash, Megaphone, Pin, Plus, Trash2 } from 'lucide-react';
import type { AdminAnnouncement, AdminRoom } from '../shared/types';

interface RoomsAnnouncementsViewProps {
  rooms: AdminRoom[];
  announcements: AdminAnnouncement[];
  onCreateRoom: (payload: { name: string; description: string; category: string }) => Promise<void>;
  onToggleRoom: (id: string, isActive: boolean) => Promise<void>;
  onCreateAnnouncement: (payload: { title: string; body: string; pinned: boolean }) => Promise<void>;
  onDeleteAnnouncement: (id: string) => Promise<void>;
}

export function RoomsAnnouncementsView({
  rooms,
  announcements,
  onCreateRoom,
  onToggleRoom,
  onCreateAnnouncement,
  onDeleteAnnouncement,
}: RoomsAnnouncementsViewProps) {
  const [roomName, setRoomName] = useState('');
  const [roomDesc, setRoomDesc] = useState('');
  const [roomCat, setRoomCat] = useState('general');

  const [annTitle, setAnnTitle] = useState('');
  const [annBody, setAnnBody] = useState('');
  const [annPinned, setAnnPinned] = useState(true);

  async function submitRoom(e: React.FormEvent) {
    e.preventDefault();
    if (!roomName.trim() || !roomDesc.trim()) return;
    await onCreateRoom({ name: roomName.trim(), description: roomDesc.trim(), category: roomCat });
    setRoomName('');
    setRoomDesc('');
  }

  async function submitAnnouncement(e: React.FormEvent) {
    e.preventDefault();
    if (!annTitle.trim() || !annBody.trim()) return;
    await onCreateAnnouncement({ title: annTitle.trim(), body: annBody.trim(), pinned: annPinned });
    setAnnTitle('');
    setAnnBody('');
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Chat rooms */}
      <div className="space-y-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold">Chat Rooms</h1>
          <p className="text-sm text-[#78716C]">Manage the community&apos;s WhatsApp-style topic channels.</p>
        </div>

        <form onSubmit={submitRoom} className="space-y-2.5 rounded-2xl border border-[#1C1917]/10 bg-white p-4 shadow-xs">
          <input
            required
            value={roomName}
            onChange={(e) => setRoomName(e.target.value)}
            placeholder="Room name (e.g. Durban Curry Watch)"
            className="w-full rounded-xl border border-[#1C1917]/15 px-3 py-2 text-sm outline-none focus:border-[#D9480F]"
          />
          <input
            required
            value={roomDesc}
            onChange={(e) => setRoomDesc(e.target.value)}
            placeholder="Short description..."
            className="w-full rounded-xl border border-[#1C1917]/15 px-3 py-2 text-sm outline-none focus:border-[#D9480F]"
          />
          <div className="flex gap-2">
            <select
              value={roomCat}
              onChange={(e) => setRoomCat(e.target.value)}
              className="rounded-xl border border-[#1C1917]/15 px-3 py-2 text-xs font-semibold outline-none"
            >
              <option value="drops">Drops</option>
              <option value="butcher">Butcher</option>
              <option value="baker">Baker</option>
              <option value="takeaway">Takeaway</option>
              <option value="caterer">Caterer</option>
              <option value="general">General</option>
            </select>
            <button
              type="submit"
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#1C1917] px-4 py-2 text-xs font-bold text-white hover:bg-[#D9480F]"
            >
              <Plus className="h-3.5 w-3.5" />
              Create Room
            </button>
          </div>
        </form>

        <div className="space-y-2.5">
          {rooms.map((rm) => (
            <div key={rm.id} className="flex items-center justify-between gap-3 rounded-2xl border border-[#1C1917]/10 bg-white p-4 shadow-xs">
              <div>
                <p className="flex items-center gap-1.5 text-sm font-bold">
                  <Hash className="h-3.5 w-3.5 text-[#D9480F]" />
                  {rm.name}
                </p>
                <p className="text-xs text-[#78716C]">{rm.description}</p>
              </div>
              <button
                onClick={() => onToggleRoom(rm.id, rm.is_active !== 1)}
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  rm.is_active === 1 ? 'bg-emerald-50 text-emerald-700' : 'bg-stone-100 text-stone-500'
                }`}
              >
                {rm.is_active === 1 ? 'Active' : 'Paused'}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Announcements */}
      <div className="space-y-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold">Announcements</h1>
          <p className="text-sm text-[#78716C]">Pin banners to the top of the community landing page.</p>
        </div>

        <form onSubmit={submitAnnouncement} className="space-y-2.5 rounded-2xl border border-[#1C1917]/10 bg-white p-4 shadow-xs">
          <input
            required
            value={annTitle}
            onChange={(e) => setAnnTitle(e.target.value)}
            placeholder="Announcement headline"
            className="w-full rounded-xl border border-[#1C1917]/15 px-3 py-2 text-sm outline-none focus:border-[#D9480F]"
          />
          <textarea
            required
            rows={2}
            value={annBody}
            onChange={(e) => setAnnBody(e.target.value)}
            placeholder="Details shown to the community..."
            className="w-full rounded-xl border border-[#1C1917]/15 px-3 py-2 text-sm outline-none focus:border-[#D9480F]"
          />
          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 text-xs font-semibold text-[#57534E]">
              <input
                type="checkbox"
                checked={annPinned}
                onChange={(e) => setAnnPinned(e.target.checked)}
                className="rounded"
              />
              Pin to landing page
            </label>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#D9480F] px-4 py-2 text-xs font-bold text-white hover:bg-[#B63B0A]"
            >
              <Megaphone className="h-3.5 w-3.5" />
              Publish
            </button>
          </div>
        </form>

        <div className="space-y-2.5">
          {announcements.map((a) => (
            <div key={a.id} className="rounded-2xl border border-[#1C1917]/10 bg-white p-4 shadow-xs">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="flex items-center gap-1.5 text-sm font-bold">
                    {a.pinned === 1 && <Pin className="h-3.5 w-3.5 text-[#D9480F]" />}
                    {a.title}
                  </p>
                  <p className="mt-1 text-xs text-[#57534E]">{a.body}</p>
                </div>
                <button
                  onClick={() => onDeleteAnnouncement(a.id)}
                  className="rounded-full p-1.5 text-stone-400 hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
