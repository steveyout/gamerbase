import { create } from 'zustand';
import { Game } from '../types';

interface GameCatalogStoreState {
  pendingGame: Game | null;
  pendingTab: 'OVERVIEW' | 'CLEARANCE';
  pendingSearchQuery: string | null;
  openGameDetails: (game: Game, tab?: 'OVERVIEW' | 'CLEARANCE') => void;
  clearPendingGame: () => void;
  setPendingSearchQuery: (query: string | null) => void;
}

export const useGameCatalogStore = create<GameCatalogStoreState>((set) => ({
  pendingGame: null,
  pendingTab: 'OVERVIEW',
  pendingSearchQuery: null,
  openGameDetails: (game, tab = 'OVERVIEW') =>
    set({ pendingGame: game, pendingTab: tab }),
  clearPendingGame: () => set({ pendingGame: null }),
  setPendingSearchQuery: (query) => set({ pendingSearchQuery: query }),
}));
