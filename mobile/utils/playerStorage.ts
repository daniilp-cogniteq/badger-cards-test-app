import AsyncStorage from '@react-native-async-storage/async-storage';

const PLAYER_ID_KEY = '@badger_cards_player_id';

export class PlayerStorage {
  private static playerId: string | null = null;

  static generatePlayerId(): string {
    return 'player_' + Math.random().toString(36).substr(2, 12) + Date.now().toString(36);
  }

  static async getPlayerId(): Promise<string> {
    if (this.playerId) {
      return this.playerId;
    }

    try {
      const storedId = await AsyncStorage.getItem(PLAYER_ID_KEY);
      if (storedId) {
        this.playerId = storedId;
        return storedId;
      }

      const newId = this.generatePlayerId();
      await AsyncStorage.setItem(PLAYER_ID_KEY, newId);
      this.playerId = newId;
      return newId;
    } catch (error) {
      console.error('Error managing player ID:', error);
      const fallbackId = this.generatePlayerId();
      this.playerId = fallbackId;
      return fallbackId;
    }
  }

  static async clearPlayerId(): Promise<void> {
    try {
      await AsyncStorage.removeItem(PLAYER_ID_KEY);
      this.playerId = null;
    } catch (error) {
      console.error('Error clearing player ID:', error);
    }
  }
}

