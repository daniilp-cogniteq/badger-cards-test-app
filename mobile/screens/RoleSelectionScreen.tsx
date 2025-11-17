import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Button from '../components/common/Button';
import { commonStyles } from '../styles/commonStyles';
import { COLORS, SPACING, FONT_SIZES } from '../utils/constants';

interface RoleSelectionScreenProps {
  onCreateGame: () => void;
  onJoinGame: () => void;
}

const RoleSelectionScreen: React.FC<RoleSelectionScreenProps> = ({
  onCreateGame,
  onJoinGame,
}) => {
  return (
    <View style={commonStyles.centeredContainer}>
      <Text style={commonStyles.title}>Badger Cards</Text>
      <Text style={commonStyles.subtitle}>Test App - Code Breaking Game</Text>
      
      <View style={styles.buttonsContainer}>
        <View style={styles.buttonWrapper}>
          <Button variant="primary" size="large" onPress={onCreateGame}>
            Create Game
          </Button>
          <Text style={styles.buttonSubtext}>Set a secret code</Text>
        </View>

        <View style={styles.buttonWrapper}>
          <Button variant="secondary" size="large" onPress={onJoinGame}>
            Join Game
          </Button>
          <Text style={styles.buttonSubtext}>Enter game ID</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  buttonsContainer: {
    width: '100%',
    gap: SPACING.xl,
  },
  buttonWrapper: {
    alignItems: 'center',
  },
  buttonSubtext: {
    color: COLORS.text.secondary,
    fontSize: FONT_SIZES.sm,
    marginTop: SPACING.xs,
  },
});

export default RoleSelectionScreen;

