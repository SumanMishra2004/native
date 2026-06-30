/**
 * @file OfflineBadge component
 * Displays a small banner when the app has no network connectivity.
 */

import React, {useEffect, useRef} from 'react';
import {Animated, StyleSheet, Text} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {useAppStore} from '../../store/useAppStore';
import {COLORS, FONT_SIZES, SPACING} from '../../constants';

/**
 * Animated offline badge — slides in from top when offline,
 * slides back out when connectivity is restored.
 */
export default function OfflineBadge() {
  const isOffline = useAppStore(s => s.isOffline);
  const translateY = useRef(new Animated.Value(-50)).current;
  const insets = useSafeAreaInsets();

  useEffect(() => {
    Animated.timing(translateY, {
      toValue: isOffline ? 0 : -50,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [isOffline, translateY]);

  return (
    <Animated.View
      style={[
        styles.container,
        {
          top: insets.top,
          transform: [{translateY}],
        },
      ]}
      pointerEvents="none">
      <Text style={styles.icon}>📡</Text>
      <Text style={styles.text}>You are offline — showing cached data</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 0,
    right: 0,
    zIndex: 9998,
    backgroundColor: COLORS.WARNING,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.XS + 2,
    paddingHorizontal: SPACING.MD,
    gap: SPACING.XS,
  },
  icon: {
    fontSize: 12,
  },
  text: {
    fontSize: FONT_SIZES.XS,
    color: COLORS.TEXT_INVERSE,
    fontWeight: '600',
  },
});
