import { useAuthContext } from './use-auth-context';

// ----------------------------------------------------------------------

export function useMockedUser() {
  const auth = useAuthContext();

  if (auth?.user) {
    return { user: auth.user };
  }

  const fallbackUser = {
    id: 'guest-gamer',
    displayName: 'Gamer',
    email: 'gamer@gamerbase.co',
    photoURL: '',
    role: 'user',
    karma: 0,
    rankTier: 'PC Rig Builder',
    isPublic: true,
  };

  return { user: fallbackUser };
}
