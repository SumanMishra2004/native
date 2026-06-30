/**
 * @file TurnByTurnScreen
 * Step-by-step navigation instructions with highlighted current step,
 * live location sync, rerouting/error state, and End Navigation button.
 */

import React, {useCallback, useEffect, useRef} from 'react';
import {
  Animated,
  FlatList,
  ListRenderItemInfo,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {useNavigation} from '@react-navigation/native';
import {useRouteStore} from '../../store/useRouteStore';
import {useLocationStore} from '../../store/useLocationStore';
import {formatDistance, formatDuration, getTurnIcon} from '../../utils/geo';
import {
  COLORS,
  FONT_SIZES,
  SPACING,
  RADIUS,
} from '../../constants';
import EmptyState from '../../components/EmptyState';
import type {RouteStep} from '../../types';
import type {TurnByTurnNavProp} from '../../navigation/types';

function StepItem({
  step,
  isActive,
  isCompleted,
}: {
  step: RouteStep;
  isActive: boolean;
  isCompleted: boolean;
}) {
  const scale = useRef(new Animated.Value(isActive ? 1 : 0.97)).current;

  useEffect(() => {
    Animated.spring(scale, {
      toValue: isActive ? 1 : 0.97,
      tension: 70,
      friction: 8,
      useNativeDriver: true,
    }).start();
  }, [isActive, scale]);

  return (
    <Animated.View
      style={[
        styles.stepCard,
        isActive && styles.stepCardActive,
        isCompleted && styles.stepCardCompleted,
        {transform: [{scale}]},
      ]}>
      {/* Step connector line */}
      {step.index > 0 && <View style={styles.connectorLine} />}

      <View style={styles.stepContent}>
        {/* Turn icon */}
        <View
          style={[
            styles.turnIconContainer,
            isActive && styles.turnIconActive,
            isCompleted && styles.turnIconCompleted,
          ]}>
          <Text style={styles.turnIcon}>{getTurnIcon(step.turnType)}</Text>
        </View>

        {/* Step info */}
        <View style={styles.stepInfo}>
          <Text
            style={[
              styles.stepInstruction,
              isActive && styles.stepInstructionActive,
              isCompleted && styles.stepInstructionCompleted,
            ]}
            numberOfLines={2}>
            {step.instruction}
          </Text>
          {step.streetName ? (
            <Text style={styles.stepStreetName}>{step.streetName}</Text>
          ) : null}
        </View>

        {/* Distance */}
        {step.distance > 0 && (
          <View style={styles.stepDistance}>
            <Text
              style={[
                styles.stepDistanceValue,
                isActive && styles.stepDistanceActive,
              ]}>
              {formatDistance(step.distance)}
            </Text>
          </View>
        )}
      </View>
    </Animated.View>
  );
}

export default function TurnByTurnScreen() {
  const navigation = useNavigation<TurnByTurnNavProp>();
  const insets = useSafeAreaInsets();
  const {routeData, currentStepIndex, navigationStatus, clearRoute, setNavigationStatus} =
    useRouteStore();
  const {currentLocation} = useLocationStore();
  const listRef = useRef<FlatList<RouteStep>>(null);

  // Auto-scroll to active step
  useEffect(() => {
    if (routeData && currentStepIndex < routeData.steps.length) {
      listRef.current?.scrollToIndex({
        index: currentStepIndex,
        animated: true,
        viewPosition: 0.2,
      });
    }
  }, [currentStepIndex, routeData]);

  // Set navigating status on mount
  useEffect(() => {
    setNavigationStatus('navigating');
    return () => {
      // When leaving, status goes back to idle in clearRoute
    };
  }, [setNavigationStatus]);

  // TODO: In production, compare currentLocation to step endpoints to
  // automatically advance currentStepIndex and detect rerouting needs

  const handleEndNavigation = useCallback(() => {
    clearRoute();
    navigation.goBack();
  }, [clearRoute, navigation]);

  const renderStep = useCallback(
    ({item}: ListRenderItemInfo<RouteStep>) => (
      <StepItem
        step={item}
        isActive={item.index === currentStepIndex}
        isCompleted={item.index < currentStepIndex}
      />
    ),
    [currentStepIndex],
  );

  if (!routeData) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="light-content" />
        <EmptyState
          icon="🧭"
          title="No active route"
          description="Return to the map to search for a destination."
          actionLabel="Go Back"
          onAction={() => navigation.goBack()}
          style={styles.emptyState}
        />
      </View>
    );
  }

  const activeStep = routeData.steps[currentStepIndex];
  const remainingSteps = routeData.steps.slice(currentStepIndex);
  const remainingDistance = remainingSteps.reduce(
    (acc, s) => acc + s.distance,
    0,
  );
  const remainingDuration = remainingSteps.reduce(
    (acc, s) => acc + s.duration,
    0,
  );

  return (
    <View style={[styles.container, {paddingTop: insets.top}]}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.BG_DARK} />

      {/* Header: current step highlight */}
      <View style={styles.header}>
        <View style={styles.currentStepBanner}>
          <View style={styles.currentTurnBubble}>
            <Text style={styles.currentTurnIcon}>
              {activeStep ? getTurnIcon(activeStep.turnType) : '🧭'}
            </Text>
          </View>
          <View style={styles.currentStepText}>
            <Text style={styles.currentStepInstruction} numberOfLines={2}>
              {activeStep?.instruction ?? 'Calculating...'}
            </Text>
            {activeStep?.streetName ? (
              <Text style={styles.currentStepStreet}>
                on {activeStep.streetName}
              </Text>
            ) : null}
          </View>
          {activeStep && activeStep.distance > 0 && (
            <View style={styles.currentDistance}>
              <Text style={styles.currentDistanceValue}>
                {formatDistance(activeStep.distance)}
              </Text>
            </View>
          )}
        </View>

        {/* Progress summary */}
        <View style={styles.progressBar}>
          <View style={styles.progressRow}>
            <Text style={styles.progressLabel}>Remaining</Text>
            <Text style={styles.progressValue}>
              {formatDistance(remainingDistance)} · {formatDuration(remainingDuration)}
            </Text>
          </View>
          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${Math.max(
                    5,
                    (currentStepIndex / (routeData.steps.length - 1)) * 100,
                  )}%`,
                },
              ]}
            />
          </View>
          <Text style={styles.progressSteps}>
            Step {currentStepIndex + 1} of {routeData.steps.length}
          </Text>
        </View>
      </View>

      {/* Step list */}
      <FlatList
        ref={listRef}
        data={routeData.steps}
        renderItem={renderStep}
        keyExtractor={item => `step-${item.index}`}
        style={styles.stepList}
        contentContainerStyle={styles.stepListContent}
        showsVerticalScrollIndicator={false}
        onScrollToIndexFailed={() => {
          // Fallback: scroll to beginning
          listRef.current?.scrollToOffset({offset: 0, animated: true});
        }}
      />

      {/* Footer */}
      <View style={[styles.footer, {paddingBottom: insets.bottom + SPACING.SM}]}>
        {navigationStatus === 'rerouting' && (
          <View style={styles.reroutingBanner}>
            <Text style={styles.reroutingText}>🔄 Recalculating route...</Text>
          </View>
        )}

        {/* Current location display */}
        {currentLocation && (
          <Text style={styles.gpsStatus}>
            📡 GPS Active · {currentLocation.latitude.toFixed(5)}, {currentLocation.longitude.toFixed(5)}
          </Text>
        )}

        <TouchableOpacity
          style={styles.endButton}
          onPress={handleEndNavigation}
          activeOpacity={0.85}
          accessibilityLabel="End navigation">
          <Text style={styles.endButtonIcon}>⏹</Text>
          <Text style={styles.endButtonText}>End Navigation</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.BG_DARK,
  },
  emptyState: {
    flex: 1,
  },
  header: {
    backgroundColor: COLORS.BG_CARD,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.BORDER,
    paddingBottom: SPACING.MD,
  },
  currentStepBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.MD,
    paddingTop: SPACING.MD,
    paddingBottom: SPACING.SM,
    gap: SPACING.SM,
    backgroundColor: COLORS.PRIMARY + '1A',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.PRIMARY + '33',
  },
  currentTurnBubble: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: COLORS.PRIMARY,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  currentTurnIcon: {
    fontSize: 26,
  },
  currentStepText: {
    flex: 1,
  },
  currentStepInstruction: {
    fontSize: FONT_SIZES.MD,
    fontWeight: '700',
    color: COLORS.TEXT_PRIMARY,
    lineHeight: 22,
  },
  currentStepStreet: {
    fontSize: FONT_SIZES.SM,
    color: COLORS.PRIMARY,
    marginTop: 2,
  },
  currentDistance: {
    alignItems: 'flex-end',
    flexShrink: 0,
  },
  currentDistanceValue: {
    fontSize: FONT_SIZES.LG,
    fontWeight: '700',
    color: COLORS.PRIMARY,
  },
  progressBar: {
    paddingHorizontal: SPACING.MD,
    paddingTop: SPACING.SM,
  },
  progressRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.XS,
  },
  progressLabel: {
    fontSize: FONT_SIZES.XS,
    color: COLORS.TEXT_MUTED,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  progressValue: {
    fontSize: FONT_SIZES.XS,
    color: COLORS.TEXT_SECONDARY,
    fontWeight: '600',
  },
  progressTrack: {
    height: 4,
    backgroundColor: COLORS.BG_SURFACE,
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: SPACING.XS,
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.PRIMARY,
    borderRadius: 2,
  },
  progressSteps: {
    fontSize: FONT_SIZES.XS,
    color: COLORS.TEXT_MUTED,
    textAlign: 'right',
  },
  stepList: {
    flex: 1,
  },
  stepListContent: {
    paddingHorizontal: SPACING.MD,
    paddingTop: SPACING.MD,
    paddingBottom: SPACING.XL,
  },
  stepCard: {
    marginBottom: SPACING.SM,
    opacity: 0.7,
  },
  stepCardActive: {
    opacity: 1,
  },
  stepCardCompleted: {
    opacity: 0.4,
  },
  connectorLine: {
    width: 2,
    height: 16,
    backgroundColor: COLORS.BORDER,
    marginLeft: 20,
    marginBottom: -4,
  },
  stepContent: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.BG_CARD,
    borderRadius: RADIUS.MD,
    padding: SPACING.SM,
    gap: SPACING.SM,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
  },
  turnIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: COLORS.BG_SURFACE,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  turnIconActive: {
    backgroundColor: COLORS.PRIMARY + '33',
    borderWidth: 1.5,
    borderColor: COLORS.PRIMARY,
  },
  turnIconCompleted: {
    backgroundColor: COLORS.SUCCESS + '22',
  },
  turnIcon: {
    fontSize: 22,
  },
  stepInfo: {
    flex: 1,
  },
  stepInstruction: {
    fontSize: FONT_SIZES.SM,
    fontWeight: '600',
    color: COLORS.TEXT_SECONDARY,
    lineHeight: 18,
  },
  stepInstructionActive: {
    color: COLORS.TEXT_PRIMARY,
    fontSize: FONT_SIZES.MD,
  },
  stepInstructionCompleted: {
    color: COLORS.TEXT_MUTED,
    textDecorationLine: 'line-through',
  },
  stepStreetName: {
    fontSize: FONT_SIZES.XS,
    color: COLORS.TEXT_MUTED,
    marginTop: 2,
  },
  stepDistance: {
    alignItems: 'flex-end',
    flexShrink: 0,
  },
  stepDistanceValue: {
    fontSize: FONT_SIZES.XS + 1,
    color: COLORS.TEXT_MUTED,
    fontWeight: '500',
  },
  stepDistanceActive: {
    color: COLORS.PRIMARY,
    fontSize: FONT_SIZES.SM,
    fontWeight: '700',
  },
  footer: {
    backgroundColor: COLORS.BG_CARD,
    paddingHorizontal: SPACING.MD,
    paddingTop: SPACING.MD,
    borderTopWidth: 1,
    borderTopColor: COLORS.BORDER,
    gap: SPACING.SM,
  },
  reroutingBanner: {
    backgroundColor: COLORS.WARNING + '22',
    borderRadius: RADIUS.SM,
    paddingHorizontal: SPACING.MD,
    paddingVertical: SPACING.XS,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.WARNING + '44',
  },
  reroutingText: {
    fontSize: FONT_SIZES.SM,
    color: COLORS.WARNING,
    fontWeight: '600',
  },
  gpsStatus: {
    fontSize: FONT_SIZES.XS,
    color: COLORS.TEXT_MUTED,
    textAlign: 'center',
  },
  endButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.ERROR,
    borderRadius: RADIUS.LG,
    paddingVertical: SPACING.MD,
    gap: SPACING.SM,
    shadowColor: COLORS.ERROR,
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 6,
  },
  endButtonIcon: {
    fontSize: 16,
  },
  endButtonText: {
    fontSize: FONT_SIZES.MD,
    fontWeight: '700',
    color: COLORS.TEXT_PRIMARY,
  },
});
