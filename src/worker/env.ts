export interface Env {
  DB: D1Database;
  ASSETS?: Fetcher;
  AUTH_MODE?: string; // 'auth0' (default, fail-closed) | 'demo' (explicit local dev opt-in)
  AUTH0_DOMAIN?: string;
  AUTH0_AUDIENCE?: string;
  AUTH0_ROLES_CLAIM?: string;
  APP_NAME?: string;
}

export interface AdminPrincipal {
  id: string;
  email: string;
  displayName: string;
  roles: string[];
  isDemo: boolean;
}
