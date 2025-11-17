import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { useGameStatus } from '../hooks/useGameStatus';
import GameIdDisplay from '../components/common/GameIdDisplay';
import StatusBadge from '../components/common/StatusBadge';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorDisplay from '../components/common/ErrorDisplay';
import Button from '../components/common/Button';
import { commonStyles } from '../styles/commonStyles';
import { SPACING } from '../utils/constants';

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
  const { gameStatus, loading, error } = useGameStatus(gameId);

  useEffect(() => {
    if (gameStatus?.player_role === 'guesser') {
      onJoinAsGuesser();
    }
  }, [gameStatus?.player_role, onJoinAsGuesser]);

  const handleCopyGameId = () => {
    Alert.alert('Copied!', 'Game ID copied to clipboard');
  };

  const canJoinAsGuesser = gameStatus?.status === 'waiting' && gameStatus?.player_role !== 'guesser';

  if (loading) {
    return (
      <View style={commonStyles.centeredContainer}>
        <LoadingSpinner message="Loading game info..." />
      </View>
    );
  }

  if (error) {
    return (
      <View style={commonStyles.centeredContainer}>
        <Text style={styles.errorTitle}>❌ Error</Text>
        <ErrorDisplay error={error} />
        <Button variant="cancel" size="medium" onPress={onCancel} style={styles.cancelButton}>
          Go Back
        </Button>
      </View>
    );
  }

  return (
    <View style={commonStyles.centeredContainer}>
      <Text style={commonStyles.title}>Join Game</Text>
      
      {gameStatus && (
        <StatusBadge status={gameStatus.status} isActive={gameStatus.status === 'active'} style={styles.statusBadge} />
      )}

      <GameIdDisplay
        gameId={gameId}
        onCopy={handleCopyGameId}
        style={styles.gameIdContainer}
      />

      {canJoinAsGuesser ? (
        <Text style={commonStyles.subtitle}>
          This game is waiting for a player!
          {'\n'}
          You can join as a Guesser (play the game) or as a Spectator (watch the game).
        </Text>
      ) : (
        <Text style={commonStyles.subtitle}>
          This game has already started.
          {'\n'}
          You can only join as a Spectator to watch the game.
        </Text>
      )}

      <View style={styles.buttonsContainer}>
        {canJoinAsGuesser && (
          <Button variant="secondary" size="large" onPress={onJoinAsGuesser}>
            🎮 Join as Guesser
          </Button>
        )}

        <Button variant="primary" size="large" onPress={onJoinAsSpectator}>
          👀 Join as Spectator
        </Button>

        <Button variant="cancel" size="medium" onPress={onCancel}>
          Cancel
        </Button>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  statusBadge: {
    marginBottom: SPACING.xl,
  },
  gameIdContainer: {
    marginBottom: SPACING.xxl,
  },
  errorTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#e74c3c',
    marginBottom: SPACING.md,
  },
  buttonsContainer: {
    width: '100%',
    maxWidth: 300,
    gap: SPACING.md,
  },
  cancelButton: {
    marginTop: SPACING.sm,
  },
});

export default GameJoinOptionsScreen;
