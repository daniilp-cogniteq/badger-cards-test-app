import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { PlayerRole } from '../types';
import GameIdDisplay from '../components/common/GameIdDisplay';
import Button from '../components/common/Button';
import { commonStyles } from '../styles/commonStyles';
import { COLORS, SPACING, FONT_SIZES, FONT_WEIGHTS } from '../utils/constants';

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
      return isWinner ? COLORS.success : COLORS.danger;
    } else {
      return isWinner ? COLORS.danger : COLORS.success;
    }
  };

  const getRoleLabel = () => {
    if (playerRole === 'guesser') return 'Guesser';
    if (playerRole === 'creator') return 'Creator';
    return 'Spectator';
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
          <GameIdDisplay gameId={gameId} showLabel={true} style={styles.gameIdDisplay} />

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
            <Text style={styles.statValue}>{getRoleLabel()}</Text>
          </View>
        </View>

        <Button
          variant="primary"
          size="large"
          onPress={onViewDetails}
          style={styles.button}
        >
          View Game Details
        </Button>

        <Button
          variant="secondary"
          size="large"
          onPress={onNewGame}
          style={styles.button}
        >
          Start New Game
        </Button>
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
    padding: SPACING.xl,
  },
  content: {
    width: '100%',
    maxWidth: 400,
    alignItems: 'center',
  },
  title: {
    fontSize: 48,
    fontWeight: FONT_WEIGHTS.bold,
    marginBottom: SPACING.xl,
    textAlign: 'center',
  },
  messageContainer: {
    backgroundColor: '#16213e',
    borderRadius: 12,
    padding: SPACING.xl,
    marginBottom: SPACING.xxxl,
    width: '100%',
  },
  message: {
    fontSize: FONT_SIZES.lg,
    color: '#e0e0e0',
    textAlign: 'center',
    lineHeight: 24,
  },
  statsContainer: {
    width: '100%',
    backgroundColor: '#16213e',
    borderRadius: 12,
    padding: SPACING.xl,
    marginBottom: SPACING.xxxl,
    gap: SPACING.md,
  },
  gameIdDisplay: {
    marginBottom: SPACING.md,
  },
  statItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.xs,
    borderBottomWidth: 1,
    borderBottomColor: '#0f3460',
  },
  statLabel: {
    fontSize: FONT_SIZES.sm,
    color: '#94a3b8',
    fontWeight: FONT_WEIGHTS.medium,
  },
  statValue: {
    fontSize: FONT_SIZES.md,
    color: '#e0e0e0',
    fontWeight: FONT_WEIGHTS.bold,
  },
  button: {
    width: '100%',
    marginBottom: SPACING.md,
  },
});
