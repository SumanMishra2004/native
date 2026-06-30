/**
 * @file Navigation type definitions
 */

import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {RouteProp} from '@react-navigation/native';

// ─── Onboarding Stack ─────────────────────────────────────────────────────────

export type OnboardingStackParamList = {
  Welcome: undefined;
  OnboardingCarousel: undefined;
  Permissions: undefined;
};

export type WelcomeScreenNavProp = NativeStackNavigationProp<
  OnboardingStackParamList,
  'Welcome'
>;
export type OnboardingCarouselNavProp = NativeStackNavigationProp<
  OnboardingStackParamList,
  'OnboardingCarousel'
>;
export type PermissionsNavProp = NativeStackNavigationProp<
  OnboardingStackParamList,
  'Permissions'
>;

// ─── App Stack ────────────────────────────────────────────────────────────────

export type AppStackParamList = {
  Map: undefined;
  TurnByTurn: undefined;
};

export type MapScreenNavProp = NativeStackNavigationProp<
  AppStackParamList,
  'Map'
>;
export type TurnByTurnNavProp = NativeStackNavigationProp<
  AppStackParamList,
  'TurnByTurn'
>;
export type TurnByTurnRouteProp = RouteProp<AppStackParamList, 'TurnByTurn'>;

// ─── Root Navigator ───────────────────────────────────────────────────────────

export type RootStackParamList = {
  Onboarding: undefined;
  App: undefined;
};
