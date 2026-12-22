import { describe, expect, it } from 'vitest';
import app from './index';
import type { Env } from './env';

function createMockAdminD1() {
  const vendors = new Map<string, Record<string, unknown>>([
    ['vnd_5', { id: 'vnd_5', name: 'Ubuntu Harvest Catering', status: 'pending', featured: 0 }],
  ]);
  const posts = new Map<string, Record<string, unknown>>([
    ['pst_8', { id: 'pst_8', media_type: 'photo', status: 'flagged', caption: 'Spam link' }],
  ]);
  const reports = new Map<string, Record<string, unknown>>([
    ['rpt_1', { id: 'rpt_1', status: 'open', resolved_by: null }],
  ]);
  const users = new Map<string, Record<string, unknown>>([
    ['usr_demo_member', { id: 'usr_demo_member', role: 'member' }],
  ]);

  const db = {
    prepare(sql: string) {
      let args: unknown[] = [];
      const stmt = {
        bind(...params: unknown[]) {
          args = params;
          return stmt;
        },
        async first() {
          if (sql.includes('COUNT(*)')) return { count: 3 };
          return null;
        },
        async all() {
          if (sql.includes('FROM vendors')) return { results: [...vendors.values()] };
          if (sql.includes('FROM posts')) return { results: [...posts.values()] };
          if (sql.includes('FROM reports')) return { results: [...reports.values()] };
          if (sql.includes('FROM users')) return { results: [...users.values()] };
          return { results: [] };
        },
        async run() {
          if (sql.includes('UPDATE vendors SET status = ?, featured = ?')) {
            const v = vendors.get(String(args[2]));
            if (v) {
              v.status = args[0];
              v.featured = args[1];
            }
          } else if (sql.includes('UPDATE posts SET status = ?')) {
            const p = posts.get(String(args[1]));
            if (p) p.status = args[0];
          } else if (sql.includes('UPDATE reports SET status = ?, resolved_by = ?')) {
            const r = reports.get(String(args[2]));
            if (r) {
              r.status = args[0];
              r.resolved_by = args[1];
            }
          } else if (sql.includes('UPDATE users SET role = ?')) {
            const u = users.get(String(args[1]));
            if (u) u.role = args[0];
          }
          return { success: true };
        },
      };
      return stmt;
    },
  } as unknown as D1Database;

  return { db, vendors, posts, reports, users };
}

describe('biteclub-admin worker API', () => {
  it('fails closed with 401 when AUTH_MODE=auth0 and token is missing', async () => {
    const { db } = createMockAdminD1();
    const env: Env = { DB: db, AUTH_MODE: 'auth0' };
    const res = await app.request('/api/admin/overview', {}, env);
    expect(res.status).toBe(401);
  });

  it('rejects invalid bearer token with 401 even in demo mode', async () => {
    const { db } = createMockAdminD1();
    const env: Env = { DB: db, AUTH_MODE: 'demo', AUTH0_DOMAIN: 'example.auth0.com', AUTH0_AUDIENCE: 'https://api.biteclub.app' };
    const res = await app.request('/api/admin/overview', {
      headers: { Authorization: 'Bearer not-a-real-jwt' },
    }, env);
    expect(res.status).toBe(401);
  });

  it('approves and features a pending vendor in demo mode', async () => {
    const { db, vendors } = createMockAdminD1();
    const env: Env = { DB: db, AUTH_MODE: 'demo' };
    const res = await app.request('/api/admin/vendors/vnd_5', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'approved', featured: true }),
    }, env);
    expect(res.status).toBe(200);
    expect(vendors.get('vnd_5')?.status).toBe('approved');
    expect(vendors.get('vnd_5')?.featured).toBe(1);
  });

  it('removes a flagged post and resolves a report', async () => {
    const { db, posts, reports } = createMockAdminD1();
    const env: Env = { DB: db, AUTH_MODE: 'demo' };

    const postRes = await app.request('/api/admin/posts/pst_8', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'removed' }),
    }, env);
    expect(postRes.status).toBe(200);
    expect(posts.get('pst_8')?.status).toBe('removed');

    const rptRes = await app.request('/api/admin/reports/rpt_1', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'resolved' }),
    }, env);
    expect(rptRes.status).toBe(200);
    expect(reports.get('rpt_1')?.status).toBe('resolved');
  });

  it('updates member role and validates role input', async () => {
    const { db, users } = createMockAdminD1();
    const env: Env = { DB: db, AUTH_MODE: 'demo' };

    const bad = await app.request('/api/admin/users/usr_demo_member/role', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role: 'supergod' }),
    }, env);
    expect(bad.status).toBe(400);

    const ok = await app.request('/api/admin/users/usr_demo_member/role', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role: 'vendor' }),
    }, env);
    expect(ok.status).toBe(200);
    expect(users.get('usr_demo_member')?.role).toBe('vendor');
  });
});
