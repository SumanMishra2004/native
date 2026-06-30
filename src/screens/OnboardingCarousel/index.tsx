/**
 * @file OnboardingCarousel
 * 3-slide swipeable carousel introducing key app features.
 * Uses FlatList with pagingEnabled + Animated scrollX for dot indicators.
 */

import React, {useRef, useState, useCallback} from 'react';
import {
  Animated,
  Dimensions,
  FlatList,
  ListRenderItemInfo,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  NativeScrollEvent,
  NativeSyntheticEvent,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import type {OnboardingCarouselNavProp} from '../../navigation/types';
import {ONBOARDING_SLIDES, COLORS, FONT_SIZES, SPACING, RADIUS} from '../../constants';
import PaginationDots from '../../components/PaginationDots';
import type {OnboardingSlide} from '../../types';

const {width, height} = Dimensions.get('window');

function SlideItem({
  item,
  index,
  scrollX,
}: {
  item: OnboardingSlide;
  index: number;
  scrollX: Animated.Value;
}) {
  const inputRange = [
    (index - 1) * width,
    index * width,
    (index + 1) * width,
  ];

  const iconScale = scrollX.interpolate({
    inputRange,
    outputRange: [0.7, 1, 0.7],
    extrapolate: 'clamp',
  });
  const iconOpacity = scrollX.interpolate({
    inputRange,
    outputRange: [0.4, 1, 0.4],
    extrapolate: 'clamp',
  });
  const textSlide = scrollX.interpolate({
    inputRange,
    outputRange: [40, 0, -40],
    extrapolate: 'clamp',
  });

  return (
    <View style={styles.slide}>
      {/* Accent glow behind icon */}
      <View
        style={[
          styles.glowCircle,
          {backgroundColor: item.accentColor + '18'},
        ]}
      />

      {/* Icon */}
      <Animated.View
        style={[
          styles.iconContainer,
          {
            borderColor: item.accentColor + '44',
            transform: [{scale: iconScale}],
            opacity: iconOpacity,
          },
        ]}>
        <Text style={styles.icon}>{item.icon}</Text>
      </Animated.View>

      {/* Text */}
      <Animated.View
        style={[
          styles.textContainer,
          {transform: [{translateX: textSlide}]},
        ]}>
        <Text style={[styles.slideTitle, {color: item.accentColor}]}>
          {item.title}
        </Text>
        <Text style={styles.slideDescription}>{item.description}</Text>
      </Animated.View>
    </View>
  );
}

export default function OnboardingCarousel() {
  const navigation = useNavigation<OnboardingCarouselNavProp>();
  const [activeIndex, setActiveIndex] = useState(0);
  const scrollX = useRef(new Animated.Value(0)).current;
  const flatListRef = useRef<FlatList<OnboardingSlide>>(null);

  const normalizedScrollX = Animated.divide(scrollX, width);

  const handleScroll = Animated.event(
    [{nativeEvent: {contentOffset: {x: scrollX}}}],
    {useNativeDriver: false},
  );

  const onMomentumScrollEnd = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      const newIndex = Math.round(
        e.nativeEvent.contentOffset.x / width,
      );
      setActiveIndex(newIndex);
    },
    [],
  );

  const goToNext = useCallback(() => {
    if (activeIndex < ONBOARDING_SLIDES.length - 1) {
      flatListRef.current?.scrollToIndex({
        index: activeIndex + 1,
        animated: true,
      });
      setActiveIndex(activeIndex + 1);
    } else {
      navigation.navigate('Permissions');
    }
  }, [activeIndex, navigation]);

  const goToPermissions = useCallback(() => {
    navigation.navigate('Permissions');
  }, [navigation]);

  const renderItem = useCallback(
    ({item, index}: ListRenderItemInfo<OnboardingSlide>) => (
      <SlideItem item={item} index={index} scrollX={scrollX} />
    ),
    [scrollX],
  );

  const isLast = activeIndex === ONBOARDING_SLIDES.length - 1;
  const accentColor = ONBOARDING_SLIDES[activeIndex]?.accentColor ?? COLORS.PRIMARY;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.BG_DARK} />

      {/* Skip button */}
      {!isLast && (
        <TouchableOpacity
          style={styles.skipButton}
          onPress={goToPermissions}
          activeOpacity={0.7}>
          <Text style={styles.skipText}>Skip</Text>
        </TouchableOpacity>
      )}

      {/* Slides */}
      <FlatList
        ref={flatListRef}
        data={ONBOARDING_SLIDES}
        renderItem={renderItem}
        keyExtractor={item => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        onMomentumScrollEnd={onMomentumScrollEnd}
        scrollEventThrottle={16}
        bounces={false}
        getItemLayout={(_, index) => ({
          length: width,
          offset: width * index,
          index,
        })}
      />

      {/* Bottom controls */}
      <View style={styles.bottomControls}>
        <PaginationDots
          count={ONBOARDING_SLIDES.length}
          activeIndex={activeIndex}
          scrollX={normalizedScrollX}
          accentColor={accentColor}
        />

        <TouchableOpacity
          style={[
            styles.nextButton,
            {backgroundColor: accentColor},
          ]}
          onPress={goToNext}
          activeOpacity={0.85}>
          <Text style={styles.nextButtonText}>
            {isLast ? 'Allow Location' : 'Next'}
          </Text>
          <Text style={styles.nextButtonArrow}>
            {isLast ? '📍' : '→'}
          </Text>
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
  skipButton: {
    position: 'absolute',
    top: SPACING.XL + 8,
    right: SPACING.LG,
    zIndex: 10,
    paddingHorizontal: SPACING.MD,
    paddingVertical: SPACING.XS,
    backgroundColor: COLORS.BG_CARD,
    borderRadius: RADIUS.FULL,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
  },
  skipText: {
    fontSize: FONT_SIZES.SM,
    color: COLORS.TEXT_SECONDARY,
    fontWeight: '500',
  },
  slide: {
    width,
    height,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.XL,
    paddingTop: 60,
    paddingBottom: 160,
  },
  glowCircle: {
    position: 'absolute',
    width: 320,
    height: 320,
    borderRadius: 160,
    top: height * 0.1,
  },
  iconContainer: {
    width: 140,
    height: 140,
    borderRadius: 40,
    backgroundColor: COLORS.BG_CARD,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.XL,
    borderWidth: 1.5,
  },
  icon: {
    fontSize: 64,
  },
  textContainer: {
    alignItems: 'center',
  },
  slideTitle: {
    fontSize: FONT_SIZES.XXXL,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: SPACING.MD,
    letterSpacing: -0.5,
  },
  slideDescription: {
    fontSize: FONT_SIZES.MD,
    color: COLORS.TEXT_SECONDARY,
    textAlign: 'center',
    lineHeight: 26,
    maxWidth: 320,
  },
  bottomControls: {
    position: 'absolute',
    bottom: SPACING.XXL,
    left: SPACING.XL,
    right: SPACING.XL,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  nextButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.LG,
    paddingVertical: SPACING.SM + 6,
    borderRadius: RADIUS.FULL,
    gap: SPACING.XS,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  nextButtonText: {
    fontSize: FONT_SIZES.MD,
    fontWeight: '700',
    color: COLORS.TEXT_PRIMARY,
  },
  nextButtonArrow: {
    fontSize: FONT_SIZES.MD,
  },
});
