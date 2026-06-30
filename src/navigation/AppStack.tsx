/**
 * @file App navigator stack (post-onboarding)
 * Map → TurnByTurn
 */

import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {AppStackParamList} from './types';
import MapScreen from '../screens/MapScreen';
import TurnByTurnScreen from '../screens/TurnByTurnScreen';

const Stack = createNativeStackNavigator<AppStackParamList>();

export default function AppStack() {
  return (
    <Stack.Navigator
      initialRouteName="Map"
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_bottom',
        contentStyle: {backgroundColor: '#0D0D1A'},
      }}>
      <Stack.Screen name="Map" component={MapScreen} />
      <Stack.Screen
        name="TurnByTurn"
        component={TurnByTurnScreen}
        options={{animation: 'slide_from_bottom'}}
      />
    </Stack.Navigator>
  );
}
