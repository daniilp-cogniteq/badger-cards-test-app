import React from 'react';
import { View, Text, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import { StatusBadgeProps } from '../../types/components';
import { GameStatus } from '../../types';
import { getStatusColor, getStatusLabel } from '../../utils/gameUtils';
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZES, FONT_WEIGHTS } from '../../utils/constants';

/**
 * Status badge component for displaying game status with automatic color coding
 */
const StatusBadge: React.FC<StatusBadgeProps> = ({ status, isActive = false, style }) => {
  const backgroundColor = getStatusColor(status);
  const label = getStatusLabel(status, isActive);

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor,
        },
        style,
      ]}
    >
      <Text style={styles.badgeText}>{label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.md,
    borderRadius: BORDER_RADIUS.sm,
    alignSelf: 'flex-start',
  },
  badgeText: {
    color: COLORS.text.white,
    fontSize: FONT_SIZES.sm,
    fontWeight: FONT_WEIGHTS.semibold,
    textTransform: 'uppercase',
  },
});

export default StatusBadge;

