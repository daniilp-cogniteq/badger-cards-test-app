import React from 'react';
import { View, Text, Pressable, StyleSheet, Alert } from 'react-native';
import * as Clipboard from 'expo-clipboard';

interface GameCreatedScreenProps {
  gameId: string;
  onJoinAsGuesser: () => void;
  onJoinAsSpectator: () => void;
  onCancel: () => void;
}

const GameCreatedScreen: React.FC<GameCreatedScreenProps> = ({
  gameId,
  onJoinAsGuesser,
  onJoinAsSpectator,
  onCancel,
}) => {
  const handleCopyGameId = async () => {
    await Clipboard.setStringAsync(gameId);
    Alert.alert('Copied!', 'Game ID copied to clipboard');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🎉 Game Created!</Text>
      
      <View style={styles.gameIdContainer}>
        <Text style={styles.label}>Game ID:</Text>
        <Pressable
          style={({ pressed }) => [
            styles.gameIdBox,
            pressed && styles.pressedBox,
          ]}
          onPress={handleCopyGameId}
        >
          <Text style={styles.gameIdText}>{gameId.toUpperCase()}</Text>
        </Pressable>
        <Text style={styles.hint}>Tap to copy</Text>
      </View>

      <Text style={styles.instructions}>
        Share this ID with other players so they can join.
        {'\n\n'}
        You can join as a Guesser (play the game) or as a Spectator (watch others play).
      </Text>

      <View style={styles.buttonsContainer}>
        <Pressable
          style={({ pressed }) => [
            styles.button,
            styles.primaryButton,
            pressed && styles.pressedButton,
          ]}
          onPress={onJoinAsGuesser}
        >
          <Text style={styles.buttonText}>🎮 Join as Guesser</Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            styles.button,
            styles.secondaryButton,
            pressed && styles.pressedButton,
          ]}
          onPress={onJoinAsSpectator}
        >
          <Text style={[styles.buttonText, styles.secondaryButtonText]}>
            👀 Join as Spectator
          </Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            styles.button,
            styles.cancelButton,
            pressed && styles.pressedButton,
          ]}
          onPress={onCancel}
        >
          <Text style={[styles.buttonText, styles.cancelButtonText]}>
            Cancel
          </Text>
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
    marginBottom: 30,
    textAlign: 'center',
  },
  gameIdContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },
  label: {
    fontSize: 16,
    color: '#7f8c8d',
    marginBottom: 10,
    fontWeight: '600',
  },
  gameIdBox: {
    backgroundColor: '#3498db',
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 12,
    marginBottom: 8,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  pressedBox: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },
  gameIdText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    letterSpacing: 2,
  },
  hint: {
    fontSize: 12,
    color: '#95a5a6',
    fontStyle: 'italic',
  },
  instructions: {
    fontSize: 14,
    color: '#7f8c8d',
    textAlign: 'center',
    marginBottom: 30,
    paddingHorizontal: 20,
    lineHeight: 22,
  },
  buttonsContainer: {
    width: '100%',
    maxWidth: 300,
    gap: 12,
  },
  button: {
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignItems: 'center',
  },
  primaryButton: {
    backgroundColor: '#2ecc71',
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: '#3498db',
  },
  cancelButton: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: '#e74c3c',
  },
  pressedButton: {
    opacity: 0.7,
    transform: [{ scale: 0.98 }],
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  secondaryButtonText: {
    color: '#3498db',
  },
  cancelButtonText: {
    color: '#e74c3c',
  },
});

export default GameCreatedScreen;

