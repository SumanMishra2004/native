/**
 * @file RecentSearches component
 * Displays last 8 saved searches as horizontally scrollable chips.
 */

import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {useSearchStore} from '../../store/useSearchStore';
import {COLORS, FONT_SIZES, SPACING, RADIUS} from '../../constants';
import type {PlaceResult} from '../../types';

interface RecentSearchesProps {
  onSelect: (place: PlaceResult) => void;
}

/**
 * Horizontally scrollable recent search chips.
 */
export default function RecentSearches({onSelect}: RecentSearchesProps) {
  const {recentSearches} = useSearchStore();

  if (recentSearches.length === 0) return null;

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Recent</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled">
        {recentSearches.map(place => (
          <TouchableOpacity
            key={place.eLoc}
            style={styles.chip}
            onPress={() => onSelect(place)}
            activeOpacity={0.75}>
            <Text style={styles.chipIcon}>🕐</Text>
            <Text style={styles.chipText} numberOfLines={1}>
              {place.placeName}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: SPACING.SM,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.BORDER,
  },
  label: {
    fontSize: FONT_SIZES.XS,
    color: COLORS.TEXT_MUTED,
    fontWeight: '600',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    paddingHorizontal: SPACING.MD,
    marginBottom: SPACING.XS,
  },
  scrollContent: {
    paddingHorizontal: SPACING.MD,
    gap: SPACING.SM,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.BG_SURFACE,
    paddingHorizontal: SPACING.SM + 4,
    paddingVertical: SPACING.XS + 2,
    borderRadius: RADIUS.FULL,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
    gap: SPACING.XS,
    maxWidth: 180,
  },
  chipIcon: {
    fontSize: 12,
  },
  chipText: {
    fontSize: FONT_SIZES.XS + 1,
    color: COLORS.TEXT_SECONDARY,
    fontWeight: '500',
  },
});
