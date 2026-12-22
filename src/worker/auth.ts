import { createRemoteJWKSet, jwtVerify } from 'jose';
import type { Context, Next } from 'hono';
import type { AdminPrincipal, Env } from './env';

const DEMO_ADMIN: AdminPrincipal = {
  id: 'usr_demo_admin',
  email: 'admin@biteclub.example',
  displayName: 'Naledi Khumalo',
  roles: ['admin'],
  isDemo: true,
};

const jwksCache = new Map<string, ReturnType<typeof createRemoteJWKSet>>();

function getJWKS(domain: string) {
  let jwks = jwksCache.get(domain);
  if (!jwks) {
    jwks = createRemoteJWKSet(new URL(`https://${domain}/.well-known/jwks.json`));
    jwksCache.set(domain, jwks);
  }
  return jwks;
}

export async function verifyBearerToken(
  token: string,
  env: Env
): Promise<AdminPrincipal | null> {
  const domain = env.AUTH0_DOMAIN?.trim().replace(/^https?:\/\//, '').replace(/\/+$/, '');
  const audience = env.AUTH0_AUDIENCE?.trim();
  if (!domain || !audience) return null;

  try {
    const { payload } = await jwtVerify(token, getJWKS(domain), {
      issuer: `https://${domain}/`,
      audience,
    });

    if (typeof payload.sub !== 'string' || !payload.sub) return null;

    const rolesClaim = env.AUTH0_ROLES_CLAIM || 'https://biteclub.app/roles';
    const rawRoles = payload[rolesClaim];
    const roles = Array.isArray(rawRoles)
      ? rawRoles.filter((r): r is string => typeof r === 'string')
      : [];

    return {
      id: payload.sub,
      email: typeof payload.email === 'string' ? payload.email : `${payload.sub}@auth0.local`,
      displayName:
        typeof payload.name === 'string' && payload.name ? payload.name : 'Admin User',
      roles,
      isDemo: false,
    };
  } catch {
    return null;
  }
}

export async function requireAdmin(
  c: Context<{ Bindings: Env; Variables: { admin: AdminPrincipal } }>,
  next: Next
) {
  const authMode = (c.env.AUTH_MODE || 'auth0').toLowerCase();
  const authHeader = c.req.header('Authorization');

  if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    const principal = token ? await verifyBearerToken(token, c.env) : null;
    if (!principal) {
      return c.json({ error: 'Invalid or expired access token.' }, 401);
    }
    if (!principal.roles.includes('admin')) {
      return c.json({ error: 'Admin role required.' }, 403);
    }
    c.set('admin', principal);
    return next();
  }

  if (authMode === 'demo') {
    c.set('admin', DEMO_ADMIN);
    return next();
  }

  return c.json({ error: 'Authentication required.' }, 401);
}
