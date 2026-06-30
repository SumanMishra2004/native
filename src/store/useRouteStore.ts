/**
 * @file Route Zustand store
 * Manages destination, route data, and navigation session state.
 */

import {create} from 'zustand';
import {Coordinates, RouteData} from '../types';

type NavigationStatus = 'idle' | 'loading' | 'navigating' | 'rerouting' | 'error';

interface RouteState {
  /** Destination coordinates */
  destination: Coordinates | null;
  /** Full route data including polyline and steps */
  routeData: RouteData | null;
  /** Current navigation status */
  navigationStatus: NavigationStatus;
  /** Index of the current active step */
  currentStepIndex: number;
  /** Whether route is being fetched */
  isLoading: boolean;
  /** Route error message */
  error: string | null;

  // ── Actions ──────────────────────────────────────────────────────────────
  setDestination: (destination: Coordinates | null) => void;
  setRouteData: (data: RouteData | null) => void;
  setNavigationStatus: (status: NavigationStatus) => void;
  setCurrentStepIndex: (index: number) => void;
  incrementStep: () => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearRoute: () => void;
}

export const useRouteStore = create<RouteState>(set => ({
  destination: null,
  routeData: null,
  navigationStatus: 'idle',
  currentStepIndex: 0,
  isLoading: false,
  error: null,

  setDestination: (destination: Coordinates | null) => set({destination}),
  setRouteData: (routeData: RouteData | null) =>
    set({routeData, isLoading: false, error: null}),
  setNavigationStatus: (navigationStatus: NavigationStatus) =>
    set({navigationStatus}),
  setCurrentStepIndex: (currentStepIndex: number) =>
    set({currentStepIndex}),
  incrementStep: () =>
    set(state => ({
      currentStepIndex: state.currentStepIndex + 1,
    })),
  setLoading: (isLoading: boolean) => set({isLoading}),
  setError: (error: string | null) =>
    set({error, isLoading: false, navigationStatus: 'error'}),
  clearRoute: () =>
    set({
      destination: null,
      routeData: null,
      navigationStatus: 'idle',
      currentStepIndex: 0,
      error: null,
      isLoading: false,
    }),
}));
