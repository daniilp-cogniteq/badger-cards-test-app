import { useState, useEffect, useCallback } from 'react';
import { api } from '../api';
import { GameStatusResponse } from '../types';

interface UseGameStatusResult {
  gameStatus: GameStatusResponse | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

/**
 * Hook for fetching and caching game status
 */
export const useGameStatus = (gameId: string | null): UseGameStatusResult => {
  const [gameStatus, setGameStatus] = useState<GameStatusResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchGameStatus = useCallback(async () => {
    if (!gameId) {
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const status = await api.getGameStatus(gameId);
      setGameStatus(status);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch game status';
      setError(errorMessage);
      setGameStatus(null);
    } finally {
      setLoading(false);
    }
  }, [gameId]);

  useEffect(() => {
    fetchGameStatus();
  }, [fetchGameStatus]);

  return {
    gameStatus,
    loading,
    error,
    refetch: fetchGameStatus,
  };
};

