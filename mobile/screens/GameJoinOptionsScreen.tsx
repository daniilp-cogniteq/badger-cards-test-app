import React, { useEffect, useState } from 'react';
import { View, Text, Pressable, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { api } from '../api';

interface GameJoinOptionsScreenProps {
  gameId: string;
  onJoinAsGuesser: () => void;
  onJoinAsSpectator: () => void;
  onCancel: () => void;
}

const GameJoinOptionsScreen: React.FC<GameJoinOptionsScreenProps> = ({
  gameId,
  onJoinAsGuesser,
  onJoinAsSpectator,
  onCancel,
}) => {
  const [gameStatus, setGameStatus] = useState<string | null>(null);
  const [playerRole, setPlayerRole] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchGameStatus = async () => {
      try {
        setLoading(true);
        setError(null);
        const status = await api.getGameStatus(gameId);
        setGameStatus(status.status);
        setPlayerRole(status.player_role);
        
        // If player is already a guesser, auto-connect
        if (status.player_role === 'guesser') {
          onJoinAsGuesser();
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load game status');
      } finally {
        setLoading(false);
      }
    };

    fetchGameStatus();
  }, [gameId, onJoinAsGuesser]);

  const handleCopyGameId = async () => {
    await Clipboard.setStringAsync(gameId);
    Alert.alert('Copied!', 'Game ID copied to clipboard');
  };

  const canJoinAsGuesser = gameStatus === 'waiting' && playerRole !== 'guesser';

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#3498db" />
        <Text style={styles.loadingText}>Loading game info...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorTitle}>❌ Error</Text>
        <Text style={styles.errorText}>{error}</Text>
        <Pressable
          style={({ pressed }) => [
            styles.button,
            styles.cancelButton,
            pressed && styles.pressedButton,
          ]}
          onPress={onCancel}
        >
          <Text style={[styles.buttonText, styles.cancelButtonText]}>
            Go Back
          </Text>
        </Pressable>
      </View>
    );
  }

  const getStatusBadge = () => {
    if (gameStatus === 'waiting') {
      return { text: 'WAITING FOR PLAYERS', color: '#f39c12' };
    } else if (gameStatus === 'active') {
      return { text: 'GAME IN PROGRESS', color: '#e74c3c' };
    } else {
      return { text: 'COMPLETED', color: '#95a5a6' };
    }
  };

  const badge = getStatusBadge();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Join Game</Text>
      
      <View style={styles.statusBadge} style={{ backgroundColor: badge.color }}>
        <Text style={styles.statusBadgeText}>{badge.text}</Text>
      </View>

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

      {canJoinAsGuesser ? (
        <Text style={styles.instructions}>
          This game is waiting for a player!
          {'\n'}
          You can join as a Guesser (play the game) or as a Spectator (watch the game).
        </Text>
      ) : (
        <Text style={styles.instructions}>
          This game has already started.
          {'\n'}
          You can only join as a Spectator to watch the game.
        </Text>
      )}

      <View style={styles.buttonsContainer}>
        {canJoinAsGuesser && (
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
        )}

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
  loadingText: {
    marginTop: 15,
    fontSize: 16,
    color: '#7f8c8d',
  },
  errorTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#e74c3c',
    marginBottom: 15,
  },
  errorText: {
    fontSize: 16,
    color: '#e74c3c',
    textAlign: 'center',
    marginBottom: 30,
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 20,
    textAlign: 'center',
  },
  statusBadge: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginBottom: 20,
  },
  statusBadgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  gameIdContainer: {
    alignItems: 'center',
    marginBottom: 25,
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

export default GameJoinOptionsScreen;

