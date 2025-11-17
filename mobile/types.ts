export interface CreateGameRequest {
  secret_code: number[];
}

export interface CreateGameResponse {
  game_id: string;
  status: GameStatus;
}

export interface JoinGameResponse {
  game_id: string;
  status: GameStatus;
  message: string;
  role: PlayerRole | null;
}

export interface GuessResult {
  well_placed: number;
  misplaced: number;
}

export interface GuessResponse {
  guess: number[];
  result: GuessResult;
  is_correct: boolean;
  status: GameStatus;
}

export interface AttemptHistory {
  guess: number[];
  well_placed: number;
  misplaced: number;
}

export interface GameStatusResponse {
  game_id: string;
  status: GameStatus;
  attempts: AttemptHistory[];
  total_attempts: number;
  player_role: PlayerRole | null;
  creator_id: string | null;
  guesser_id: string | null;
  secret_code?: number[];
}

export type GameStatus = 'waiting' | 'active' | 'completed';

export type PlayerRole = 'creator' | 'guesser' | 'spectator';

export interface GameListItem {
  id: string;
  status: GameStatus;
  total_attempts: number;
  created_at: string;
  completed_at: string | null;
  is_active: boolean;
}

export interface ApiError {
  detail: string | Array<{
    type: string;
    loc: string[];
    msg: string;
    input: any;
  }>;
}

