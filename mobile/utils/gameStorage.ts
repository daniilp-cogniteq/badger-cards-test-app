import AsyncStorage from '@react-native-async-storage/async-storage';

const CURRENT_GAME_KEY = 'badger_cards_current_game';

export interface SavedGameState {
  gameId: string;
  role: 'guesser' | 'spectator' | 'creator';
  secretCode?: number[];
}

export const GameStorage = {
  async saveCurrentGame(gameState: SavedGameState): Promise<void> {
    try {
      await AsyncStorage.setItem(CURRENT_GAME_KEY, JSON.stringify(gameState));
    } catch (error) {
      console.error('Error saving current game:', error);
    }
  },

  async getCurrentGame(): Promise<SavedGameState | null> {
    try {
      const data = await AsyncStorage.getItem(CURRENT_GAME_KEY);
      if (data) {
        return JSON.parse(data) as SavedGameState;
      }
      return null;
    } catch (error) {
      console.error('Error getting current game:', error);
      return null;
    }
  },

  async clearCurrentGame(): Promise<void> {
    try {
      await AsyncStorage.removeItem(CURRENT_GAME_KEY);
    } catch (error) {
      console.error('Error clearing current game:', error);
    }
  },
};

