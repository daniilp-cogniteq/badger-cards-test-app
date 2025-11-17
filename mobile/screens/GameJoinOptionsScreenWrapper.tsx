import React, { useState } from 'react';
import { useRoute, useNavigation } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import GameJoinOptionsScreen from './GameJoinOptionsScreen';
import { HistoryStackParamList } from '../navigation.types';
import { ActivityIndicator, View, StyleSheet, Alert } from 'react-native';
import { api } from '../api';

type GameJoinOptionsRouteProp = RouteProp<HistoryStackParamList, 'GameJoinOptions'>;
type GameJoinOptionsNavigationProp = StackNavigationProp<HistoryStackParamList, 'GameJoinOptions'>;
type RootTabNavigationProp = BottomTabNavigationProp<{
  Play: { gameId?: string; role?: 'guesser' | 'spectator' };
  History: undefined;
}>;

const GameJoinOptionsScreenWrapper: React.FC = () => {
  const route = useRoute<GameJoinOptionsRouteProp>();
  const stackNavigation = useNavigation<GameJoinOptionsNavigationProp>();
  const rootNavigation = useNavigation<RootTabNavigationProp>();
  const { gameId } = route.params;
  const [isJoining, setIsJoining] = useState(false);

  const handleJoin = async (role: 'guesser' | 'spectator') => {
    try {
      setIsJoining(true);
      
      // Backend will check role and return appropriate response
      await api.joinGame(gameId, role);
      
      // Navigate to Play tab with params
      rootNavigation.navigate('Play', { gameId, role });
      
      // Close the modal
      stackNavigation.goBack();
    } catch (error) {
      setIsJoining(false);
      Alert.alert(
        'Error',
        error instanceof Error ? error.message : 'Failed to join game',
        [{ text: 'OK' }]
      );
    }
  };

  const handleCancel = () => {
    stackNavigation.goBack();
  };

  if (isJoining) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#3498db" />
      </View>
    );
  }

  return (
    <GameJoinOptionsScreen
      gameId={gameId}
      onJoinAsGuesser={() => handleJoin('guesser')}
      onJoinAsSpectator={() => handleJoin('spectator')}
      onCancel={handleCancel}
    />
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f7f9fc',
  },
});

export default GameJoinOptionsScreenWrapper;

