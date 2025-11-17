import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Pressable,
} from 'react-native';
import { api } from '../api';
import config from '../config';

interface Attempt {
  guess: number[];
  well_placed: number;
  misplaced: number;
}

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
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [status, setStatus] = useState<string>('waiting');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let intervalId: NodeJS.Timeout | null = null;

    const pollGameStatus = async () => {
      try {
        const gameStatus = await api.getGameStatus(gameId);
        setAttempts(gameStatus.attempts);
        setStatus(gameStatus.status);
        setError(null);

        if (gameStatus.status === 'completed') {
          if (intervalId) {
            clearInterval(intervalId);
            intervalId = null;
          }
          onGameComplete();
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load game status');
      } finally {
        setLoading(false);
      }
    };

    pollGameStatus();

    intervalId = setInterval(pollGameStatus, config.pollInterval);

    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [gameId, onGameComplete]);

  const getResultColor = (wellPlaced: number, misplaced: number) => {
    if (wellPlaced === 4) return '#2ecc71';
    if (wellPlaced >= 2) return '#f39c12';
    if (wellPlaced + misplaced >= 2) return '#e67e22';
    return '#e74c3c';
  };

  const isGameComplete = status === 'completed';
  const isWaiting = status === 'waiting';

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Your Secret Code</Text>
          <Text style={styles.secretCode}>{secretCode.join(' ')}</Text>
          <Text style={styles.gameId}>Game ID: {gameId.toUpperCase()}</Text>
        </View>

        <View style={styles.section}>
          <View style={styles.statusHeader}>
            <Text style={styles.sectionTitle}>Game Status</Text>
            <View style={[
              styles.statusBadge,
              isWaiting && styles.statusWaiting,
              status === 'active' && styles.statusActive,
              isGameComplete && styles.statusCompleted,
            ]}>
              <Text style={styles.statusText}>
                {isWaiting ? 'WAITING' : status === 'active' ? 'IN PROGRESS' : 'COMPLETED'}
              </Text>
            </View>
          </View>

          {isWaiting && (
            <View style={styles.waitingContainer}>
              <ActivityIndicator size="large" color="#3498db" />
              <Text style={styles.waitingText}>
                Waiting for Player 2 to join...
              </Text>
              <Text style={styles.waitingSubtext}>
                Share the Game ID above with another player
              </Text>
            </View>
          )}
        </View>

        {!isWaiting && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              Player 2's Attempts ({attempts.length})
            </Text>

            {attempts.length === 0 ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyText}>
                  No attempts yet. Player 2 is thinking...
                </Text>
              </View>
            ) : (
              attempts.map((attempt, index) => (
                <View
                  key={index}
                  style={[
                    styles.attemptCard,
                    { borderLeftColor: getResultColor(attempt.well_placed, attempt.misplaced) }
                  ]}
                >
                  <View style={styles.attemptHeader}>
                    <Text style={styles.attemptNumber}>Attempt #{index + 1}</Text>
                    {attempt.well_placed === 4 && (
                      <Text style={styles.winBadge}>✓ CORRECT!</Text>
                    )}
                  </View>

                  <View style={styles.attemptBody}>
                    <View style={styles.guessRow}>
                      <Text style={styles.attemptLabel}>Guess:</Text>
                      <Text style={styles.guessValue}>{attempt.guess.join(' ')}</Text>
                    </View>

                    <View style={styles.resultRow}>
                      <View style={styles.resultItem}>
                        <Text style={styles.resultLabel}>Well-placed 🎯</Text>
                        <Text style={styles.bullsValue}>{attempt.well_placed}</Text>
                      </View>
                      <View style={styles.resultItem}>
                        <Text style={styles.resultLabel}>Misplaced 🐮</Text>
                        <Text style={styles.cowsValue}>{attempt.misplaced}</Text>
                      </View>
                    </View>
                  </View>
                </View>
              ))
            )}
          </View>
        )}

        {error && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {!isGameComplete && !isWaiting && (
          <View style={styles.loadingFooter}>
            <ActivityIndicator size="small" color="#3498db" />
            <Text style={styles.loadingText}>
              Waiting for Player 2's next move...
            </Text>
          </View>
        )}

        {isGameComplete && (
          <View style={styles.completeContainer}>
            <Text style={styles.completeTitle}>🎉 Game Complete!</Text>
            <Text style={styles.completeText}>
              Player 2 cracked your code in {attempts.length} attempts
            </Text>
          </View>
        )}
      </ScrollView>

      <View style={styles.footer}>
        <Pressable
          style={({ pressed }) => [
            styles.cancelButton,
            pressed && styles.cancelButtonPressed,
          ]}
          onPress={onCancel}
        >
          <Text style={styles.cancelButtonText}>
            {isGameComplete ? 'Done' : 'Cancel Game'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f7f9fc',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
  },
  header: {
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  title: {
    fontSize: 18,
    color: '#7f8c8d',
    marginBottom: 10,
  },
  secretCode: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#3498db',
    letterSpacing: 8,
    marginBottom: 15,
  },
  gameId: {
    fontSize: 14,
    color: '#95a5a6',
    fontWeight: '600',
  },
  section: {
    marginBottom: 20,
  },
  statusHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusWaiting: {
    backgroundColor: '#f39c12',
  },
  statusActive: {
    backgroundColor: '#3498db',
  },
  statusCompleted: {
    backgroundColor: '#2ecc71',
  },
  statusText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  waitingContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 30,
    alignItems: 'center',
  },
  waitingText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2c3e50',
    marginTop: 15,
    textAlign: 'center',
  },
  waitingSubtext: {
    fontSize: 14,
    color: '#7f8c8d',
    marginTop: 8,
    textAlign: 'center',
  },
  emptyState: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 30,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#7f8c8d',
    textAlign: 'center',
  },
  attemptCard: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    marginBottom: 12,
    borderLeftWidth: 4,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  attemptHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  attemptNumber: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  winBadge: {
    backgroundColor: '#2ecc71',
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  attemptBody: {
    gap: 10,
  },
  guessRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  attemptLabel: {
    fontSize: 13,
    color: '#7f8c8d',
  },
  guessValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2c3e50',
    letterSpacing: 4,
  },
  resultRow: {
    flexDirection: 'row',
    gap: 10,
  },
  resultItem: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  resultLabel: {
    fontSize: 12,
    color: '#7f8c8d',
    marginBottom: 4,
  },
  bullsValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2ecc71',
  },
  cowsValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#f39c12',
  },
  loadingFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    gap: 10,
  },
  loadingText: {
    fontSize: 14,
    color: '#7f8c8d',
    fontStyle: 'italic',
  },
  completeContainer: {
    backgroundColor: '#d5f4e6',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    marginTop: 10,
  },
  completeTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#27ae60',
    marginBottom: 10,
  },
  completeText: {
    fontSize: 16,
    color: '#2c3e50',
    textAlign: 'center',
  },
  errorContainer: {
    backgroundColor: '#fee',
    borderRadius: 8,
    padding: 15,
    marginTop: 10,
  },
  errorText: {
    color: '#e74c3c',
    fontSize: 14,
    textAlign: 'center',
  },
  footer: {
    padding: 20,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#ecf0f1',
  },
  cancelButton: {
    backgroundColor: '#e74c3c',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  cancelButtonPressed: {
    opacity: 0.8,
  },
  cancelButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default SpectatorScreen;

