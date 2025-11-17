import React from 'react';
import { Pressable, Text, ActivityIndicator, StyleSheet, StyleProp, ViewStyle, TextStyle } from 'react-native';
import { ButtonProps, ButtonVariant, ButtonSize } from '../../types/components';
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZES, FONT_WEIGHTS } from '../../utils/constants';

/**
 * Universal button component with support for variants, sizes, and states
 */
const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'medium',
  onPress,
  disabled = false,
  loading = false,
  children,
  style,
  textStyle,
  testID,
}) => {
  const isDisabled = disabled || loading;

  const getVariantStyles = (): { backgroundColor: string; textColor: string } => {
    switch (variant) {
      case 'primary':
        return { backgroundColor: COLORS.primary, textColor: COLORS.text.white };
      case 'secondary':
        return { backgroundColor: COLORS.secondary, textColor: COLORS.text.white };
      case 'danger':
        return { backgroundColor: COLORS.danger, textColor: COLORS.text.white };
      case 'cancel':
        return { backgroundColor: COLORS.cancel, textColor: COLORS.text.white };
      default:
        return { backgroundColor: COLORS.primary, textColor: COLORS.text.white };
    }
  };

  const getSizeStyles = () => {
    switch (size) {
      case 'small':
        return {
          paddingVertical: SPACING.sm,
          paddingHorizontal: SPACING.md,
          fontSize: FONT_SIZES.sm,
        };
      case 'large':
        return {
          paddingVertical: SPACING.lg,
          paddingHorizontal: SPACING.xxl,
          fontSize: FONT_SIZES.lg,
        };
      default:
        return {
          paddingVertical: SPACING.md,
          paddingHorizontal: SPACING.xl,
          fontSize: FONT_SIZES.md,
        };
    }
  };

  const variantStyles = getVariantStyles();
  const sizeStyles = getSizeStyles();

  return (
    <Pressable
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: isDisabled ? COLORS.disabled : variantStyles.backgroundColor,
          paddingVertical: sizeStyles.paddingVertical,
          paddingHorizontal: sizeStyles.paddingHorizontal,
          borderRadius: BORDER_RADIUS.md,
        },
        pressed && !isDisabled && styles.pressedButton,
        style,
      ]}
      onPress={onPress}
      disabled={isDisabled}
      testID={testID}
    >
      {loading ? (
        <ActivityIndicator color={variantStyles.textColor} size="small" />
      ) : (
        <Text
          style={[
            styles.buttonText,
            {
              color: variantStyles.textColor,
              fontSize: sizeStyles.fontSize,
            },
            textStyle,
          ]}
        >
          {children}
        </Text>
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  pressedButton: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },
  buttonText: {
    fontWeight: FONT_WEIGHTS.bold,
    textAlign: 'center',
  },
});

export default Button;

