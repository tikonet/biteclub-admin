import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Auth0Provider } from '@auth0/auth0-react';
import App from './App';
import { AUTH0_CONFIG, IS_AUTH0_CONFIGURED } from './config';
import './index.css';

const rootEl = document.getElementById('root')!;

createRoot(rootEl).render(
  <StrictMode>
    {IS_AUTH0_CONFIGURED ? (
      <Auth0Provider
        domain={AUTH0_CONFIG.domain}
        clientId={AUTH0_CONFIG.clientId}
        authorizationParams={{
          redirect_uri: window.location.origin,
          ...(AUTH0_CONFIG.audience ? { audience: AUTH0_CONFIG.audience } : {}),
        }}
        cacheLocation="localstorage"
      >
        <App />
      </Auth0Provider>
    ) : (
      <App />
    )}
  </StrictMode>
);
