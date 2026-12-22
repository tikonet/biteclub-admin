import { useState } from 'react';
import { CheckCircle2, Flag, Trash2 } from 'lucide-react';
import type { AdminMessage, AdminPost, PostStatus } from '../shared/types';

interface ModerationViewProps {
  posts: AdminPost[];
  messages: AdminMessage[];
  onUpdatePost: (id: string, status: PostStatus) => Promise<void>;
  onUpdateMessage: (id: string, status: 'visible' | 'removed') => Promise<void>;
}

export function ModerationView({
  posts,
  messages,
  onUpdatePost,
  onUpdateMessage,
}: ModerationViewProps) {
  const [tab, setTab] = useState<'photo' | 'reel' | 'messages'>('photo');

  const filteredPosts = posts.filter((p) => p.media_type === tab);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold">Content Moderation</h1>
          <p className="text-sm text-[#78716C]">Review photo posts, sizzle reels, and group chat messages.</p>
        </div>
        <div className="flex gap-1.5 rounded-full border border-[#1C1917]/10 bg-white p-1">
          {([
            ['photo', 'Photo Posts'],
            ['reel', 'Reels'],
            ['messages', 'Chat Messages'],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`rounded-full px-4 py-1.5 text-xs font-bold ${
                tab === key ? 'bg-[#1C1917] text-white' : 'text-[#57534E]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'messages' ? (
        <div className="space-y-3">
          {messages.map((m) => (
            <div
              key={m.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#1C1917]/10 bg-white p-4 shadow-xs"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-bold">{m.author_name || m.author_id}</span>
                  <span className="rounded-full bg-[#F6F5F2] px-2 py-0.5 font-semibold text-[#57534E]">
                    #{m.room_name || m.room_id}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 font-bold uppercase ${
                      m.status === 'visible' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
                    }`}
                  >
                    {m.status}
                  </span>
                </div>
                <p className="text-sm text-[#292524]">{m.body}</p>
              </div>
              <div className="flex gap-2">
                {m.status === 'visible' ? (
                  <button
                    onClick={() => onUpdateMessage(m.id, 'removed')}
                    className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                ) : (
                  <button
                    onClick={() => onUpdateMessage(m.id, 'visible')}
                    className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Restore
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredPosts.map((p) => (
            <div key={p.id} className="overflow-hidden rounded-2xl border border-[#1C1917]/10 bg-white shadow-xs">
              <div className="relative aspect-[16/10] bg-stone-100">
                <img src={p.media_url} alt={p.caption} className="h-full w-full object-cover" />
                <span
                  className={`absolute top-2.5 right-2.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                    p.status === 'published'
                      ? 'bg-emerald-600 text-white'
                      : p.status === 'flagged'
                        ? 'bg-amber-500 text-white'
                        : 'bg-red-600 text-white'
                  }`}
                >
                  {p.status}
                </span>
              </div>
              <div className="space-y-3 p-4">
                <div>
                  <p className="text-xs font-bold text-[#D9480F]">{p.vendor_name || p.author_name || 'Member'}</p>
                  <p className="mt-1 line-clamp-2 text-sm text-[#292524]">{p.caption}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {p.status !== 'published' && (
                    <button
                      onClick={() => onUpdatePost(p.id, 'published')}
                      className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Publish
                    </button>
                  )}
                  {p.status !== 'flagged' && (
                    <button
                      onClick={() => onUpdatePost(p.id, 'flagged')}
                      className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1.5 text-xs font-bold text-amber-800"
                    >
                      <Flag className="h-3.5 w-3.5" />
                      Flag
                    </button>
                  )}
                  {p.status !== 'removed' && (
                    <button
                      onClick={() => onUpdatePost(p.id, 'removed')}
                      className="inline-flex items-center gap-1 rounded-full bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remove
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
