import { ReactNode } from 'react';
import { StyleProp, ViewStyle, TextStyle } from 'react-native';
import { GameStatus } from '../types';

export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'cancel';
export type ButtonSize = 'small' | 'medium' | 'large';

export interface ButtonProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  onPress?: () => void;
  disabled?: boolean;
  loading?: boolean;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  testID?: string;
}

export interface StatusBadgeProps {
  status: GameStatus;
  isActive?: boolean;
  style?: StyleProp<ViewStyle>;
}

export interface GameIdDisplayProps {
  gameId: string;
  onCopy?: () => void;
  style?: StyleProp<ViewStyle>;
  showLabel?: boolean;
}

export interface AttemptCardProps {
  attempt: {
    guess: number[];
    well_placed: number;
    misplaced: number;
  };
  attemptNumber: number;
  showWinBadge?: boolean;
  style?: StyleProp<ViewStyle>;
}

export interface LoadingSpinnerProps {
  message?: string;
  size?: 'small' | 'large';
  style?: StyleProp<ViewStyle>;
}

export interface ErrorDisplayProps {
  error: string;
  onRetry?: () => void;
  style?: StyleProp<ViewStyle>;
}

export interface EmptyStateProps {
  title: string;
  message?: string;
  icon?: ReactNode;
  style?: StyleProp<ViewStyle>;
}

