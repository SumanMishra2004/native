/**
 * @file useNetworkStatus hook
 * Subscribes to network changes and keeps useAppStore.isOffline in sync.
 */

import {useEffect} from 'react';
import {subscribeToNetworkChanges} from '../utils/network';
import {useAppStore} from '../store/useAppStore';

/**
 * Subscribe to network connectivity changes.
 * Sets `isOffline` in the app store when connectivity changes.
 * Should be called once at the root component level (App.tsx).
 */
export function useNetworkStatus(): void {
  const setOffline = useAppStore(s => s.setOffline);

  useEffect(() => {
    const unsubscribe = subscribeToNetworkChanges(connected => {
      setOffline(!connected);
    });

    return unsubscribe;
  }, [setOffline]);
}
