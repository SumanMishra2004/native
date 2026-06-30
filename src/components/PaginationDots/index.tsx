/**
 * @file PaginationDots component
 * Animated pagination indicator for the onboarding carousel.
 */

import React from 'react';
import {StyleSheet, View, Animated} from 'react-native';
import {COLORS, SPACING} from '../../constants';

interface PaginationDotsProps {
  count: number;
  activeIndex: number;
  /** Scrolled offset (0 to count-1) as Animated.Value for interpolation */
  scrollX?: Animated.Value;
  dotSize?: number;
  accentColor?: string;
}

/**
 * Renders animated expanding dots for carousel pagination.
 */
export default function PaginationDots({
  count,
  activeIndex,
  scrollX,
  dotSize = 8,
  accentColor = COLORS.PRIMARY,
}: PaginationDotsProps) {
  return (
    <View style={styles.container}>
      {Array.from({length: count}).map((_, i) => {
        if (scrollX) {
          // Interpolated animated dots (requires scrollX Animated.Value)
          const inputRange = [
            (i - 1) * 1,
            i * 1,
            (i + 1) * 1,
          ];
          const width = scrollX.interpolate({
            inputRange,
            outputRange: [dotSize, dotSize * 2.5, dotSize],
            extrapolate: 'clamp',
          });
          const opacity = scrollX.interpolate({
            inputRange,
            outputRange: [0.4, 1, 0.4],
            extrapolate: 'clamp',
          });
          return (
            <Animated.View
              key={i}
              style={[
                styles.dot,
                {
                  width,
                  height: dotSize,
                  borderRadius: dotSize / 2,
                  backgroundColor: accentColor,
                  opacity,
                },
              ]}
            />
          );
        }

        // Static fallback
        const isActive = i === activeIndex;
        return (
          <View
            key={i}
            style={[
              styles.dot,
              {
                width: isActive ? dotSize * 2.5 : dotSize,
                height: dotSize,
                borderRadius: dotSize / 2,
                backgroundColor: accentColor,
                opacity: isActive ? 1 : 0.35,
              },
            ]}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.XS,
  },
  dot: {
    backgroundColor: COLORS.PRIMARY,
  },
});
