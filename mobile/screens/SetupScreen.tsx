import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import GuessInput from '../components/GuessInput';
import Button from '../components/common/Button';
import ErrorDisplay from '../components/common/ErrorDisplay';
import { commonStyles } from '../styles/commonStyles';
import { SPACING } from '../utils/constants';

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
    <View style={commonStyles.centeredContainer}>
      <Text style={commonStyles.title}>Set Your Secret Code</Text>
      <Text style={commonStyles.subtitle}>
        Create a 4-digit code using numbers 0-9. Player 2 will try to guess it!
      </Text>
      <GuessInput code={code} onCodeChange={setCode} />
      
      {error && <ErrorDisplay error={error} style={styles.errorContainer} />}

      <View style={styles.buttonsContainer}>
        <Button
          variant="primary"
          size="large"
          onPress={handleSetCode}
          disabled={!isCodeComplete}
          loading={loading}
        >
          Create Game
        </Button>

        <Button
          variant="cancel"
          size="medium"
          onPress={onBack}
          disabled={loading}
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
    marginTop: SPACING.sm,
    marginBottom: SPACING.sm,
  },
});

export default SetupScreen;
