/**
 * @file EmptyState component
 * Displays an illustration and message when a list has no content.
 */

import React from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import {COLORS, FONT_SIZES, SPACING} from '../../constants';

interface EmptyStateProps {
  /** Large emoji or icon */
  icon?: string;
  /** Main heading */
  title: string;
  /** Supporting description */
  description?: string;
  /** Label for the optional action button */
  actionLabel?: string;
  /** Handler for the action button */
  onAction?: () => void;
  style?: ViewStyle;
}

/**
 * Empty state illustration with optional retry/action button.
 */
export default function EmptyState({
  icon = '🔍',
  title,
  description,
  actionLabel,
  onAction,
  style,
}: EmptyStateProps) {
  return (
    <View style={[styles.container, style]}>
      <Text style={styles.icon}>{icon}</Text>
      <Text style={styles.title}>{title}</Text>
      {description ? (
        <Text style={styles.description}>{description}</Text>
      ) : null}
      {actionLabel && onAction ? (
        <TouchableOpacity
          style={styles.button}
          onPress={onAction}
          activeOpacity={0.8}>
          <Text style={styles.buttonText}>{actionLabel}</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.XXL,
    paddingHorizontal: SPACING.XL,
  },
  icon: {
    fontSize: 48,
    marginBottom: SPACING.MD,
  },
  title: {
    fontSize: FONT_SIZES.LG,
    fontWeight: '600',
    color: COLORS.TEXT_PRIMARY,
    textAlign: 'center',
    marginBottom: SPACING.XS,
  },
  description: {
    fontSize: FONT_SIZES.SM,
    color: COLORS.TEXT_SECONDARY,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: SPACING.LG,
  },
  button: {
    marginTop: SPACING.SM,
    paddingHorizontal: SPACING.LG,
    paddingVertical: SPACING.SM,
    backgroundColor: COLORS.BG_CARD,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
  },
  buttonText: {
    fontSize: FONT_SIZES.SM,
    color: COLORS.PRIMARY,
    fontWeight: '600',
  },
});
