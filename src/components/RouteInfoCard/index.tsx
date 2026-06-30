/**
 * @file RouteInfoCard component
 * Bottom card showing route summary (distance, ETA) with Start Navigation button.
 * Slides up with Animated when route data is available.
 */

import React, {useEffect, useRef} from 'react';
import {
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {useRouteStore} from '../../store/useRouteStore';
import {formatDistance, formatDuration} from '../../utils/geo';
import {COLORS, FONT_SIZES, SPACING, RADIUS} from '../../constants';

interface RouteInfoCardProps {
  onStartNavigation: () => void;
  onDismiss: () => void;
}

/**
 * Animated bottom card displayed after a route is fetched.
 * Shows distance, ETA, and action buttons.
 */
export default function RouteInfoCard({
  onStartNavigation,
  onDismiss,
}: RouteInfoCardProps) {
  const {routeData, isLoading} = useRouteStore();
  const translateY = useRef(new Animated.Value(300)).current;
  const insets = useSafeAreaInsets();

  useEffect(() => {
    if (routeData || isLoading) {
      Animated.spring(translateY, {
        toValue: 0,
        tension: 60,
        friction: 10,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(translateY, {
        toValue: 300,
        duration: 250,
        useNativeDriver: true,
      }).start();
    }
  }, [routeData, isLoading, translateY]);

  if (!routeData && !isLoading) return null;

  return (
    <Animated.View
      style={[
        styles.container,
        {
          paddingBottom: insets.bottom + SPACING.MD,
          transform: [{translateY}],
        },
      ]}>
      {/* Handle bar */}
      <View style={styles.handleBar} />

      {isLoading ? (
        <View style={styles.loadingRow}>
          <Text style={styles.loadingText}>🔄 Calculating route...</Text>
        </View>
      ) : routeData ? (
        <>
          {/* Route summary */}
          <View style={styles.summaryRow}>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryValue}>
                {formatDistance(routeData.totalDistance)}
              </Text>
              <Text style={styles.summaryLabel}>Distance</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.summaryItem}>
              <Text style={styles.summaryValue}>
                {formatDuration(routeData.totalDuration)}
              </Text>
              <Text style={styles.summaryLabel}>Est. Time</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.summaryItem}>
              <Text style={styles.summaryValue}>
                {routeData.steps.length - 1}
              </Text>
              <Text style={styles.summaryLabel}>Turns</Text>
            </View>
          </View>

          {/* Actions */}
          <View style={styles.actions}>
            <TouchableOpacity
              style={styles.dismissButton}
              onPress={onDismiss}
              activeOpacity={0.7}>
              <Text style={styles.dismissButtonText}>✕</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.startButton}
              onPress={onStartNavigation}
              activeOpacity={0.85}>
              <Text style={styles.startButtonIcon}>🧭</Text>
              <Text style={styles.startButtonText}>Start Navigation</Text>
            </TouchableOpacity>
          </View>
        </>
      ) : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.BG_CARD,
    borderTopLeftRadius: RADIUS.XL,
    borderTopRightRadius: RADIUS.XL,
    paddingHorizontal: SPACING.LG,
    paddingTop: SPACING.SM,
    borderTopWidth: 1,
    borderColor: COLORS.BORDER,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: -4},
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 16,
  },
  handleBar: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.BORDER,
    alignSelf: 'center',
    marginBottom: SPACING.MD,
  },
  loadingRow: {
    alignItems: 'center',
    paddingVertical: SPACING.LG,
  },
  loadingText: {
    fontSize: FONT_SIZES.MD,
    color: COLORS.TEXT_SECONDARY,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    marginBottom: SPACING.LG,
    backgroundColor: COLORS.BG_SURFACE,
    borderRadius: RADIUS.MD,
    paddingVertical: SPACING.MD,
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
  },
  summaryValue: {
    fontSize: FONT_SIZES.XL,
    fontWeight: '700',
    color: COLORS.TEXT_PRIMARY,
    marginBottom: 2,
  },
  summaryLabel: {
    fontSize: FONT_SIZES.XS,
    color: COLORS.TEXT_MUTED,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  divider: {
    width: 1,
    height: 36,
    backgroundColor: COLORS.BORDER,
  },
  actions: {
    flexDirection: 'row',
    gap: SPACING.SM,
    marginBottom: SPACING.SM,
  },
  dismissButton: {
    width: 48,
    height: 52,
    borderRadius: RADIUS.MD,
    backgroundColor: COLORS.BG_SURFACE,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.BORDER,
  },
  dismissButtonText: {
    fontSize: FONT_SIZES.MD,
    color: COLORS.TEXT_SECONDARY,
    fontWeight: '600',
  },
  startButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.PRIMARY,
    borderRadius: RADIUS.MD,
    paddingVertical: SPACING.MD,
    gap: SPACING.SM,
    shadowColor: COLORS.PRIMARY,
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 6,
  },
  startButtonIcon: {
    fontSize: 18,
  },
  startButtonText: {
    fontSize: FONT_SIZES.MD,
    fontWeight: '700',
    color: COLORS.TEXT_PRIMARY,
  },
});
