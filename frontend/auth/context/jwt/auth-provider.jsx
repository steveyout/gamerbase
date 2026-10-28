'use client';

import { useMemo, useEffect, useCallback } from 'react';

import { useSetState } from 'src/hooks/use-set-state';

import axios, { endpoints } from 'src/utils/axios';

import { STORAGE_KEY } from './constant';
import { AuthContext } from '../auth-context';
import { setSession, isValidToken } from './utils';

// ----------------------------------------------------------------------

function calculateRankTier(karma = 0) {
  if (karma >= 10000) return 'Rig Overlord';
  if (karma >= 5000) return 'Silicon Master';
  if (karma >= 2500) return 'Benchmark Architect';
  if (karma >= 1000) return 'Telemetry Veteran';
  return 'PC Rig Builder';
}

export function AuthProvider({ children }) {
  const { state, setState } = useSetState({
    user: null,
    loading: true,
  });

  const checkUserSession = useCallback(async () => {
    try {
      const accessToken =
        sessionStorage.getItem(STORAGE_KEY) ||
        (typeof window !== 'undefined' ? localStorage.getItem('gamerbase_token') : null);

      if (accessToken && isValidToken(accessToken)) {
        await setSession(accessToken);

        const res = await axios.get(endpoints.auth.me);

        const { user } = res.data;

        setState({ user: { ...user, accessToken }, loading: false });
      } else {
        setState({ user: null, loading: false });
      }
    } catch (error) {
      console.error('Failed to restore user session:', error);
      setState({ user: null, loading: false });
    }
  }, [setState]);

  useEffect(() => {
    checkUserSession();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ----------------------------------------------------------------------

  const checkAuthenticated = state.user ? 'authenticated' : 'unauthenticated';

  const status = state.loading ? 'loading' : checkAuthenticated;

  const memoizedValue = useMemo(
    () => ({
      user: state.user
        ? {
            ...state.user,
            displayName: state.user.fullName || state.user.displayName || 'Gamer',
            photoURL: state.user.avatarUrl || state.user.photoURL || '',
            role: state.user?.role ?? 'user',
            karma: state.user?.karma ?? 0,
            rankTier: state.user?.rankTier || calculateRankTier(state.user?.karma ?? 0),
          }
        : null,
      checkUserSession,
      loading: status === 'loading',
      authenticated: status === 'authenticated',
      unauthenticated: status === 'unauthenticated',
    }),
    [checkUserSession, state.user, status]
  );

  return <AuthContext.Provider value={memoizedValue}>{children}</AuthContext.Provider>;
}
