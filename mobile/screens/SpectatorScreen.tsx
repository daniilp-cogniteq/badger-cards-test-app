import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useGamePolling } from '../hooks/useGamePolling';
import GameIdDisplay from '../components/common/GameIdDisplay';
import StatusBadge from '../components/common/StatusBadge';
import AttemptCard from '../components/common/AttemptCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorDisplay from '../components/common/ErrorDisplay';
import EmptyState from '../components/common/EmptyState';
import Button from '../components/common/Button';
import { commonStyles } from '../styles/commonStyles';
import { COLORS, SPACING, FONT_SIZES, FONT_WEIGHTS } from '../utils/constants';

interface SpectatorScreenProps {
  gameId: string;
  secretCode: number[];
  onGameComplete: () => void;
  onCancel: () => void;
}

const SpectatorScreen: React.FC<SpectatorScreenProps> = ({
  gameId,
  secretCode,
  onGameComplete,
  onCancel,
}) => {
  const { attempts, status, loading, error } = useGamePolling({
    gameId,
    onComplete: onGameComplete,
    enabled: true,
  });

  const isGameComplete = status === 'completed';
  const isWaiting = status === 'waiting';

  if (loading && attempts.length === 0) {
    return (
      <View style={commonStyles.container}>
        <LoadingSpinner message="Loading game status..." />
      </View>
    );
  }

  return (
    <View style={commonStyles.container}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        <View style={commonStyles.card}>
          <Text style={styles.title}>Your Secret Code</Text>
          <Text style={styles.secretCode}>{secretCode.join(' ')}</Text>
          <GameIdDisplay gameId={gameId} showLabel={false} style={styles.gameIdContainer} />
        </View>

        <View style={commonStyles.section}>
          <View style={styles.statusHeader}>
            <Text style={commonStyles.sectionTitle}>Game Status</Text>
            <StatusBadge status={status} isActive={status === 'active'} />
          </View>

          {isWaiting && (
            <View style={styles.waitingContainer}>
              <LoadingSpinner message="Waiting for Player 2 to join..." />
              <Text style={styles.waitingSubtext}>
                Share the Game ID above with another player
              </Text>
            </View>
          )}
        </View>

        {!isWaiting && (
          <View style={commonStyles.section}>
            <Text style={commonStyles.sectionTitle}>
              Player 2's Attempts ({attempts.length})
            </Text>

            {attempts.length === 0 ? (
              <EmptyState
                title="No attempts yet"
                message="Player 2 is thinking..."
              />
            ) : (
              attempts.map((attempt, index) => (
                <AttemptCard
                  key={index}
                  attempt={attempt}
                  attemptNumber={index + 1}
                  showWinBadge={attempt.well_placed === 4}
                />
              ))
            )}
          </View>
        )}

        {error && (
          <ErrorDisplay error={error} style={styles.errorContainer} />
        )}

        {!isGameComplete && !isWaiting && attempts.length > 0 && (
          <View style={styles.loadingFooter}>
            <LoadingSpinner size="small" message="Waiting for Player 2's next move..." />
          </View>
        )}

        {isGameComplete && (
          <View style={styles.completeContainer}>
            <Text style={styles.completeTitle}>🎉 Game Complete!</Text>
            <Text style={styles.completeText}>
              Player 2 cracked your code in {attempts.length} attempt{attempts.length !== 1 ? 's' : ''}
            </Text>
          </View>
        )}
      </ScrollView>

      <View style={styles.footer}>
        <Button
          variant="danger"
          size="large"
          onPress={onCancel}
        >
          {isGameComplete ? 'Done' : 'Cancel Game'}
        </Button>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  content: {
    padding: SPACING.xl,
  },
  title: {
    fontSize: FONT_SIZES.lg,
    color: COLORS.text.secondary,
    marginBottom: SPACING.sm,
    textAlign: 'center',
  },
  secretCode: {
    fontSize: FONT_SIZES.xxxl,
    fontWeight: FONT_WEIGHTS.bold,
    color: COLORS.primary,
    letterSpacing: 8,
    marginBottom: SPACING.md,
    textAlign: 'center',
  },
  gameIdContainer: {
    marginTop: SPACING.sm,
  },
  statusHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  waitingContainer: {
    ...commonStyles.card,
    padding: SPACING.xxxl,
    alignItems: 'center',
  },
  waitingSubtext: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.secondary,
    marginTop: SPACING.md,
    textAlign: 'center',
  },
  errorContainer: {
    marginTop: SPACING.sm,
  },
  loadingFooter: {
    padding: SPACING.xl,
  },
  completeContainer: {
    backgroundColor: '#d5f4e6',
    borderRadius: 12,
    padding: SPACING.xl,
    alignItems: 'center',
    marginTop: SPACING.sm,
  },
  completeTitle: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: FONT_WEIGHTS.bold,
    color: COLORS.secondaryDark,
    marginBottom: SPACING.sm,
  },
  completeText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text.primary,
    textAlign: 'center',
  },
  footer: {
    padding: SPACING.xl,
    backgroundColor: COLORS.background.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.border.light,
  },
});

export default SpectatorScreen;
