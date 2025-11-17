import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { PlayerRole } from '../types';

interface GameResultScreenProps {
  playerRole: PlayerRole | null;
  isWinner: boolean;
  totalAttempts: number;
  secretCode: number[];
  gameId: string;
  onViewDetails: () => void;
  onNewGame: () => void;
}

export const GameResultScreen: React.FC<GameResultScreenProps> = ({
  playerRole,
  isWinner,
  totalAttempts,
  secretCode,
  gameId,
  onViewDetails,
  onNewGame,
}) => {
  const getTitle = () => {
    if (playerRole === 'guesser') {
      return isWinner ? '🎉 Victory!' : '😔 Defeat';
    } else {
      return isWinner ? '😔 Defeat' : '🎉 Victory!';
    }
  };

  const getMessage = () => {
    if (playerRole === 'guesser') {
      if (isWinner) {
        return `Congratulations! You cracked the code in ${totalAttempts} attempt${totalAttempts !== 1 ? 's' : ''}!`;
      } else {
        return `Better luck next time! The code was ${secretCode.join('')}.`;
      }
    } else {
      if (isWinner) {
        return `The guesser couldn't crack your code!`;
      } else {
        return `The guesser cracked your code in ${totalAttempts} attempt${totalAttempts !== 1 ? 's' : ''}!`;
      }
    }
  };

  const getTitleColor = () => {
    if (playerRole === 'guesser') {
      return isWinner ? '#2ecc71' : '#e74c3c';
    } else {
      return isWinner ? '#e74c3c' : '#2ecc71';
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={[styles.title, { color: getTitleColor() }]}>
          {getTitle()}
        </Text>

        <View style={styles.messageContainer}>
          <Text style={styles.message}>{getMessage()}</Text>
        </View>

        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>Game ID</Text>
            <Text style={styles.statValue}>{gameId}</Text>
          </View>

          <View style={styles.statItem}>
            <Text style={styles.statLabel}>Secret Code</Text>
            <Text style={styles.statValue}>{secretCode.join(' ')}</Text>
          </View>

          <View style={styles.statItem}>
            <Text style={styles.statLabel}>Total Attempts</Text>
            <Text style={styles.statValue}>{totalAttempts}</Text>
          </View>

          <View style={styles.statItem}>
            <Text style={styles.statLabel}>Your Role</Text>
            <Text style={styles.statValue}>
              {playerRole === 'guesser' ? 'Guesser' : playerRole === 'creator' ? 'Creator' : 'Spectator'}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.button, styles.primaryButton]}
          onPress={onViewDetails}
        >
          <Text style={styles.buttonText}>View Game Details</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.secondaryButton]}
          onPress={onNewGame}
        >
          <Text style={[styles.buttonText, styles.secondaryButtonText]}>
            Start New Game
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  content: {
    width: '100%',
    maxWidth: 400,
    alignItems: 'center',
  },
  title: {
    fontSize: 48,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  messageContainer: {
    backgroundColor: '#16213e',
    borderRadius: 12,
    padding: 20,
    marginBottom: 30,
    width: '100%',
  },
  message: {
    fontSize: 18,
    color: '#e0e0e0',
    textAlign: 'center',
    lineHeight: 24,
  },
  statsContainer: {
    width: '100%',
    backgroundColor: '#16213e',
    borderRadius: 12,
    padding: 20,
    marginBottom: 30,
    gap: 15,
  },
  statItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#0f3460',
  },
  statLabel: {
    fontSize: 14,
    color: '#94a3b8',
    fontWeight: '500',
  },
  statValue: {
    fontSize: 16,
    color: '#e0e0e0',
    fontWeight: 'bold',
  },
  button: {
    width: '100%',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  primaryButton: {
    backgroundColor: '#4a90e2',
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: '#4a90e2',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  secondaryButtonText: {
    color: '#4a90e2',
  },
});

