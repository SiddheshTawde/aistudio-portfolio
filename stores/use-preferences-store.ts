'use client';

import { create } from 'zustand';
import type { RoleFocus, ShowcaseFilter } from '@/lib/types';

export type ThemeMode = 'light' | 'dark';

interface PreferencesState {
  roleFocus: RoleFocus;
  showcaseFilter: ShowcaseFilter;
  theme: ThemeMode;
  setRoleFocus: (roleFocus: RoleFocus) => void;
  setShowcaseFilter: (filter: ShowcaseFilter) => void;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
}

export const usePreferencesStore = create<PreferencesState>((set) => ({
  roleFocus: 'base',
  showcaseFilter: 'all',
  theme: 'light',
  setRoleFocus: (roleFocus) => set({ roleFocus }),
  setShowcaseFilter: (showcaseFilter) => set({ showcaseFilter }),
  setTheme: (theme) => set({ theme }),
  toggleTheme: () =>
    set((state) => ({ theme: state.theme === 'light' ? 'dark' : 'light' })),
}));
