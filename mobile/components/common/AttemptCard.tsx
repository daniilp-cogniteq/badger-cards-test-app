import React from 'react';
import { View, Text, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import { AttemptCardProps } from '../../types/components';
import { getAttemptBorderColor, isCorrectGuess } from '../../utils/gameUtils';
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZES, FONT_WEIGHTS } from '../../utils/constants';

/**
 * Attempt card component for displaying guess attempts with results
 */
const AttemptCard: React.FC<AttemptCardProps> = ({
  attempt,
  attemptNumber,
  showWinBadge = false,
  style,
}) => {
  const borderColor = getAttemptBorderColor(attempt.well_placed, attempt.misplaced);
  const isCorrect = isCorrectGuess(attempt.well_placed);

  return (
    <View
      style={[
        styles.card,
        {
          borderLeftColor: borderColor,
          borderLeftWidth: 4,
        },
        style,
      ]}
    >
      <View style={styles.header}>
        <Text style={styles.attemptNumber}>Attempt #{attemptNumber}</Text>
        {isCorrect && showWinBadge && (
          <View style={styles.winBadge}>
            <Text style={styles.winBadgeText}>WIN!</Text>
          </View>
        )}
      </View>

      <View style={styles.guessContainer}>
        <Text style={styles.guessLabel}>Guess:</Text>
        <Text style={styles.guessValue}>{attempt.guess.join(' ')}</Text>
      </View>

      <View style={styles.resultsContainer}>
        <View style={styles.resultItem}>
          <Text style={styles.resultLabel}>Well-placed 🎯</Text>
          <Text style={[styles.resultValue, styles.wellPlacedValue]}>
            {attempt.well_placed}
          </Text>
        </View>
        <View style={styles.resultItem}>
          <Text style={styles.resultLabel}>Misplaced 🐮</Text>
          <Text style={[styles.resultValue, styles.misplacedValue]}>
            {attempt.misplaced}
          </Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.background.white,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  attemptNumber: {
    fontSize: FONT_SIZES.md,
    fontWeight: FONT_WEIGHTS.bold,
    color: COLORS.text.primary,
  },
  winBadge: {
    backgroundColor: COLORS.success,
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.sm,
    borderRadius: BORDER_RADIUS.sm,
  },
  winBadgeText: {
    color: COLORS.text.white,
    fontSize: FONT_SIZES.xs,
    fontWeight: FONT_WEIGHTS.bold,
  },
  guessContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  guessLabel: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.secondary,
    marginRight: SPACING.sm,
  },
  guessValue: {
    fontSize: FONT_SIZES.lg,
    fontWeight: FONT_WEIGHTS.bold,
    color: COLORS.text.primary,
    letterSpacing: 2,
  },
  resultsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: SPACING.sm,
    paddingTop: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.border.light,
  },
  resultItem: {
    alignItems: 'center',
  },
  resultLabel: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.secondary,
    marginBottom: SPACING.xs,
  },
  resultValue: {
    fontSize: FONT_SIZES.xl,
    fontWeight: FONT_WEIGHTS.bold,
  },
  wellPlacedValue: {
    color: COLORS.success,
  },
  misplacedValue: {
    color: COLORS.warning,
  },
});

export default AttemptCard;

