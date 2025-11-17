import React, { useState } from 'react';
import { View, Text, Pressable, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { GameIdDisplayProps } from '../../types/components';
import { formatGameId } from '../../utils/gameUtils';
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZES, FONT_WEIGHTS } from '../../utils/constants';

/**
 * Game ID display component with copy to clipboard functionality
 */
const GameIdDisplay: React.FC<GameIdDisplayProps> = ({
  gameId,
  onCopy,
  style,
  showLabel = true,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await Clipboard.setStringAsync(gameId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      onCopy?.();
    } catch (error) {
      console.error('Failed to copy game ID:', error);
    }
  };

  return (
    <View style={[styles.container, style]}>
      {showLabel && (
        <Text style={styles.label}>Game ID</Text>
      )}
      <Pressable
        style={({ pressed }) => [
          styles.gameIdBox,
          pressed && styles.pressedBox,
        ]}
        onPress={handleCopy}
      >
        <Text style={styles.gameIdText}>{formatGameId(gameId)}</Text>
      </Pressable>
      {copied && (
        <Text style={styles.hint}>Copied to clipboard!</Text>
      )}
      {!copied && (
        <Text style={styles.hint}>Tap to copy</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  label: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text.secondary,
    marginBottom: SPACING.sm,
    fontWeight: FONT_WEIGHTS.semibold,
  },
  gameIdBox: {
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.xl,
    borderRadius: BORDER_RADIUS.md,
    marginBottom: SPACING.xs,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  pressedBox: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },
  gameIdText: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: FONT_WEIGHTS.bold,
    color: COLORS.text.white,
    letterSpacing: 2,
  },
  hint: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.text.secondary,
    fontStyle: 'italic',
  },
});

export default GameIdDisplay;

