/**
 * @file SkeletonLoader component
 * Animated shimmer skeleton for loading states.
 */

import React, {useEffect, useRef} from 'react';
import {
  Animated,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import {COLORS, RADIUS, SPACING} from '../../constants';

interface SkeletonBoxProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: ViewStyle;
}

/**
 * A single animated shimmer box.
 */
export function SkeletonBox({
  width = '100%',
  height = 16,
  borderRadius = RADIUS.SM,
  style,
}: SkeletonBoxProps) {
  const shimmer = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(shimmer, {
          toValue: 1,
          duration: 900,
          useNativeDriver: false,
        }),
        Animated.timing(shimmer, {
          toValue: 0,
          duration: 900,
          useNativeDriver: false,
        }),
      ]),
    );
    anim.start();
    return () => anim.stop();
  }, [shimmer]);

  const backgroundColor = shimmer.interpolate({
    inputRange: [0, 1],
    outputRange: [COLORS.BG_CARD, COLORS.BG_SURFACE],
  });

  return (
    <Animated.View
      style={[
        {
          width: width as number,
          height,
          borderRadius,
          backgroundColor,
        },
        style,
      ]}
    />
  );
}

/**
 * Skeleton for a search result list item.
 */
export function SearchResultSkeleton() {
  return (
    <View style={styles.searchItem}>
      <SkeletonBox width={36} height={36} borderRadius={RADIUS.FULL} />
      <View style={styles.searchItemContent}>
        <SkeletonBox width="70%" height={14} style={{marginBottom: SPACING.XS}} />
        <SkeletonBox width="90%" height={12} />
      </View>
    </View>
  );
}

/**
 * Skeleton loader for search results list (shows 4 items).
 */
export function SearchListSkeleton() {
  return (
    <View>
      {Array.from({length: 4}).map((_, i) => (
        <SearchResultSkeleton key={i} />
      ))}
    </View>
  );
}

/**
 * Skeleton for the map loading overlay.
 */
export function MapSkeleton() {
  return (
    <View style={styles.mapSkeleton}>
      <SkeletonBox width="100%" height="100%" borderRadius={0} />
    </View>
  );
}

const styles = StyleSheet.create({
  searchItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.MD,
    paddingVertical: SPACING.SM + 4,
    gap: SPACING.SM,
  },
  searchItemContent: {
    flex: 1,
  },
  mapSkeleton: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: COLORS.BG_DARK,
  },
});
