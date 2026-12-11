// src/AuthContext.jsx
import { createContext, useContext, useEffect, useState, useRef } from 'react';
import keycloak, { keycloakConfig } from './keycloak';

const AuthContext = createContext({
  keycloak: null,
  authenticated: false,
  token: null,
  isKeycloakAvailable: false,
  login: () => {},
  logout: () => {},
});

export function AuthProvider({ children }) {
  const [authenticated, setAuthenticated] = useState(false);
  const [token, setToken] = useState(null);
  const [isKeycloakAvailable, setIsKeycloakAvailable] = useState(false);
  const isInitialized = useRef(false);

  useEffect(() => {
    if (isInitialized.current) return;
    isInitialized.current = true;

    // Check if returning with an auth callback in query OR hash
    const hasAuthCallback =
      window.location.search.includes('code=') ||
      window.location.hash.includes('code=');

    // Give 5s if exchanging code for token, otherwise 1.5s fast ping
    const timeoutDuration = hasAuthCallback ? 5000 : 1500;
    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Keycloak connection timed out')), timeoutDuration)
    );

    const initPromise = keycloak.init({
      onLoad: 'check-sso',
      responseMode: 'query', // Forces standard ?code=... queries
      pkceMethod: 'S256',
      checkLoginIframe: false,
    });

    Promise.race([initPromise, timeoutPromise])
      .then((auth) => {
        setIsKeycloakAvailable(true);
        setAuthenticated(Boolean(auth));

        if (auth) {
          setToken(keycloak.token);
          console.log('[Auth] Logged in successfully! User:', keycloak?.tokenParsed?.preferred_username);
        } else {
          console.log('[Auth] Guest mode active.');
        }

        // Clean the address bar of callback residue (hash and search params)
        if (hasAuthCallback) {
          window.history.replaceState({}, document.title, window.location.pathname);
        }
      })
      .catch((err) => {
        console.warn('[Auth] Keycloak initialization or token exchange failed:', err);
        setIsKeycloakAvailable(false);
        setAuthenticated(false);
      });

    keycloak.onTokenExpired = () => {
      keycloak
        .updateToken(30)
        .then((refreshed) => {
          if (refreshed) setToken(keycloak.token);
        })
        .catch(() => {
          setAuthenticated(false);
        });
    };
  }, []);

  const login = async () => {
    const rawUrl = keycloakConfig.url || 'http://localhost:9091';
    const serverUrl = rawUrl.replace(/\/+$/, '');
    const checkUrl = `${serverUrl}/realms/${keycloakConfig.realm}/.well-known/openid-configuration`;

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 1200);
      await fetch(checkUrl, { signal: controller.signal, mode: 'no-cors' });
      clearTimeout(timeoutId);
    } catch {
      alert(`Keycloak server is unreachable at ${serverUrl}`);
      return;
    }

    keycloak.login({
      redirectUri: window.location.origin,
    });
  };

  const logout = () => {
    keycloak.logout({ redirectUri: window.location.origin });
  };

  return (
    <AuthContext.Provider
      value={{
        keycloak,
        authenticated,
        token,
        isKeycloakAvailable,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);