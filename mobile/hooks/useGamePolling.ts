import { useState, useEffect, useRef } from 'react';
import { api } from '../api';
import { GameStatusResponse, AttemptHistory, GameStatus } from '../types';
import config from '../config';

interface UseGamePollingResult {
  attempts: AttemptHistory[];
  status: GameStatus;
  loading: boolean;
  error: string | null;
  gameStatus: GameStatusResponse | null;
}

interface UseGamePollingOptions {
  gameId: string;
  pollInterval?: number;
  onComplete?: () => void;
  enabled?: boolean;
}

/**
 * Hook for polling game status with automatic cleanup
 */
export const useGamePolling = ({
  gameId,
  pollInterval = config.pollInterval,
  onComplete,
  enabled = true,
}: UseGamePollingOptions): UseGamePollingResult => {
  const [attempts, setAttempts] = useState<AttemptHistory[]>([]);
  const [status, setStatus] = useState<GameStatus>('waiting');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [gameStatus, setGameStatus] = useState<GameStatusResponse | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!enabled || !gameId) {
      return;
    }

    let isMounted = true;

    const pollGameStatus = async () => {
      try {
        const gameStatusData = await api.getGameStatus(gameId);
        if (!isMounted) return;
        
        setAttempts(gameStatusData.attempts);
        setStatus(gameStatusData.status);
        setGameStatus(gameStatusData);
        setError(null);

        if (gameStatusData.status === 'completed') {
          if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
          }
          onComplete?.();
        }
      } catch (err) {
        if (!isMounted) return;
        
        const errorMessage = err instanceof Error ? err.message : 'Failed to fetch game status';
        setError(errorMessage);
        
        if (err instanceof Error && (err.message.includes('404') || err.message.includes('not found'))) {
          setAttempts((prevAttempts) => {
            if (prevAttempts.length > 0) {
              setStatus('completed');
              onComplete?.();
            }
            return prevAttempts;
          });
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    pollGameStatus();

    intervalRef.current = setInterval(pollGameStatus, pollInterval);

    return () => {
      isMounted = false;
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [gameId, pollInterval, onComplete, enabled]);

  return {
    attempts,
    status,
    loading,
    error,
    gameStatus,
  };
};

