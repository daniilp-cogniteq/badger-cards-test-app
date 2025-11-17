import React, { useState } from 'react';
import { View, Text, Pressable, StyleSheet, ActivityIndicator } from 'react-native';
import GuessInput from '../components/GuessInput';
import GuessHistory from '../components/GuessHistory';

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
    <View style={styles.container}>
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
          {error && <Text style={styles.errorText}>{error}</Text>}
          <Pressable
            style={({ pressed }) => [
              styles.submitButton,
              (!canSubmit || loading) && styles.disabledButton,
              pressed && canSubmit && styles.pressedButton,
            ]}
            onPress={handleSubmit}
            disabled={!canSubmit || loading}
            role="button"
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Submit Guess</Text>
            )}
          </Pressable>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f7f9fc',
  },
  header: {
    padding: 15,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    gap: 8,
  },
  gameIdText: {
    textAlign: 'center',
    fontSize: 14,
    color: '#7f8c8d',
    fontWeight: '600',
  },
  attemptsText: {
    textAlign: 'center',
    fontSize: 16,
    fontWeight: 'bold',
    color: '#3498db',
  },
  historyContainer: {
    flex: 1,
  },
  bottomContainer: {
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    paddingVertical: 20,
    paddingHorizontal: 15,
  },
  inputContainer: {
    alignItems: 'center',
  },
  errorText: {
    color: '#e74c3c',
    fontSize: 14,
    marginTop: 10,
  },
  submitButton: {
    marginTop: 20,
    backgroundColor: '#3498db',
    paddingVertical: 15,
    paddingHorizontal: 40,
    borderRadius: 12,
    minWidth: 200,
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  disabledButton: {
    backgroundColor: '#bdc3c7',
    elevation: 0,
    shadowOpacity: 0,
  },
  pressedButton: {
    backgroundColor: '#2980b9',
    transform: [{ scale: 0.98 }],
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default GuessingScreen;
