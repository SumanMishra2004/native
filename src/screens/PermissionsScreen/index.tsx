/**
 * @file PermissionsScreen
 * Requests foreground location permission with pre-rationale explanation.
 * Handles granted / denied / blocked states with appropriate UX.
 */

import React, {useEffect, useRef, useState} from 'react';
import {
  Animated,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {useAppStore} from '../../store/useAppStore';
import {useLocation} from '../../hooks/useLocation';
import {setStorageItem} from '../../utils/storage';
import {STORAGE_KEYS, COLORS, FONT_SIZES, SPACING, RADIUS} from '../../constants';
import type {PermissionsNavProp} from '../../navigation/types';

type ScreenPhase = 'rationale' | 'requesting' | 'granted' | 'denied' | 'blocked';

export default function PermissionsScreen() {
  const navigation = useNavigation<PermissionsNavProp>();
  const {requestPermission, checkPermission, openLocationSettings} =
    useLocation();
  const {setHasOnboarded} = useAppStore();
  const [phase, setPhase] = useState<ScreenPhase>('rationale');

  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    StatusBar.setBarStyle('light-content');
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 60,
        friction: 8,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
    ]).start();

    // Check if permission was already granted (e.g. returning user)
    checkPermission().then(status => {
      if (status === 'granted') {
        completeOnboarding();
      }
    });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const completeOnboarding = async () => {
    setPhase('granted');
    setHasOnboarded(true);
    await setStorageItem(STORAGE_KEYS.HAS_ONBOARDED, true);
    // Navigation to AppStack is handled automatically by RootNavigator
    // as hasOnboarded becomes true in the store
  };

  const handleRequestPermission = async () => {
    setPhase('requesting');
    const status = await requestPermission();

    if (status === 'granted') {
      await completeOnboarding();
    } else if (status === 'denied') {
      setPhase('denied');
    } else {
      setPhase('blocked');
    }
  };

  const PHASE_CONFIG: Record<
    ScreenPhase,
    {
      icon: string;
      title: string;
      description: string;
      primaryLabel: string;
      primaryColor: string;
      secondaryLabel?: string;
      onPrimary: () => void;
      onSecondary?: () => void;
    }
  > = {
    rationale: {
      icon: '📍',
      title: 'Enable Location Access',
      description:
        'NaviOnboard needs your location to show you on the map, provide accurate search results nearby, and give you turn-by-turn navigation.\n\nWe only access location while the app is open and never in the background.',
      primaryLabel: 'Allow Location',
      primaryColor: COLORS.PRIMARY,
      secondaryLabel: 'Skip for now',
      onPrimary: handleRequestPermission,
      onSecondary: completeOnboarding,
    },
    requesting: {
      icon: '⏳',
      title: 'Requesting Access...',
      description: 'Please accept the system permission prompt.',
      primaryLabel: 'Waiting...',
      primaryColor: COLORS.TEXT_MUTED,
      onPrimary: () => {},
    },
    granted: {
      icon: '✅',
      title: 'Location Enabled!',
      description: "You're all set. Entering the app now...",
      primaryLabel: 'Continue',
      primaryColor: COLORS.SUCCESS,
      onPrimary: completeOnboarding,
    },
    denied: {
      icon: '❌',
      title: 'Permission Denied',
      description:
        "Location access was denied. You can still use the app with limited functionality — search may be less accurate and navigation requires a location.",
      primaryLabel: 'Try Again',
      primaryColor: COLORS.WARNING,
      secondaryLabel: 'Continue Without Location',
      onPrimary: handleRequestPermission,
      onSecondary: completeOnboarding,
    },
    blocked: {
      icon: '🚫',
      title: 'Location Blocked',
      description:
        'Location access is blocked in your device settings. Please open Settings, find NaviOnboard, and enable Location access.',
      primaryLabel: 'Open Settings',
      primaryColor: COLORS.ERROR,
      secondaryLabel: 'Continue Without Location',
      onPrimary: openLocationSettings,
      onSecondary: completeOnboarding,
    },
  };

  const config = PHASE_CONFIG[phase];

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.BG_DARK} />

      {/* Background decoration */}
      <View style={styles.bgCircle} />

      <Animated.View
        style={[
          styles.card,
          {
            opacity: opacityAnim,
            transform: [{scale: scaleAnim}],
          },
        ]}>
        {/* Icon */}
        <View style={[styles.iconBox, {borderColor: config.primaryColor + '44'}]}>
          <Text style={styles.icon}>{config.icon}</Text>
        </View>

        {/* Text */}
        <Text style={styles.title}>{config.title}</Text>
        <Text style={styles.description}>{config.description}</Text>

        {/* Permission features list (only on rationale screen) */}
        {phase === 'rationale' && (
          <View style={styles.featureList}>
            {[
              {icon: '🗺️', text: 'Show your position on the map'},
              {icon: '🔍', text: 'Nearby place search results'},
              {icon: '🧭', text: 'Turn-by-turn navigation'},
            ].map(({icon, text}) => (
              <View key={text} style={styles.featureRow}>
                <Text style={styles.featureIcon}>{icon}</Text>
                <Text style={styles.featureText}>{text}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Primary action */}
        <TouchableOpacity
          style={[
            styles.primaryButton,
            {backgroundColor: config.primaryColor},
            phase === 'requesting' && styles.disabledButton,
          ]}
          onPress={config.onPrimary}
          disabled={phase === 'requesting'}
          activeOpacity={0.85}>
          <Text style={styles.primaryButtonText}>{config.primaryLabel}</Text>
        </TouchableOpacity>

        {/* Secondary action */}
        {config.secondaryLabel && config.onSecondary && (
          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={config.onSecondary}
            activeOpacity={0.7}>
            <Text style={styles.secondaryButtonText}>
              {config.secondaryLabel}
            </Text>
          </TouchableOpacity>
        )}
      </Animated.View>

      <Text style={styles.privacyNote}>
        🔒 Your location data stays on your device and is never shared.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.BG_DARK,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.LG,
  },
  bgCircle: {
    position: 'absolute',
    width: 400,
    height: 400,
    borderRadius: 200,
    backgroundColor: COLORS.PRIMARY,
    opacity: 0.05,
    top: -80,
    right: -80,
  },
  card: {
    width: '100%',
    backgroundColor: COLORS.BG_CARD,
    borderRadius: RADIUS.XL,
    padding: SPACING.XL,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
    alignItems: 'center',
  },
  iconBox: {
    width: 100,
    height: 100,
    borderRadius: 28,
    backgroundColor: COLORS.BG_SURFACE,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.LG,
    borderWidth: 1.5,
  },
  icon: {
    fontSize: 48,
  },
  title: {
    fontSize: FONT_SIZES.XXL,
    fontWeight: '700',
    color: COLORS.TEXT_PRIMARY,
    textAlign: 'center',
    marginBottom: SPACING.SM,
  },
  description: {
    fontSize: FONT_SIZES.SM,
    color: COLORS.TEXT_SECONDARY,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: SPACING.LG,
  },
  featureList: {
    width: '100%',
    gap: SPACING.SM,
    marginBottom: SPACING.LG,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.BG_SURFACE,
    borderRadius: RADIUS.MD,
    paddingHorizontal: SPACING.MD,
    paddingVertical: SPACING.SM,
    gap: SPACING.SM,
  },
  featureIcon: {
    fontSize: 18,
  },
  featureText: {
    fontSize: FONT_SIZES.SM,
    color: COLORS.TEXT_SECONDARY,
    flex: 1,
  },
  primaryButton: {
    width: '100%',
    paddingVertical: SPACING.MD,
    borderRadius: RADIUS.LG,
    alignItems: 'center',
    marginBottom: SPACING.SM,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  disabledButton: {
    opacity: 0.5,
  },
  primaryButtonText: {
    fontSize: FONT_SIZES.MD,
    fontWeight: '700',
    color: COLORS.TEXT_PRIMARY,
  },
  secondaryButton: {
    paddingVertical: SPACING.SM,
    paddingHorizontal: SPACING.MD,
  },
  secondaryButtonText: {
    fontSize: FONT_SIZES.SM,
    color: COLORS.TEXT_MUTED,
    fontWeight: '500',
  },
  privacyNote: {
    marginTop: SPACING.LG,
    fontSize: FONT_SIZES.XS,
    color: COLORS.TEXT_MUTED,
    textAlign: 'center',
  },
});
