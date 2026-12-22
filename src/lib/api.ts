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
} from '../shared/types';
import {
  DEMO_ANNOUNCEMENTS,
  DEMO_MESSAGES,
  DEMO_POSTS,
  DEMO_REPORTS,
  DEMO_ROOMS,
  DEMO_STATS,
  DEMO_USERS,
  DEMO_VENDORS,
} from './demoData';

async function adminFetch<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null
): Promise<T> {
  const headers = new Headers(options.headers);
  if (token) headers.set('Authorization', `Bearer ${token}`);
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const res = await fetch(path, { ...options, headers });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error((err as { error?: string }).error || 'Admin request failed');
  }
  return res.json() as Promise<T>;
}

export async function loadAdminSnapshot(token?: string | null): Promise<{
  stats: OverviewStats;
  vendors: AdminVendor[];
  posts: AdminPost[];
  messages: AdminMessage[];
  reports: AdminReport[];
  rooms: AdminRoom[];
  announcements: AdminAnnouncement[];
  users: AdminUser[];
  usingFallback: boolean;
}> {
  try {
    const [stats, vendors, posts, messages, reports, rooms, announcements, users] =
      await Promise.all([
        adminFetch<{ stats: OverviewStats }>('/api/admin/overview', {}, token),
        adminFetch<{ vendors: AdminVendor[] }>('/api/admin/vendors', {}, token),
        adminFetch<{ posts: AdminPost[] }>('/api/admin/posts', {}, token),
        adminFetch<{ messages: AdminMessage[] }>('/api/admin/messages', {}, token),
        adminFetch<{ reports: AdminReport[] }>('/api/admin/reports', {}, token),
        adminFetch<{ rooms: AdminRoom[] }>('/api/admin/rooms', {}, token),
        adminFetch<{ announcements: AdminAnnouncement[] }>('/api/admin/announcements', {}, token),
        adminFetch<{ users: AdminUser[] }>('/api/admin/users', {}, token),
      ]);
    return {
      stats: stats.stats,
      vendors: vendors.vendors,
      posts: posts.posts,
      messages: messages.messages,
      reports: reports.reports,
      rooms: rooms.rooms,
      announcements: announcements.announcements,
      users: users.users,
      usingFallback: false,
    };
  } catch {
    return {
      stats: DEMO_STATS,
      vendors: DEMO_VENDORS,
      posts: DEMO_POSTS,
      messages: DEMO_MESSAGES,
      reports: DEMO_REPORTS,
      rooms: DEMO_ROOMS,
      announcements: DEMO_ANNOUNCEMENTS,
      users: DEMO_USERS,
      usingFallback: true,
    };
  }
}

export const updateVendor = (
  id: string,
  patch: { status?: VendorStatus; featured?: boolean },
  token?: string | null
) =>
  adminFetch(`/api/admin/vendors/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(patch),
  }, token);

export const updatePostStatus = (id: string, status: PostStatus, token?: string | null) =>
  adminFetch(`/api/admin/posts/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  }, token);

export const updateMessageStatus = (
  id: string,
  status: 'visible' | 'removed',
  token?: string | null
) =>
  adminFetch(`/api/admin/messages/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  }, token);

export const updateReportStatus = (id: string, status: ReportStatus, token?: string | null) =>
  adminFetch(`/api/admin/reports/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  }, token);

export const createRoom = (
  payload: { name: string; description: string; category: string },
  token?: string | null
) =>
  adminFetch<AdminRoom>('/api/admin/rooms', {
    method: 'POST',
    body: JSON.stringify(payload),
  }, token);

export const toggleRoomActive = (id: string, is_active: boolean, token?: string | null) =>
  adminFetch(`/api/admin/rooms/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify({ is_active }),
  }, token);

export const createAnnouncement = (
  payload: { title: string; body: string; pinned: boolean },
  token?: string | null
) =>
  adminFetch<AdminAnnouncement>('/api/admin/announcements', {
    method: 'POST',
    body: JSON.stringify(payload),
  }, token);

export const deleteAnnouncement = (id: string, token?: string | null) =>
  adminFetch(`/api/admin/announcements/${encodeURIComponent(id)}`, { method: 'DELETE' }, token);

export const updateUserRole = (id: string, role: UserRole, token?: string | null) =>
  adminFetch(`/api/admin/users/${encodeURIComponent(id)}/role`, {
    method: 'PATCH',
    body: JSON.stringify({ role }),
  }, token);
