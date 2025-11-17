import React from 'react';
import { View, Text, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import { ErrorDisplayProps } from '../../types/components';
import Button from './Button';
import { COLORS, SPACING, FONT_SIZES } from '../../utils/constants';

/**
 * Error display component with optional retry button
 */
const ErrorDisplay: React.FC<ErrorDisplayProps> = ({ error, onRetry, style }) => {
  return (
    <View style={[styles.container, style]}>
      <Text style={styles.errorText}>{error}</Text>
      {onRetry && (
        <Button
          variant="primary"
          size="medium"
          onPress={onRetry}
          style={styles.retryButton}
        >
          Retry
        </Button>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: SPACING.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorText: {
    color: COLORS.danger,
    fontSize: FONT_SIZES.md,
    textAlign: 'center',
    marginBottom: SPACING.md,
  },
  retryButton: {
    marginTop: SPACING.md,
  },
});

export default ErrorDisplay;

