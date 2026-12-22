import { useCallback, useEffect, useState } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import {
  AlertTriangle,
  Flame,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Shield,
  Store,
  Users,
} from 'lucide-react';
import { APP_NAME, AUTH0_CONFIG, IS_AUTH0_CONFIGURED } from './config';
import {
  createAnnouncement,
  createRoom,
  deleteAnnouncement,
  loadAdminSnapshot,
  toggleRoomActive,
  updateMessageStatus,
  updatePostStatus,
  updateReportStatus,
  updateUserRole,
  updateVendor,
} from './lib/api';
import type {
  AdminAnnouncement,
  AdminMessage,
  AdminPost,
  AdminReport,
  AdminRoom,
  AdminUser,
  AdminVendor,
  OverviewStats,
  PostStatus,
  ReportStatus,
  UserRole,
  VendorStatus,
} from './shared/types';
import { MembersView } from './components/MembersView';
import { ModerationView } from './components/ModerationView';
import { OverviewView } from './components/OverviewView';
import { ReportsView } from './components/ReportsView';
import { RoomsAnnouncementsView } from './components/RoomsAnnouncementsView';
import { VendorsView } from './components/VendorsView';

type AdminTab = 'overview' | 'vendors' | 'moderation' | 'reports' | 'rooms' | 'members';

interface AdminAuth {
  isAuthenticated: boolean;
  isAdmin: boolean;
  adminName: string;
  getToken: () => Promise<string | null>;
  signIn: () => void;
  signOut: () => void;
}

function AdminShell({ auth }: { auth: AdminAuth }) {
  const [tab, setTab] = useState<AdminTab>('overview');
  const [stats, setStats] = useState<OverviewStats>({
    members: 0,
    approvedVendors: 0,
    pendingVendors: 0,
    publishedPosts: 0,
    flaggedPosts: 0,
    reelsCount: 0,
    photosCount: 0,
    chatMessages: 0,
    openReports: 0,
    activeRooms: 0,
  });
  const [vendors, setVendors] = useState<AdminVendor[]>([]);
  const [posts, setPosts] = useState<AdminPost[]>([]);
  const [messages, setMessages] = useState<AdminMessage[]>([]);
  const [reports, setReports] = useState<AdminReport[]>([]);
  const [rooms, setRooms] = useState<AdminRoom[]>([]);
  const [announcements, setAnnouncements] = useState<AdminAnnouncement[]>([]);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [usingFallback, setUsingFallback] = useState(false);

  const refresh = useCallback(async () => {
    const token = await auth.getToken();
    const snap = await loadAdminSnapshot(token);
    setStats(snap.stats);
    setVendors(snap.vendors);
    setPosts(snap.posts);
    setMessages(snap.messages);
    setReports(snap.reports);
    setRooms(snap.rooms);
    setAnnouncements(snap.announcements);
    setUsers(snap.users);
    setUsingFallback(snap.usingFallback);
  }, [auth]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const handleUpdateVendor = async (id: string, patch: { status?: VendorStatus; featured?: boolean }) => {
    if (usingFallback) {
      setVendors((prev) =>
        prev.map((v) =>
          v.id === id
            ? {
                ...v,
                status: patch.status ?? v.status,
                featured: patch.featured !== undefined ? (patch.featured ? 1 : 0) : v.featured,
              }
            : v
        )
      );
      return;
    }
    const token = await auth.getToken();
    await updateVendor(id, patch, token);
    await refresh();
  };

  const handleUpdatePost = async (id: string, status: PostStatus) => {
    if (usingFallback) {
      setPosts((prev) => prev.map((p) => (p.id === id ? { ...p, status } : p)));
      return;
    }
    const token = await auth.getToken();
    await updatePostStatus(id, status, token);
    await refresh();
  };

  const handleUpdateMessage = async (id: string, status: 'visible' | 'removed') => {
    if (usingFallback) {
      setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, status } : m)));
      return;
    }
    const token = await auth.getToken();
    await updateMessageStatus(id, status, token);
    await refresh();
  };

  const handleResolveReport = async (id: string, status: ReportStatus) => {
    if (usingFallback) {
      setReports((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
      return;
    }
    const token = await auth.getToken();
    await updateReportStatus(id, status, token);
    await refresh();
  };

  const handleCreateRoom = async (payload: { name: string; description: string; category: string }) => {
    if (usingFallback) {
      setRooms((prev) => [
        ...prev,
        {
          id: `rm_${Date.now()}`,
          slug: payload.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          ...payload,
          is_active: 1,
          created_at: new Date().toISOString(),
        },
      ]);
      return;
    }
    const token = await auth.getToken();
    await createRoom(payload, token);
    await refresh();
  };

  const handleToggleRoom = async (id: string, isActive: boolean) => {
    if (usingFallback) {
      setRooms((prev) => prev.map((r) => (r.id === id ? { ...r, is_active: isActive ? 1 : 0 } : r)));
      return;
    }
    const token = await auth.getToken();
    await toggleRoomActive(id, isActive, token);
    await refresh();
  };

  const handleCreateAnnouncement = async (payload: { title: string; body: string; pinned: boolean }) => {
    if (usingFallback) {
      setAnnouncements((prev) => [
        {
          id: `ann_${Date.now()}`,
          title: payload.title,
          body: payload.body,
          pinned: payload.pinned ? 1 : 0,
          author_id: 'usr_demo_admin',
          created_at: new Date().toISOString(),
        },
        ...prev,
      ]);
      return;
    }
    const token = await auth.getToken();
    await createAnnouncement(payload, token);
    await refresh();
  };

  const handleDeleteAnnouncement = async (id: string) => {
    if (usingFallback) {
      setAnnouncements((prev) => prev.filter((a) => a.id !== id));
      return;
    }
    const token = await auth.getToken();
    await deleteAnnouncement(id, token);
    await refresh();
  };

  const handleChangeRole = async (id: string, role: UserRole) => {
    if (usingFallback) {
      setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, role } : u)));
      return;
    }
    const token = await auth.getToken();
    await updateUserRole(id, role, token);
    await refresh();
  };

  const nav: Array<{ id: AdminTab; label: string; icon: typeof LayoutDashboard }> = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'vendors', label: 'Vendors', icon: Store },
    { id: 'moderation', label: 'Moderation', icon: Shield },
    { id: 'reports', label: 'Reports', icon: AlertTriangle },
    { id: 'rooms', label: 'Rooms & News', icon: Megaphone },
    { id: 'members', label: 'Members', icon: Users },
  ];

  if (IS_AUTH0_CONFIGURED && !auth.isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#1C1917] p-6 text-white">
        <div className="w-full max-w-md space-y-5 rounded-3xl bg-white/10 p-8 text-center backdrop-blur">
          <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[#D9480F]">
            <Flame className="h-7 w-7" />
          </div>
          <h1 className="font-display text-2xl font-extrabold">{APP_NAME}</h1>
          <p className="text-sm text-white/75">Sign in with an Auth0 account carrying the <code>admin</code> role.</p>
          <button
            onClick={auth.signIn}
            className="w-full rounded-full bg-[#D9480F] py-3 text-sm font-bold text-white hover:bg-[#B63B0A]"
          >
            Sign In with Auth0
          </button>
        </div>
      </div>
    );
  }

  if (IS_AUTH0_CONFIGURED && !auth.isAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F6F5F2] p-6">
        <div className="w-full max-w-md space-y-4 rounded-3xl border border-red-200 bg-white p-8 text-center shadow-sm">
          <Shield className="mx-auto h-10 w-10 text-red-600" />
          <h1 className="font-display text-xl font-bold">Admin access required</h1>
          <p className="text-sm text-[#57534E]">
            Your account does not currently have the <code>admin</code> role in Auth0.
          </p>
          <button onClick={auth.signOut} className="rounded-full bg-[#1C1917] px-5 py-2.5 text-xs font-bold text-white">
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F6F5F2] md:flex">
      {/* Sidebar */}
      <aside className="flex flex-col justify-between bg-[#1C1917] p-5 text-white md:min-h-screen md:w-64">
        <div className="space-y-6">
          <div className="flex items-center gap-2.5 font-display text-lg font-extrabold">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#D9480F]">
              <Flame className="h-5 w-5" />
            </span>
            {APP_NAME}
          </div>

          <nav className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 md:grid-cols-1">
            {nav.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => setTab(item.id)}
                  className={`flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-xs font-bold transition ${
                    tab === item.id
                      ? 'bg-[#D9480F] text-white'
                      : 'text-white/70 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="mt-6 border-t border-white/10 pt-4 text-xs">
          <p className="font-bold text-white">{auth.adminName}</p>
          <p className="text-white/60">{IS_AUTH0_CONFIGURED ? 'Auth0 Admin' : 'Local Preview Mode'}</p>
          <button
            onClick={auth.signOut}
            className="mt-3 inline-flex items-center gap-1.5 text-white/75 hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main workspace */}
      <main className="flex-1 p-5 md:p-8">
        {!IS_AUTH0_CONFIGURED && (
          <div className="mb-5 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs text-amber-900">
            Preview mode — connect your Auth0 admin SPA keys in <code>.env</code> and set <code>AUTH_MODE=auth0</code> in Cloudflare to enforce live RBAC.
          </div>
        )}

        {tab === 'overview' && (
          <OverviewView
            stats={stats}
            vendors={vendors}
            posts={posts}
            reports={reports}
            onNavigate={(next) => setTab(next)}
          />
        )}
        {tab === 'vendors' && (
          <VendorsView vendors={vendors} onUpdateVendor={handleUpdateVendor} />
        )}
        {tab === 'moderation' && (
          <ModerationView
            posts={posts}
            messages={messages}
            onUpdatePost={handleUpdatePost}
            onUpdateMessage={handleUpdateMessage}
          />
        )}
        {tab === 'reports' && (
          <ReportsView reports={reports} onResolve={handleResolveReport} />
        )}
        {tab === 'rooms' && (
          <RoomsAnnouncementsView
            rooms={rooms}
            announcements={announcements}
            onCreateRoom={handleCreateRoom}
            onToggleRoom={handleToggleRoom}
            onCreateAnnouncement={handleCreateAnnouncement}
            onDeleteAnnouncement={handleDeleteAnnouncement}
          />
        )}
        {tab === 'members' && (
          <MembersView users={users} onChangeRole={handleChangeRole} />
        )}
      </main>
    </div>
  );
}

function Auth0AdminApp() {
  const { isAuthenticated, user, loginWithRedirect, logout, getAccessTokenSilently } = useAuth0();
  const roles = (user?.[AUTH0_CONFIG.rolesClaim] as string[] | undefined) ?? [];

  const auth: AdminAuth = {
    isAuthenticated,
    isAdmin: Array.isArray(roles) && roles.includes('admin'),
    adminName: user?.name || user?.email || 'Admin',
    getToken: async () => {
      if (!isAuthenticated) return null;
      try {
        const token = await getAccessTokenSilently({
          authorizationParams: AUTH0_CONFIG.audience ? { audience: AUTH0_CONFIG.audience } : undefined,
        });
        return token ?? null;
      } catch {
        return null;
      }
    },
    signIn: () => loginWithRedirect(),
    signOut: () => logout({ logoutParams: { returnTo: window.location.origin } }),
  };

  return <AdminShell auth={auth} />;
}

function PreviewAdminApp() {
  const auth: AdminAuth = {
    isAuthenticated: true,
    isAdmin: true,
    adminName: 'Naledi Khumalo',
    getToken: async () => null,
    signIn: () => undefined,
    signOut: () => undefined,
  };
  return <AdminShell auth={auth} />;
}

export default function App() {
  return IS_AUTH0_CONFIGURED ? <Auth0AdminApp /> : <PreviewAdminApp />;
}
