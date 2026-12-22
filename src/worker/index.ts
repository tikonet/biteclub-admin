import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { requireAdmin } from './auth';
import type { AdminPrincipal, Env } from './env';

type AppVariables = { admin: AdminPrincipal };

const app = new Hono<{ Bindings: Env; Variables: AppVariables }>();

app.use('/api/*', cors());

const VENDOR_STATUSES = new Set(['pending', 'approved', 'rejected', 'suspended']);
const POST_STATUSES = new Set(['published', 'flagged', 'removed']);
const MESSAGE_STATUSES = new Set(['visible', 'removed']);
const REPORT_STATUSES = new Set(['open', 'resolved', 'dismissed']);
const USER_ROLES = new Set(['member', 'vendor', 'admin']);

function makeId(prefix: string) {
  return `${prefix}_${crypto.randomUUID().replace(/-/g, '').slice(0, 12)}`;
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
}

app.get('/api/health', (c) => {
  return c.json({
    ok: true,
    service: 'biteclub-admin',
    authMode: (c.env.AUTH_MODE || 'auth0').toLowerCase(),
  });
});

app.use('/api/admin/*', requireAdmin);

app.get('/api/admin/overview', async (c) => {
  const [
    members,
    approvedVendors,
    pendingVendors,
    publishedPosts,
    flaggedPosts,
    reelsCount,
    photosCount,
    chatMessages,
    openReports,
    activeRooms,
  ] = await Promise.all([
    c.env.DB.prepare('SELECT COUNT(*) AS count FROM users').first<{ count: number }>(),
    c.env.DB.prepare("SELECT COUNT(*) AS count FROM vendors WHERE status = 'approved'").first<{ count: number }>(),
    c.env.DB.prepare("SELECT COUNT(*) AS count FROM vendors WHERE status = 'pending'").first<{ count: number }>(),
    c.env.DB.prepare("SELECT COUNT(*) AS count FROM posts WHERE status = 'published'").first<{ count: number }>(),
    c.env.DB.prepare("SELECT COUNT(*) AS count FROM posts WHERE status = 'flagged'").first<{ count: number }>(),
    c.env.DB.prepare("SELECT COUNT(*) AS count FROM posts WHERE media_type = 'reel' AND status = 'published'").first<{ count: number }>(),
    c.env.DB.prepare("SELECT COUNT(*) AS count FROM posts WHERE media_type = 'photo' AND status = 'published'").first<{ count: number }>(),
    c.env.DB.prepare("SELECT COUNT(*) AS count FROM chat_messages WHERE status = 'visible'").first<{ count: number }>(),
    c.env.DB.prepare("SELECT COUNT(*) AS count FROM reports WHERE status = 'open'").first<{ count: number }>(),
    c.env.DB.prepare('SELECT COUNT(*) AS count FROM chat_rooms WHERE is_active = 1').first<{ count: number }>(),
  ]);

  return c.json({
    stats: {
      members: Number(members?.count ?? 0),
      approvedVendors: Number(approvedVendors?.count ?? 0),
      pendingVendors: Number(pendingVendors?.count ?? 0),
      publishedPosts: Number(publishedPosts?.count ?? 0),
      flaggedPosts: Number(flaggedPosts?.count ?? 0),
      reelsCount: Number(reelsCount?.count ?? 0),
      photosCount: Number(photosCount?.count ?? 0),
      chatMessages: Number(chatMessages?.count ?? 0),
      openReports: Number(openReports?.count ?? 0),
      activeRooms: Number(activeRooms?.count ?? 0),
    },
  });
});

// Vendors
app.get('/api/admin/vendors', async (c) => {
  const status = c.req.query('status');
  let sql = `SELECT v.*, u.display_name AS owner_name
             FROM vendors v
             LEFT JOIN users u ON u.id = v.owner_user_id`;
  const params: string[] = [];
  if (status && status !== 'all' && VENDOR_STATUSES.has(status)) {
    sql += ' WHERE v.status = ?';
    params.push(status);
  }
  sql += ' ORDER BY v.created_at DESC';
  const res = await c.env.DB.prepare(sql).bind(...params).all();
  return c.json({ vendors: res.results ?? [] });
});

app.patch('/api/admin/vendors/:id', async (c) => {
  const id = c.req.param('id');
  const body = await c.req.json<Record<string, unknown>>().catch(() => null);
  if (!body) return c.json({ error: 'Invalid JSON body.' }, 400);

  const status = typeof body.status === 'string' ? body.status : undefined;
  const featured = typeof body.featured === 'boolean' ? (body.featured ? 1 : 0) : undefined;

  if (status !== undefined && !VENDOR_STATUSES.has(status)) {
    return c.json({ error: 'Invalid vendor status.' }, 400);
  }

  if (status !== undefined && featured !== undefined) {
    await c.env.DB.prepare('UPDATE vendors SET status = ?, featured = ? WHERE id = ?')
      .bind(status, featured, id)
      .run();
  } else if (status !== undefined) {
    await c.env.DB.prepare('UPDATE vendors SET status = ? WHERE id = ?').bind(status, id).run();
  } else if (featured !== undefined) {
    await c.env.DB.prepare('UPDATE vendors SET featured = ? WHERE id = ?').bind(featured, id).run();
  } else {
    return c.json({ error: 'No fields to update.' }, 400);
  }

  return c.json({ ok: true, id, status, featured });
});

// Posts & Reels moderation
app.get('/api/admin/posts', async (c) => {
  const status = c.req.query('status');
  const type = c.req.query('type');
  let sql = `SELECT p.*, u.display_name AS author_name, v.name AS vendor_name
             FROM posts p
             LEFT JOIN users u ON u.id = p.author_id
             LEFT JOIN vendors v ON v.id = p.vendor_id
             WHERE 1 = 1`;
  const params: string[] = [];
  if (status && status !== 'all' && POST_STATUSES.has(status)) {
    sql += ' AND p.status = ?';
    params.push(status);
  }
  if (type === 'photo' || type === 'reel') {
    sql += ' AND p.media_type = ?';
    params.push(type);
  }
  sql += ' ORDER BY p.created_at DESC LIMIT 100';
  const res = await c.env.DB.prepare(sql).bind(...params).all();
  return c.json({ posts: res.results ?? [] });
});

app.patch('/api/admin/posts/:id', async (c) => {
  const id = c.req.param('id');
  const body = await c.req.json<Record<string, unknown>>().catch(() => null);
  const status = typeof body?.status === 'string' ? body.status : '';
  if (!POST_STATUSES.has(status)) {
    return c.json({ error: 'Invalid post status.' }, 400);
  }
  await c.env.DB.prepare('UPDATE posts SET status = ? WHERE id = ?').bind(status, id).run();
  return c.json({ ok: true, id, status });
});

// Chat messages moderation
app.get('/api/admin/messages', async (c) => {
  const res = await c.env.DB.prepare(
    `SELECT m.*, r.name AS room_name, u.display_name AS author_name, v.name AS vendor_name
     FROM chat_messages m
     LEFT JOIN chat_rooms r ON r.id = m.room_id
     LEFT JOIN users u ON u.id = m.author_id
     LEFT JOIN vendors v ON v.id = m.vendor_id
     ORDER BY m.created_at DESC
     LIMIT 100`
  ).all();
  return c.json({ messages: res.results ?? [] });
});

app.patch('/api/admin/messages/:id', async (c) => {
  const id = c.req.param('id');
  const body = await c.req.json<Record<string, unknown>>().catch(() => null);
  const status = typeof body?.status === 'string' ? body.status : '';
  if (!MESSAGE_STATUSES.has(status)) {
    return c.json({ error: 'Invalid message status.' }, 400);
  }
  await c.env.DB.prepare('UPDATE chat_messages SET status = ? WHERE id = ?').bind(status, id).run();
  return c.json({ ok: true, id, status });
});

// Reports
app.get('/api/admin/reports', async (c) => {
  const res = await c.env.DB.prepare(
    `SELECT r.*, u.display_name AS reporter_name
     FROM reports r
     LEFT JOIN users u ON u.id = r.reporter_id
     ORDER BY r.created_at DESC`
  ).all();
  return c.json({ reports: res.results ?? [] });
});

app.patch('/api/admin/reports/:id', async (c) => {
  const id = c.req.param('id');
  const admin = c.get('admin');
  const body = await c.req.json<Record<string, unknown>>().catch(() => null);
  const status = typeof body?.status === 'string' ? body.status : '';
  if (!REPORT_STATUSES.has(status)) {
    return c.json({ error: 'Invalid report status.' }, 400);
  }
  await c.env.DB.prepare('UPDATE reports SET status = ?, resolved_by = ? WHERE id = ?')
    .bind(status, admin.id, id)
    .run();
  return c.json({ ok: true, id, status });
});

// Chat rooms
app.get('/api/admin/rooms', async (c) => {
  const res = await c.env.DB.prepare(
    `SELECT r.*, COUNT(m.id) AS message_count
     FROM chat_rooms r
     LEFT JOIN chat_messages m ON m.room_id = r.id
     GROUP BY r.id
     ORDER BY r.created_at ASC`
  ).all();
  return c.json({ rooms: res.results ?? [] });
});

app.post('/api/admin/rooms', async (c) => {
  const body = await c.req.json<Record<string, unknown>>().catch(() => null);
  const name = typeof body?.name === 'string' ? body.name.trim() : '';
  const description = typeof body?.description === 'string' ? body.description.trim() : '';
  const category = typeof body?.category === 'string' ? body.category.trim() : 'general';
  if (!name || !description) return c.json({ error: 'Name and description are required.' }, 400);

  const id = makeId('rm');
  const slug = slugify(name) || id;
  await c.env.DB.prepare(
    `INSERT INTO chat_rooms (id, slug, name, description, category, is_active) VALUES (?, ?, ?, ?, ?, 1)`
  )
    .bind(id, slug, name, description, category)
    .run();

  return c.json({ id, slug, name, description, category, is_active: 1 }, 201);
});

app.patch('/api/admin/rooms/:id', async (c) => {
  const id = c.req.param('id');
  const body = await c.req.json<Record<string, unknown>>().catch(() => null);
  if (typeof body?.is_active !== 'boolean') {
    return c.json({ error: 'is_active boolean is required.' }, 400);
  }
  await c.env.DB.prepare('UPDATE chat_rooms SET is_active = ? WHERE id = ?')
    .bind(body.is_active ? 1 : 0, id)
    .run();
  return c.json({ ok: true, id, is_active: body.is_active ? 1 : 0 });
});

// Announcements
app.get('/api/admin/announcements', async (c) => {
  const res = await c.env.DB.prepare(
    'SELECT * FROM announcements ORDER BY pinned DESC, created_at DESC'
  ).all();
  return c.json({ announcements: res.results ?? [] });
});

app.post('/api/admin/announcements', async (c) => {
  const admin = c.get('admin');
  const body = await c.req.json<Record<string, unknown>>().catch(() => null);
  const title = typeof body?.title === 'string' ? body.title.trim() : '';
  const text = typeof body?.body === 'string' ? body.body.trim() : '';
  const pinned = body?.pinned === true ? 1 : 0;
  if (!title || !text) return c.json({ error: 'Title and body are required.' }, 400);

  const id = makeId('ann');
  await c.env.DB.prepare(
    'INSERT INTO announcements (id, title, body, pinned, author_id) VALUES (?, ?, ?, ?, ?)'
  )
    .bind(id, title, text, pinned, admin.id)
    .run();
  return c.json({ id, title, body: text, pinned, author_id: admin.id }, 201);
});

app.patch('/api/admin/announcements/:id', async (c) => {
  const id = c.req.param('id');
  const body = await c.req.json<Record<string, unknown>>().catch(() => null);
  if (typeof body?.pinned !== 'boolean') {
    return c.json({ error: 'pinned boolean is required.' }, 400);
  }
  await c.env.DB.prepare('UPDATE announcements SET pinned = ? WHERE id = ?')
    .bind(body.pinned ? 1 : 0, id)
    .run();
  return c.json({ ok: true, id, pinned: body.pinned ? 1 : 0 });
});

app.delete('/api/admin/announcements/:id', async (c) => {
  const id = c.req.param('id');
  await c.env.DB.prepare('DELETE FROM announcements WHERE id = ?').bind(id).run();
  return c.json({ ok: true, id });
});

// Members
app.get('/api/admin/users', async (c) => {
  const res = await c.env.DB.prepare(
    'SELECT id, email, display_name, avatar_url, role, location, created_at FROM users ORDER BY created_at DESC'
  ).all();
  return c.json({ users: res.results ?? [] });
});

app.patch('/api/admin/users/:id/role', async (c) => {
  const id = c.req.param('id');
  const body = await c.req.json<Record<string, unknown>>().catch(() => null);
  const role = typeof body?.role === 'string' ? body.role : '';
  if (!USER_ROLES.has(role)) return c.json({ error: 'Invalid role.' }, 400);
  await c.env.DB.prepare('UPDATE users SET role = ? WHERE id = ?').bind(role, id).run();
  return c.json({ ok: true, id, role });
});

app.all('*', async (c) => {
  if (c.req.path.startsWith('/api/')) {
    return c.json({ error: 'API route not found.' }, 404);
  }
  if (c.env.ASSETS) {
    return c.env.ASSETS.fetch(c.req.raw);
  }
  return c.text('BiteClub Admin Worker', 200);
});

export default app;
