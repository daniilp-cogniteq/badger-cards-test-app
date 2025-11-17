import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';
import Button from '../components/common/Button';
import ErrorDisplay from '../components/common/ErrorDisplay';
import { commonStyles } from '../styles/commonStyles';
import { validateGameId } from '../utils/gameUtils';
import { SPACING } from '../utils/constants';

interface JoinGameScreenProps {
  onGameIdEntered: (gameId: string) => void;
  onBack: () => void;
}

const JoinGameScreen: React.FC<JoinGameScreenProps> = ({ onGameIdEntered, onBack }) => {
  const [gameId, setGameId] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleContinue = () => {
    const trimmedId = gameId.trim();
    if (!validateGameId(trimmedId)) {
      setError('Please enter a valid game ID');
      return;
    }

    setError(null);
    onGameIdEntered(trimmedId);
  };

  return (
    <View style={commonStyles.centeredContainer}>
      <Text style={commonStyles.title}>Join Game</Text>
      <Text style={commonStyles.subtitle}>
        Enter the Game ID to join the game
      </Text>

      <TextInput
        style={commonStyles.input}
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

      {error && <ErrorDisplay error={error} style={styles.errorContainer} />}

      <View style={styles.buttonsContainer}>
        <Button
          variant="secondary"
          size="large"
          onPress={handleContinue}
          disabled={!validateGameId(gameId.trim())}
        >
          Continue
        </Button>

        <Button
          variant="cancel"
          size="medium"
          onPress={onBack}
        >
          Back
        </Button>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  buttonsContainer: {
    width: '100%',
    gap: SPACING.md,
    marginTop: SPACING.xl,
  },
  errorContainer: {
    marginBottom: SPACING.md,
  },
});

export default JoinGameScreen;

