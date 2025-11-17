import React, { useState, useEffect } from 'react';
import { NavigationContainer, useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { StyleSheet, View, Text } from 'react-native';
import type { RouteProp } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';

import RoleSelectionScreen from './screens/RoleSelectionScreen';
import SetupScreen from './screens/SetupScreen';
import JoinGameScreen from './screens/JoinGameScreen';
import GameCreatedScreen from './screens/GameCreatedScreen';
import GameJoinOptionsScreen from './screens/GameJoinOptionsScreen';
import GameJoinOptionsScreenWrapper from './screens/GameJoinOptionsScreenWrapper';
import SpectatorScreen from './screens/SpectatorScreen';
import GuessingScreen from './screens/GuessingScreen';
import HistoryScreen from './screens/HistoryScreen';
import GameDetailScreen from './screens/GameDetailScreen';
import { GameResultScreen } from './screens/GameResultScreen';
import { api } from './api';
import config from './config';
import { HistoryStackParamList } from './navigation.types';
import { PlayerRole } from './types';
import { GameStorage } from './utils/gameStorage';

const HistoryStackNavigator = createStackNavigator<HistoryStackParamList>();

type GamePhase = 
  | 'ROLE_SELECTION'
  | 'SETUP'
  | 'GAME_CREATED'
  | 'JOIN_ENTER_ID'
  | 'JOIN_OPTIONS'
  | 'SPECTATING'
  | 'GUESSING'
  | 'GAME_RESULT';

interface Guess {
  id: number;
  guess: number[];
  wellPlaced: number;
  misplaced: number;
}

type RootTabParamList = {
  Play: { gameId?: string; role?: 'guesser' | 'spectator' } | undefined;
  History: { screen?: string; params?: { gameIdToShow?: string } } | undefined;
};

type RootTabNavigationProp = BottomTabNavigationProp<RootTabParamList>;

function GameStack() {
  const navigation = useNavigation<RootTabNavigationProp>();
  const route = useRoute<RouteProp<RootTabParamList, 'Play'>>();
  const [gamePhase, setGamePhase] = useState<GamePhase>('ROLE_SELECTION');
  const [gameId, setGameId] = useState<string | null>(null);
  const [secretCode, setSecretCode] = useState<number[]>([]);
  const [guesses, setGuesses] = useState<Guess[]>([]);
  const [playerRole, setPlayerRole] = useState<PlayerRole | null>(null);
  const [isGameWon, setIsGameWon] = useState(false);
  const [finalGameStatus, setFinalGameStatus] = useState<any>(null);

  const handleCreateGame = () => {
    setGamePhase('SETUP');
  };

  const handleJoinGame = () => {
    setGamePhase('JOIN_ENTER_ID');
  };

  const handleGameIdEntered = async (id: string) => {
    try {
      // Check game status
      const gameStatus = await api.getGameStatus(id);
      
      // If game is completed, navigate to game details
      if (gameStatus.status === 'completed') {
        navigation.navigate('History', {
          screen: 'HistoryList',
          params: { gameIdToShow: id },
        });
        return;
      }
      
      // If game is active or waiting, show join options
      setGameId(id);
      setGamePhase('JOIN_OPTIONS');
    } catch (error) {
      // If error (game not found), still show join options screen
      // User will see error message there
      setGameId(id);
      setGamePhase('JOIN_OPTIONS');
    }
  };

  const handleCodeSet = async (code: number[]) => {
    try {
      const response = await api.createGame(code);
      setGameId(response.game_id);
      setSecretCode(code);
      setGamePhase('GAME_CREATED');
      
      // Save game state
      await GameStorage.saveCurrentGame({
        gameId: response.game_id,
        role: 'creator',
        secretCode: code,
      });
    } catch (error) {
      throw error;
    }
  };

  const handleJoinCreatedGame = async (role: 'guesser' | 'spectator') => {
    if (!gameId) return;
    await handleJoinWithId(gameId, role);
  };

  const handleJoinWithId = async (id: string, role: 'guesser' | 'spectator' = 'guesser') => {
    try {
      // Backend will check role and return appropriate response
      const response = await api.joinGame(id, role);
      setGameId(id);
      setPlayerRole(response.role as PlayerRole);
      
      // Get game status to load attempts if guesser
      const gameStatus = await api.getGameStatus(id);
      
      // Load guesses for guesser
      if (response.role === 'guesser' && gameStatus.attempts) {
        const loadedGuesses: Guess[] = gameStatus.attempts.map((attempt, index) => ({
          id: index + 1,
          guess: attempt.guess,
          wellPlaced: attempt.well_placed,
          misplaced: attempt.misplaced,
        }));
        setGuesses(loadedGuesses);
      }
      
      // Save game state
      await GameStorage.saveCurrentGame({
        gameId: id,
        role: response.role as 'guesser' | 'spectator',
      });
      
      // Navigate based on role from backend
      if (response.role === 'spectator') {
        setGamePhase('SPECTATING');
      } else {
        setGamePhase('GUESSING');
      }
    } catch (error) {
      throw error;
    }
  };

  // Handle navigation params when coming from History tab
  useFocusEffect(
    React.useCallback(() => {
      const params = route.params;
      if (params?.gameId) {
        const connectToGame = async () => {
          try {
            if (params.role) {
              // Role was specified, join with that role
              await handleJoinWithId(params.gameId, params.role);
            } else {
              // No role specified, show join options screen
              setGameId(params.gameId);
              setGamePhase('JOIN_OPTIONS');
            }
          } catch (error) {
            console.error('Error connecting to game:', error);
          }
          
          // Clear params to avoid re-triggering
          navigation.setParams({ gameId: undefined, role: undefined });
        };
        
        connectToGame();
      }
    }, [route.params, navigation, handleJoinWithId])
  );

  const handleGameComplete = async () => {
    if (!gameId) return;
    
    try {
      // Get final game status from API
      const gameStatus = await api.getGameStatus(gameId);
      setFinalGameStatus(gameStatus);
      
      // Check if code was guessed (last attempt has 4 well placed)
      const lastAttempt = gameStatus.attempts && gameStatus.attempts.length > 0 
        ? gameStatus.attempts[gameStatus.attempts.length - 1]
        : null;
      const codeWasGuessed = lastAttempt?.well_placed === 4;
      
      // Determine winner based on role:
      // - Guesser wins if code was guessed
      // - Spectator/Creator wins if code was NOT guessed
      let won = false;
      if (playerRole === 'guesser') {
        won = codeWasGuessed;
      } else {
        // For spectator/creator, they win if guesser didn't find the code
        won = !codeWasGuessed;
      }
      
      setIsGameWon(won);
      setGamePhase('GAME_RESULT');
      
      // Clear saved game state when game is completed
      await GameStorage.clearCurrentGame();
    } catch (error) {
      console.error('Error getting final game status:', error);
      // Fallback: check local guesses
      const lastGuess = guesses[guesses.length - 1];
      const codeWasGuessed = lastGuess?.wellPlaced === 4;
      const won = playerRole === 'guesser' ? codeWasGuessed : !codeWasGuessed;
      setIsGameWon(won);
      setGamePhase('GAME_RESULT');
      await GameStorage.clearCurrentGame();
    }
  };

  const handleSubmitGuess = async (guess: number[]) => {
    if (!gameId) return;

    try {
      const response = await api.makeGuess(gameId, guess);
      
      const newGuess: Guess = {
        id: guesses.length + 1,
        guess: response.guess,
        wellPlaced: response.result.well_placed,
        misplaced: response.result.misplaced,
      };
      
      const newGuesses = [...guesses, newGuess];
      setGuesses(newGuesses);

      // Game ends if code is guessed OR max attempts reached
      if (response.status === 'completed') {
        handleGameComplete();
      }
    } catch (error) {
      throw error;
    }
  };

  const handlePlayAgain = async () => {
    setGamePhase('ROLE_SELECTION');
    setGameId(null);
    setSecretCode([]);
    setGuesses([]);
    setPlayerRole(null);
    setIsGameWon(false);
    
    // Clear saved game state
    await GameStorage.clearCurrentGame();
  };

  const handleCancel = async () => {
    setGamePhase('ROLE_SELECTION');
    setGameId(null);
    setSecretCode([]);
    setGuesses([]);
    setPlayerRole(null);
    setIsGameWon(false);
    
    // Clear saved game state
    await GameStorage.clearCurrentGame();
  };

  const handleViewGameDetails = () => {
    if (!gameId) return;
    // Navigate to History tab and show game details
    navigation.navigate('History', {
      screen: 'HistoryList',
      params: { gameIdToShow: gameId },
    });
  };

  const renderScreen = () => {
    switch (gamePhase) {
      case 'ROLE_SELECTION':
        return (
          <RoleSelectionScreen
            onCreateGame={handleCreateGame}
            onJoinGame={handleJoinGame}
          />
        );
      
      case 'SETUP':
        return (
          <SetupScreen
            onCodeSet={handleCodeSet}
            onBack={handleCancel}
          />
        );
      
      case 'GAME_CREATED':
        return gameId ? (
          <GameCreatedScreen
            gameId={gameId}
            onJoinAsGuesser={() => handleJoinCreatedGame('guesser')}
            onJoinAsSpectator={() => handleJoinCreatedGame('spectator')}
            onCancel={handleCancel}
          />
        ) : null;
      
      case 'SPECTATING':
        return gameId ? (
          <SpectatorScreen
            gameId={gameId}
            secretCode={secretCode}
            onGameComplete={handleGameComplete}
            onCancel={handleCancel}
          />
        ) : null;
      
      case 'JOIN_ENTER_ID':
        return (
          <JoinGameScreen
            onGameIdEntered={handleGameIdEntered}
            onBack={handleCancel}
          />
        );
      
      case 'JOIN_OPTIONS':
        return gameId ? (
          <GameJoinOptionsScreen
            gameId={gameId}
            onJoinAsGuesser={() => handleJoinWithId(gameId, 'guesser')}
            onJoinAsSpectator={() => handleJoinWithId(gameId, 'spectator')}
            onCancel={handleCancel}
          />
        ) : null;
      
      case 'GUESSING':
        return gameId ? (
          <GuessingScreen
            guesses={guesses}
            maxAttempts={config.maxAttempts}
            onSubmitGuess={handleSubmitGuess}
            gameId={gameId}
          />
        ) : null;
      
      case 'GAME_RESULT':
        return gameId ? (
          <GameResultScreen
            playerRole={playerRole}
            isWinner={isGameWon}
            totalAttempts={finalGameStatus?.total_attempts || (finalGameStatus?.attempts?.length || guesses.length) || 0}
            secretCode={finalGameStatus?.secret_code || secretCode || []}
            gameId={gameId}
            onViewDetails={handleViewGameDetails}
            onNewGame={handlePlayAgain}
          />
        ) : null;

      default:
        return null;
    }
  };

  return <View style={styles.container}>{renderScreen()}</View>;
}

function HistoryStack() {
  return (
    <HistoryStackNavigator.Navigator>
      <HistoryStackNavigator.Screen 
        name="HistoryList" 
        component={HistoryScreen}
        options={{ 
          title: 'Game History',
          headerStyle: { backgroundColor: '#3498db' },
          headerTintColor: '#fff',
          headerTitleStyle: { fontWeight: 'bold' },
        }}
      />
      
      <HistoryStackNavigator.Screen 
        name="GameDetail"
        component={GameDetailScreen}
        options={{ 
          title: 'Game Details',
          headerStyle: { backgroundColor: '#3498db' },
          headerTintColor: '#fff',
          presentation: 'modal',
        }}
      />
      
      <HistoryStackNavigator.Screen 
        name="GameJoinOptions"
        component={GameJoinOptionsScreenWrapper}
        options={{ 
          title: 'Join Game',
          headerStyle: { backgroundColor: '#3498db' },
          headerTintColor: '#fff',
          presentation: 'modal',
        }}
      />
    </HistoryStackNavigator.Navigator>
  );
}

const Tab = createBottomTabNavigator<RootTabParamList>();

export default function AppWithNavigation() {
  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={{
          tabBarActiveTintColor: '#3498db',
          tabBarInactiveTintColor: '#95a5a6',
          tabBarStyle: {
            backgroundColor: '#fff',
            borderTopWidth: 1,
            borderTopColor: '#ecf0f1',
            paddingBottom: 5,
            paddingTop: 5,
            height: 60,
          },
          tabBarLabelStyle: {
            fontSize: 12,
            fontWeight: '600',
          },
        }}
      >
        <Tab.Screen 
          name="Play" 
          component={GameStack}
          options={{
            headerShown: false,
            tabBarIcon: ({ color, size }) => (
              <Text style={{ fontSize: size, color }}>🎮</Text>
            ),
          }}
        />
        <Tab.Screen 
          name="History" 
          component={HistoryStack}
          options={{
            headerShown: false,
            tabBarIcon: ({ color, size }) => (
              <Text style={{ fontSize: size, color }}>📊</Text>
            ),
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f7f9fc',
  },
});

