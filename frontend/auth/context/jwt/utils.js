import { paths } from 'src/routes/paths';

import axios from 'src/utils/axios';

import { STORAGE_KEY } from './constant';

// ----------------------------------------------------------------------

export function jwtDecode(token) {
  try {
    if (!token) return null;

    const parts = token.split('.');
    if (parts.length < 2) {
      return null;
    }

    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const decoded = JSON.parse(atob(base64));

    return decoded;
  } catch {
    return null;
  }
}

// ----------------------------------------------------------------------

export function isValidToken(accessToken) {
  if (!accessToken) {
    return false;
  }

  // Handle standard JWT
  if (accessToken.includes('.')) {
    try {
      const decoded = jwtDecode(accessToken);
      if (decoded && 'exp' in decoded) {
        return decoded.exp > Date.now() / 1000;
      }
    } catch {
      return false;
    }
  }

  // Handle AdonisJS opaque token (e.g. "oat_...")
  return typeof accessToken === 'string' && accessToken.length > 5;
}

// ----------------------------------------------------------------------

export function tokenExpired(exp) {
  const currentTime = Date.now();
  const timeLeft = exp * 1000 - currentTime;

  if (timeLeft <= 0) return;

  setTimeout(() => {
    try {
      sessionStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem('gamerbase_token');
      window.location.href = paths.auth.signIn;
    } catch (error) {
      console.error('Error during token expiration:', error);
    }
  }, timeLeft);
}

// ----------------------------------------------------------------------

export async function setSession(accessToken) {
  try {
    if (accessToken) {
      sessionStorage.setItem(STORAGE_KEY, accessToken);
      localStorage.setItem('gamerbase_token', accessToken);

      axios.defaults.headers.common.Authorization = `Bearer ${accessToken}`;

      if (accessToken.includes('.')) {
        const decodedToken = jwtDecode(accessToken);
        if (decodedToken && 'exp' in decodedToken) {
          tokenExpired(decodedToken.exp);
        }
      }
    } else {
      sessionStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem('gamerbase_token');
      delete axios.defaults.headers.common.Authorization;
    }
  } catch (error) {
    console.error('Error during set session:', error);
    throw error;
  }
}
