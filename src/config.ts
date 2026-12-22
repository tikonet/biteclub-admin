export const APP_NAME = 'BiteClub Admin';

export const AUTH0_CONFIG = {
  domain: (import.meta.env.VITE_AUTH0_DOMAIN || '').trim(),
  clientId: (import.meta.env.VITE_AUTH0_CLIENT_ID || '').trim(),
  audience: (import.meta.env.VITE_AUTH0_AUDIENCE || '').trim(),
  rolesClaim: (import.meta.env.VITE_AUTH0_ROLES_CLAIM || 'https://biteclub.app/roles').trim(),
};

export const IS_AUTH0_CONFIGURED = Boolean(
  AUTH0_CONFIG.domain &&
    AUTH0_CONFIG.clientId &&
    !AUTH0_CONFIG.domain.includes('your-tenant') &&
    !AUTH0_CONFIG.clientId.includes('your-admin')
);
