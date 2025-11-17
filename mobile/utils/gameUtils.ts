import { GameStatus } from '../types';
import { COLORS, GAME_STATUS_COLORS } from './constants';

/**
 * Gets the color for a game result based on well-placed and misplaced counts
 * @param wellPlaced - Number of well-placed digits
 * @param misplaced - Number of misplaced digits
 * @returns Color string
 */
export const getResultColor = (wellPlaced: number, misplaced: number): string => {
  if (wellPlaced === 4) {
    return COLORS.success;
  }
  if (wellPlaced > 0 || misplaced > 0) {
    return COLORS.warning;
  }
  return COLORS.danger;
};

/**
 * Gets the color for a score based on number of attempts
 * @param attempts - Number of attempts
 * @returns Color string
 */
export const getScoreColor = (attempts: number): string => {
  if (attempts <= 2) {
    return COLORS.success;
  }
  if (attempts <= 4) {
    return COLORS.warning;
  }
  return COLORS.danger;
};

/**
 * Gets the color for a game status
 * @param status - Game status
 * @returns Color string
 */
export const getStatusColor = (status: GameStatus): string => {
  return GAME_STATUS_COLORS[status] || COLORS.text.secondary;
};

/**
 * Gets the label for a game status
 * @param status - Game status
 * @param isActive - Whether the game is currently active
 * @returns Status label string
 */
export const getStatusLabel = (status: GameStatus, isActive: boolean = false): string => {
  if (isActive && status === 'active') {
    return 'In Progress';
  }
  const labels: Record<GameStatus, string> = {
    waiting: 'Waiting',
    active: 'Active',
    completed: 'Completed',
  };
  return labels[status] || status;
};

/**
 * Validates a game ID format
 * @param gameId - Game ID string
 * @returns True if valid, false otherwise
 */
export const validateGameId = (gameId: string): boolean => {
  if (!gameId || gameId.trim().length === 0) {
    return false;
  }
  return gameId.trim().length >= 4;
};

/**
 * Formats a game ID for display
 * @param gameId - Game ID string
 * @returns Formatted game ID
 */
export const formatGameId = (gameId: string): string => {
  return gameId.trim().toUpperCase();
};

/**
 * Checks if a guess is correct (all 4 digits well-placed)
 * @param wellPlaced - Number of well-placed digits
 * @returns True if guess is correct
 */
export const isCorrectGuess = (wellPlaced: number): boolean => {
  return wellPlaced === 4;
};

/**
 * Gets the border color for an attempt card based on result
 * @param wellPlaced - Number of well-placed digits
 * @param misplaced - Number of misplaced digits
 * @returns Border color string
 */
export const getAttemptBorderColor = (wellPlaced: number, misplaced: number): string => {
  if (wellPlaced === 4) {
    return COLORS.success;
  }
  if (wellPlaced > 0 || misplaced > 0) {
    return COLORS.warning;
  }
  return COLORS.border.medium;
};

