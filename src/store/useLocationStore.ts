/**
 * @file Location Zustand store
 * Manages user's current coordinates and permission status.
 */

import {create} from 'zustand';
import {Coordinates, PermissionStatus} from '../types';

interface LocationState {
  /** User's current GPS coordinates, null until obtained */
  currentLocation: Coordinates | null;
  /** Last known heading in degrees */
  heading: number;
  /** Location permission status */
  permissionStatus: PermissionStatus;
  /** Whether location is being fetched */
  isLoading: boolean;
  /** Error message if location fetch failed */
  error: string | null;
  /** Whether location watching is active */
  isWatching: boolean;

  // ── Actions ──────────────────────────────────────────────────────────────
  setLocation: (location: Coordinates) => void;
  setHeading: (heading: number) => void;
  setPermissionStatus: (status: PermissionStatus) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setWatching: (watching: boolean) => void;
  clearError: () => void;
}

export const useLocationStore = create<LocationState>(set => ({
  currentLocation: null,
  heading: 0,
  permissionStatus: 'undetermined',
  isLoading: false,
  error: null,
  isWatching: false,

  setLocation: (location: Coordinates) =>
    set({currentLocation: location, error: null}),
  setHeading: (heading: number) => set({heading}),
  setPermissionStatus: (permissionStatus: PermissionStatus) =>
    set({permissionStatus}),
  setLoading: (isLoading: boolean) => set({isLoading}),
  setError: (error: string | null) => set({error, isLoading: false}),
  setWatching: (isWatching: boolean) => set({isWatching}),
  clearError: () => set({error: null}),
}));
