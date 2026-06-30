/**
 * @file WelcomeScreen
 * First screen of the onboarding flow.
 * Shows app logo, tagline, and a "Get Started" button.
 */

import React, {useEffect, useRef} from 'react';
import {
  Animated,
  Dimensions,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  StatusBar,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import type {WelcomeScreenNavProp} from '../../navigation/types';
import {COLORS, FONT_SIZES, SPACING, RADIUS} from '../../constants';

const {width, height} = Dimensions.get('window');

export default function WelcomeScreen() {
  const navigation = useNavigation<WelcomeScreenNavProp>();

  // Entrance animations
  const logoScale = useRef(new Animated.Value(0.3)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const textSlide = useRef(new Animated.Value(30)).current;
  const textOpacity = useRef(new Animated.Value(0)).current;
  const buttonSlide = useRef(new Animated.Value(40)).current;
  const buttonOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    StatusBar.setBarStyle('light-content');

    Animated.sequence([
      // Logo springs in
      Animated.parallel([
        Animated.spring(logoScale, {
          toValue: 1,
          tension: 60,
          friction: 8,
          useNativeDriver: true,
        }),
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
      ]),
      // Text fades + slides up
      Animated.parallel([
        Animated.timing(textOpacity, {
          toValue: 1,
          duration: 350,
          useNativeDriver: true,
        }),
        Animated.timing(textSlide, {
          toValue: 0,
          duration: 350,
          useNativeDriver: true,
        }),
      ]),
      // Button fades in
      Animated.parallel([
        Animated.timing(buttonOpacity, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(buttonSlide, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
      ]),
    ]).start();
  }, [logoScale, logoOpacity, textSlide, textOpacity, buttonSlide, buttonOpacity]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.BG_DARK} />

      {/* Decorative background circles */}
      <View style={styles.circle1} />
      <View style={styles.circle2} />
      <View style={styles.circle3} />

      <View style={styles.content}>
        {/* Logo */}
        <Animated.View
          style={[
            styles.logoContainer,
            {
              opacity: logoOpacity,
              transform: [{scale: logoScale}],
            },
          ]}>
          <Text style={styles.logoEmoji}>🧭</Text>
          <View style={styles.logoBadge}>
            <Text style={styles.logoBadgeText}>BETA</Text>
          </View>
        </Animated.View>

        {/* App name + tagline */}
        <Animated.View
          style={[
            styles.textBlock,
            {
              opacity: textOpacity,
              transform: [{translateY: textSlide}],
            },
          ]}>
          <Text style={styles.appName}>NaviOnboard</Text>
          <Text style={styles.tagline}>
            Explore India with live maps,{'\n'}smart search, and turn-by-turn navigation
          </Text>

          {/* Feature pills */}
          <View style={styles.pills}>
            {['🗺️ Live Maps', '🔍 Smart Search', '🧭 Navigation'].map(
              label => (
                <View key={label} style={styles.pill}>
                  <Text style={styles.pillText}>{label}</Text>
                </View>
              ),
            )}
          </View>
        </Animated.View>
      </View>

      {/* Get Started button */}
      <Animated.View
        style={[
          styles.buttonContainer,
          {
            opacity: buttonOpacity,
            transform: [{translateY: buttonSlide}],
          },
        ]}>
        <TouchableOpacity
          style={styles.getStartedButton}
          onPress={() => navigation.navigate('OnboardingCarousel')}
          activeOpacity={0.85}>
          <Text style={styles.getStartedText}>Get Started</Text>
          <Text style={styles.getStartedArrow}>→</Text>
        </TouchableOpacity>

        <Text style={styles.disclaimer}>
          Powered by Mappls (MapmyIndia) SDK
        </Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.BG_DARK,
    justifyContent: 'space-between',
    paddingBottom: SPACING.XL,
  },
  // Background decorations
  circle1: {
    position: 'absolute',
    width: 380,
    height: 380,
    borderRadius: 190,
    backgroundColor: COLORS.PRIMARY,
    opacity: 0.06,
    top: -100,
    right: -100,
  },
  circle2: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: COLORS.SECONDARY,
    opacity: 0.05,
    bottom: 80,
    left: -80,
  },
  circle3: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: COLORS.ACCENT,
    opacity: 0.04,
    top: height * 0.4,
    right: -40,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.XL,
    paddingTop: SPACING.XXL,
  },
  logoContainer: {
    width: 120,
    height: 120,
    borderRadius: 30,
    backgroundColor: COLORS.BG_CARD,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.XL,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
    shadowColor: COLORS.PRIMARY,
    shadowOffset: {width: 0, height: 0},
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 8,
  },
  logoEmoji: {
    fontSize: 56,
  },
  logoBadge: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: COLORS.PRIMARY,
    paddingHorizontal: SPACING.XS,
    paddingVertical: 2,
    borderRadius: RADIUS.SM,
  },
  logoBadgeText: {
    fontSize: 9,
    fontWeight: '700',
    color: COLORS.TEXT_PRIMARY,
    letterSpacing: 0.5,
  },
  textBlock: {
    alignItems: 'center',
  },
  appName: {
    fontSize: FONT_SIZES.XXXL + 4,
    fontWeight: '800',
    color: COLORS.TEXT_PRIMARY,
    letterSpacing: -1,
    marginBottom: SPACING.SM,
  },
  tagline: {
    fontSize: FONT_SIZES.MD,
    color: COLORS.TEXT_SECONDARY,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: SPACING.LG,
  },
  pills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.SM,
    justifyContent: 'center',
  },
  pill: {
    backgroundColor: COLORS.BG_CARD,
    paddingHorizontal: SPACING.SM + 4,
    paddingVertical: SPACING.XS + 2,
    borderRadius: RADIUS.FULL,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
  },
  pillText: {
    fontSize: FONT_SIZES.XS + 1,
    color: COLORS.TEXT_SECONDARY,
    fontWeight: '500',
  },
  buttonContainer: {
    paddingHorizontal: SPACING.XL,
    alignItems: 'center',
  },
  getStartedButton: {
    width: '100%',
    backgroundColor: COLORS.PRIMARY,
    paddingVertical: SPACING.MD + 4,
    borderRadius: RADIUS.LG,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.SM,
    shadowColor: COLORS.PRIMARY,
    shadowOffset: {width: 0, height: 6},
    shadowOpacity: 0.45,
    shadowRadius: 14,
    elevation: 10,
    marginBottom: SPACING.MD,
  },
  getStartedText: {
    fontSize: FONT_SIZES.LG,
    fontWeight: '700',
    color: COLORS.TEXT_PRIMARY,
    letterSpacing: 0.3,
  },
  getStartedArrow: {
    fontSize: FONT_SIZES.LG,
    color: COLORS.TEXT_PRIMARY,
  },
  disclaimer: {
    fontSize: FONT_SIZES.XS,
    color: COLORS.TEXT_MUTED,
    textAlign: 'center',
  },
});
