import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';

interface RoleSelectionScreenProps {
  onCreateGame: () => void;
  onJoinGame: () => void;
}

const RoleSelectionScreen: React.FC<RoleSelectionScreenProps> = ({
  onCreateGame,
  onJoinGame,
}) => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Badger Cards</Text>
      <Text style={styles.subtitle}>Test App - Code Breaking Game</Text>
      
      <View style={styles.buttonsContainer}>
        <Pressable
          style={({ pressed }) => [
            styles.button,
            styles.createButton,
            pressed && styles.pressedButton,
          ]}
          onPress={onCreateGame}
        >
          <Text style={styles.buttonText}>Create Game</Text>
          <Text style={styles.buttonSubtext}>Set a secret code</Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            styles.button,
            styles.joinButton,
            pressed && styles.pressedButton,
          ]}
          onPress={onJoinGame}
        >
          <Text style={styles.buttonText}>Join Game</Text>
          <Text style={styles.buttonSubtext}>Enter game ID</Text>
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
    fontSize: 36,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 10,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 18,
    color: '#7f8c8d',
    marginBottom: 60,
    textAlign: 'center',
  },
  buttonsContainer: {
    width: '100%',
    gap: 20,
  },
  button: {
    padding: 25,
    borderRadius: 15,
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  createButton: {
    backgroundColor: '#3498db',
  },
  joinButton: {
    backgroundColor: '#2ecc71',
  },
  pressedButton: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },
  buttonText: {
    color: '#fff',
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  buttonSubtext: {
    color: '#ecf0f1',
    fontSize: 14,
  },
});

export default RoleSelectionScreen;

