import React, { useState } from 'react';
import { View, Text, Pressable, StyleSheet, ActivityIndicator } from 'react-native';
import GuessInput from '../components/GuessInput';

interface SetupScreenProps {
  onCodeSet: (code: number[]) => Promise<void>;
  onBack: () => void;
}

const SetupScreen: React.FC<SetupScreenProps> = ({ onCodeSet, onBack }) => {
  const [code, setCode] = useState<(number | null)[]>([null, null, null, null]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isCodeComplete = code.every((digit) => digit !== null);

  const handleSetCode = async () => {
    if (isCodeComplete) {
      setLoading(true);
      setError(null);
      try {
        await onCodeSet(code as number[]);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to create game');
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Set Your Secret Code</Text>
      <Text style={styles.instructions}>
        Create a 4-digit code using numbers 0-9. Player 2 will try to guess it!
      </Text>
      <GuessInput code={code} onCodeChange={setCode} />
      
      {error && <Text style={styles.errorText}>{error}</Text>}

      <View style={styles.buttonsContainer}>
        <Pressable
          style={({ pressed }) => [
            styles.button,
            styles.createButton,
            (!isCodeComplete || loading) && styles.disabledButton,
            pressed && styles.pressedButton,
          ]}
          onPress={handleSetCode}
          disabled={!isCodeComplete || loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Create Game</Text>
          )}
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            styles.button,
            styles.backButton,
            pressed && styles.pressedButton,
          ]}
          onPress={onBack}
          disabled={loading}
        >
          <Text style={styles.backButtonText}>Back</Text>
        </Pressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f7f9fc',
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 15,
    textAlign: 'center',
  },
  instructions: {
    fontSize: 16,
    color: '#7f8c8d',
    textAlign: 'center',
    marginBottom: 30,
    paddingHorizontal: 20,
  },
  errorText: {
    color: '#e74c3c',
    fontSize: 14,
    marginTop: 10,
    marginBottom: 10,
  },
  buttonsContainer: {
    width: '100%',
    gap: 15,
    marginTop: 20,
  },
  button: {
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  createButton: {
    backgroundColor: '#3498db',
  },
  backButton: {
    backgroundColor: '#95a5a6',
  },
  disabledButton: {
    backgroundColor: '#bdc3c7',
  },
  pressedButton: {
    opacity: 0.8,
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  backButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default SetupScreen;
