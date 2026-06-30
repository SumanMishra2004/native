/**
 * @file App.tsx — Root application entry point
 *
 * Initializes the Mappls SDK, subscribes to network changes,
 * and renders the root navigator wrapped in ErrorBoundary and
 * safe area provider.
 */

import React, {useEffect} from 'react';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {ErrorBoundary} from './src/components/ErrorBoundary';
import RootNavigator from './src/navigation/RootNavigator';
import {useNetworkStatus} from './src/hooks/useNetworkStatus';
import {initSDK} from './src/services/mapplsService';

/**
 * Inner component so hooks can run inside providers.
 */
function AppInner() {
  // Subscribe to network changes and update app store
  useNetworkStatus();

  useEffect(() => {
    // Initialize Mappls SDK on startup
    initSDK().catch(err =>
      console.warn('[App] Mappls SDK init error:', err),
    );
  }, []);

  return <RootNavigator />;
}

/**
 * Root app component.
 */
export default function App() {
  return (
    <ErrorBoundary>
      <GestureHandlerRootView style={{flex: 1}}>
        <SafeAreaProvider>
          <AppInner />
        </SafeAreaProvider>
      </GestureHandlerRootView>
    </ErrorBoundary>
  );
}
