import React, { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet } from 'react-native';

interface JoinGameScreenProps {
  onGameIdEntered: (gameId: string) => void;
  onBack: () => void;
}

const JoinGameScreen: React.FC<JoinGameScreenProps> = ({ onGameIdEntered, onBack }) => {
  const [gameId, setGameId] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleContinue = () => {
    if (!gameId.trim()) {
      setError('Please enter a game ID');
      return;
    }

    setError(null);
    onGameIdEntered(gameId.trim());
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Join Game</Text>
      <Text style={styles.instructions}>
        Enter the Game ID to join the game
      </Text>

      <TextInput
        style={styles.input}
        placeholder="Enter Game ID"
        value={gameId}
        onChangeText={(text) => {
          setGameId(text);
          setError(null);
        }}
        autoCapitalize="characters"
        autoCorrect={false}
        editable={true}
      />

      {error && <Text style={styles.errorText}>{error}</Text>}

      <View style={styles.buttonsContainer}>
        <Pressable
          style={({ pressed }) => [
            styles.button,
            styles.joinButton,
            !gameId.trim() && styles.disabledButton,
            pressed && styles.pressedButton,
          ]}
          onPress={handleContinue}
          disabled={!gameId.trim()}
        >
          <Text style={styles.buttonText}>Continue</Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            styles.button,
            styles.backButton,
            pressed && styles.pressedButton,
          ]}
          onPress={onBack}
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
    fontSize: 32,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 15,
  },
  instructions: {
    fontSize: 16,
    color: '#7f8c8d',
    textAlign: 'center',
    marginBottom: 40,
    paddingHorizontal: 20,
  },
  input: {
    width: '100%',
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 10,
    fontSize: 18,
    borderWidth: 2,
    borderColor: '#bdc3c7',
    marginBottom: 10,
    textAlign: 'center',
  },
  errorText: {
    color: '#e74c3c',
    fontSize: 14,
    marginBottom: 20,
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
  joinButton: {
    backgroundColor: '#2ecc71',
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

export default JoinGameScreen;

