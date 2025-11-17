import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import GuessInput from '../components/GuessInput';
import GuessHistory from '../components/GuessHistory';
import Button from '../components/common/Button';
import ErrorDisplay from '../components/common/ErrorDisplay';
import { commonStyles } from '../styles/commonStyles';
import { COLORS, SPACING, FONT_SIZES, FONT_WEIGHTS } from '../utils/constants';

interface Guess {
  id: number;
  guess: number[];
  wellPlaced: number;
  misplaced: number;
}

interface GuessingScreenProps {
  guesses: Guess[];
  maxAttempts: number;
  onSubmitGuess: (guess: number[]) => Promise<void>;
  gameId: string;
}

const GuessingScreen: React.FC<GuessingScreenProps> = ({
  guesses,
  maxAttempts,
  onSubmitGuess,
  gameId,
}) => {
  const [currentGuess, setCurrentGuess] = useState<(number | null)[]>([null, null, null, null]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const attemptsLeft = maxAttempts - guesses.length;
  const isGuessComplete = currentGuess.every((digit) => digit !== null);
  const canSubmit = isGuessComplete && attemptsLeft > 0;

  const handleSubmit = async () => {
    if (canSubmit) {
      setLoading(true);
      setError(null);
      try {
        await onSubmitGuess(currentGuess as number[]);
        setCurrentGuess([null, null, null, null]);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to submit guess');
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <View style={commonStyles.container}>
      <View style={styles.header}>
        <Text style={styles.gameIdText}>Game: {gameId.toUpperCase()}</Text>
        <Text style={styles.attemptsText}>Attempts left: {attemptsLeft}</Text>
      </View>
      <View style={styles.historyContainer}>
        <GuessHistory guesses={guesses} />
      </View>
      <View style={styles.bottomContainer}>
        <View style={styles.inputContainer}>
          <GuessInput code={currentGuess} onCodeChange={setCurrentGuess} />
          {error && <ErrorDisplay error={error} style={styles.errorContainer} />}
          <Button
            variant="primary"
            size="large"
            onPress={handleSubmit}
            disabled={!canSubmit}
            loading={loading}
            style={styles.submitButton}
          >
            Submit Guess
          </Button>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    padding: SPACING.md,
    backgroundColor: COLORS.background.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border.light,
    gap: SPACING.xs,
  },
  gameIdText: {
    textAlign: 'center',
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.secondary,
    fontWeight: FONT_WEIGHTS.semibold,
  },
  attemptsText: {
    textAlign: 'center',
    fontSize: FONT_SIZES.md,
    fontWeight: FONT_WEIGHTS.bold,
    color: COLORS.primary,
  },
  historyContainer: {
    flex: 1,
  },
  bottomContainer: {
    backgroundColor: COLORS.background.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.border.light,
    paddingVertical: SPACING.xl,
    paddingHorizontal: SPACING.md,
  },
  inputContainer: {
    alignItems: 'center',
  },
  errorContainer: {
    marginTop: SPACING.sm,
  },
  submitButton: {
    marginTop: SPACING.xl,
    minWidth: 200,
  },
});

export default GuessingScreen;
