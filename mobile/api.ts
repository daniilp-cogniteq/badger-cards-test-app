import config from './config';
import {
  CreateGameResponse,
  JoinGameResponse,
  GuessResponse,
  GameStatusResponse,
  GameListItem,
  ApiError,
} from './types';
import { PlayerStorage } from './utils/playerStorage';

class BadgerCardsApi {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  private async request<T>(
    endpoint: string,
    options?: RequestInit
  ): Promise<T> {
    try {
      const playerId = await PlayerStorage.getPlayerId();
      
      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          'X-Player-ID': playerId,
          ...options?.headers,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        const error: ApiError = data;
        throw new Error(
          typeof error.detail === 'string'
            ? error.detail
            : JSON.stringify(error.detail)
        );
      }

      return data;
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('Unknown error occurred');
    }
  }

  async createGame(secretCode: number[]): Promise<CreateGameResponse> {
    return this.request<CreateGameResponse>('/api/v1/games', {
      method: 'POST',
      body: JSON.stringify({ secret_code: secretCode }),
    });
  }

  async joinGame(gameId: string, role: 'guesser' | 'spectator' = 'guesser'): Promise<JoinGameResponse> {
    return this.request<JoinGameResponse>(`/api/v1/games/${gameId}/join`, {
      method: 'POST',
      body: JSON.stringify({ game_id: gameId, role }),
    });
  }

  async makeGuess(gameId: string, guess: number[]): Promise<GuessResponse> {
    return this.request<GuessResponse>(`/api/v1/games/${gameId}/guess`, {
      method: 'POST',
      body: JSON.stringify({ guess }),
    });
  }

  async getGameStatus(gameId: string): Promise<GameStatusResponse> {
    return this.request<GameStatusResponse>(`/api/v1/games/${gameId}`);
  }

  async getGameHistory(limit: number = 10): Promise<any[]> {
    return this.request<any[]>(`/api/v1/games/history/list?limit=${limit}`);
  }

  async getAllGames(limit: number = 20): Promise<GameListItem[]> {
    return this.request<GameListItem[]>(`/api/v1/games/all/list?limit=${limit}`);
  }

  async healthCheck(): Promise<{ status: string }> {
    return this.request<{ status: string }>('/health');
  }
}

export const api = new BadgerCardsApi(config.apiBaseUrl);

