export interface GameHistory {
  id: string;
  secret_code: number[];
  attempts: Array<{
    guess: number[];
    well_placed: number;
    misplaced: number;
  }>;
  status: string;
  created_at: string;
  completed_at: string | null;
  total_attempts: number;
}

export type HistoryStackParamList = {
  HistoryList: { gameIdToShow?: string } | undefined;
  GameDetail: { game: GameHistory };
  GameJoinOptions: { gameId: string };
};

