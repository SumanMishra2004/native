/**
 * @file App-level Zustand store
 * Manages global app state: onboarding completion and network status.
 */

import {create} from 'zustand';

interface AppState {
  /** Whether the user has completed onboarding */
  hasOnboarded: boolean;
  /** Whether the app is in offline mode */
  isOffline: boolean;
  /** Whether the app has finished initializing */
  isInitialized: boolean;

  // ── Actions ──────────────────────────────────────────────────────────────
  setHasOnboarded: (hasOnboarded: boolean) => void;
  setOffline: (offline: boolean) => void;
  setInitialized: (initialized: boolean) => void;
}

export const useAppStore = create<AppState>(set => ({
  hasOnboarded: false,
  isOffline: false,
  isInitialized: false,

  setHasOnboarded: (hasOnboarded: boolean) => set({hasOnboarded}),
  setOffline: (isOffline: boolean) => set({isOffline}),
  setInitialized: (isInitialized: boolean) => set({isInitialized}),
}));
