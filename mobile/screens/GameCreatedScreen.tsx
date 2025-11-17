import React from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import GameIdDisplay from '../components/common/GameIdDisplay';
import Button from '../components/common/Button';
import { commonStyles } from '../styles/commonStyles';
import { SPACING } from '../utils/constants';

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
  const handleCopyGameId = () => {
    Alert.alert('Copied!', 'Game ID copied to clipboard');
  };

  return (
    <View style={commonStyles.centeredContainer}>
      <Text style={commonStyles.title}>🎉 Game Created!</Text>
      
      <GameIdDisplay
        gameId={gameId}
        onCopy={handleCopyGameId}
        style={styles.gameIdContainer}
      />

      <Text style={commonStyles.subtitle}>
        Share this ID with other players so they can join.
        {'\n\n'}
        You can join as a Guesser (play the game) or as a Spectator (watch others play).
      </Text>

      <View style={styles.buttonsContainer}>
        <Button variant="secondary" size="large" onPress={onJoinAsGuesser}>
          🎮 Join as Guesser
        </Button>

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
  gameIdContainer: {
    marginBottom: SPACING.xl,
  },
  buttonsContainer: {
    width: '100%',
    maxWidth: 300,
    gap: SPACING.md,
  },
});

export default GameCreatedScreen;

