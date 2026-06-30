/**
 * @file Network connectivity utility
 */

import NetInfo from '@react-native-community/netinfo';

/**
 * Returns the current network connectivity status.
 * @returns true if connected, false if offline
 */
export async function isConnected(): Promise<boolean> {
  const state = await NetInfo.fetch();
  return state.isConnected === true && state.isInternetReachable !== false;
}

/**
 * Subscribes to network state changes and calls the callback.
 * @param callback - Called with boolean connected status
 * @returns Unsubscribe function
 */
export function subscribeToNetworkChanges(
  callback: (connected: boolean) => void,
): () => void {
  return NetInfo.addEventListener(state => {
    callback(state.isConnected === true && state.isInternetReachable !== false);
  });
}
