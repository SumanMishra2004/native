/**
 * @file Root navigator
 * Conditionally renders OnboardingStack or AppStack based on onboarding status.
 * Reads `hasOnboarded` from AsyncStorage on startup, then uses the Zustand store.
 */

import React, {useEffect} from 'react';
import {View, ActivityIndicator, StyleSheet} from 'react-native';
import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {useAppStore} from '../store/useAppStore';
import {getStorageItem} from '../utils/storage';
import {STORAGE_KEYS, COLORS} from '../constants';
import OnboardingStack from './OnboardingStack';
import AppStack from './AppStack';
import {RootStackParamList} from './types';

const Root = createNativeStackNavigator<RootStackParamList>();

/**
 * Root navigator — determines whether to show onboarding or the main app.
 * On first launch, shows OnboardingStack. On subsequent launches (hasOnboarded=true),
 * jumps directly to AppStack.
 */
export default function RootNavigator() {
  const {hasOnboarded, isInitialized, setHasOnboarded, setInitialized} =
    useAppStore();

  useEffect(() => {
    async function bootstrap() {
      try {
        const stored = await getStorageItem<boolean>(
          STORAGE_KEYS.HAS_ONBOARDED,
        );
        if (stored === true) {
          setHasOnboarded(true);
        }
      } finally {
        setInitialized(true);
      }
    }
    bootstrap();
  }, [setHasOnboarded, setInitialized]);

  if (!isInitialized) {
    return (
      <View style={styles.splash}>
        <ActivityIndicator size="large" color={COLORS.PRIMARY} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Root.Navigator screenOptions={{headerShown: false}}>
        {hasOnboarded ? (
          <Root.Screen name="App" component={AppStack} />
        ) : (
          <Root.Screen name="Onboarding" component={OnboardingStack} />
        )}
      </Root.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    backgroundColor: COLORS.BG_DARK,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
