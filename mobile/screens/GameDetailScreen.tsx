import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import { HistoryStackParamList } from '../navigation.types';

type GameDetailRouteProp = RouteProp<HistoryStackParamList, 'GameDetail'>;
type GameDetailNavigationProp = StackNavigationProp<HistoryStackParamList, 'GameDetail'>;

const GameDetailScreen: React.FC = () => {
  const route = useRoute<GameDetailRouteProp>();
  const navigation = useNavigation<GameDetailNavigationProp>();
  const game = route.params.game;
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
  };

  const getDuration = () => {
    if (!game.completed_at) return 'N/A';
    const start = new Date(game.created_at);
    const end = new Date(game.completed_at);
    const diff = end.getTime() - start.getTime();
    const minutes = Math.floor(diff / 60000);
    const seconds = Math.floor((diff % 60000) / 1000);
    return `${minutes}m ${seconds}s`;
  };

  const getResultColor = (wellPlaced: number, misplaced: number) => {
    if (wellPlaced === 4) return '#2ecc71';
    if (wellPlaced >= 2) return '#f39c12';
    if (wellPlaced + misplaced >= 2) return '#e67e22';
    return '#e74c3c';
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Game Details</Text>
          <Text style={styles.gameId}>{game.id.toUpperCase()}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Game Information</Text>
          
          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <Text style={styles.label}>Secret Code:</Text>
              <Text style={styles.secretCode}>{game.secret_code.join(' ')}</Text>
            </View>

            <View style={styles.infoRow}>
              <Text style={styles.label}>Status:</Text>
              <Text style={[styles.value, styles.statusCompleted]}>
                {game.status.toUpperCase()}
              </Text>
            </View>

            <View style={styles.infoRow}>
              <Text style={styles.label}>Total Attempts:</Text>
              <Text style={styles.value}>{game.total_attempts}</Text>
            </View>

            <View style={styles.infoRow}>
              <Text style={styles.label}>Duration:</Text>
              <Text style={styles.value}>{getDuration()}</Text>
            </View>

            <View style={styles.infoRow}>
              <Text style={styles.label}>Created:</Text>
              <Text style={styles.dateValue}>{formatDate(game.created_at)}</Text>
            </View>

            {game.completed_at && (
              <View style={styles.infoRow}>
                <Text style={styles.label}>Completed:</Text>
                <Text style={styles.dateValue}>{formatDate(game.completed_at)}</Text>
              </View>
            )}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Attempt History</Text>
          
          {game.attempts.map((attempt, index) => (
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
                  <Text style={styles.winBadge}>✓ WIN</Text>
                )}
              </View>

              <View style={styles.attemptBody}>
                <View style={styles.guessRow}>
                  <Text style={styles.attemptLabel}>Guess:</Text>
                  <Text style={styles.guessValue}>{attempt.guess.join(' ')}</Text>
                </View>

                <View style={styles.resultRow}>
                  <View style={styles.resultItem}>
                    <Text style={styles.resultLabel}>Well-placed (🎯)</Text>
                    <Text style={styles.bullsValue}>{attempt.well_placed}</Text>
                  </View>
                  <View style={styles.resultItem}>
                    <Text style={styles.resultLabel}>Misplaced (🐮)</Text>
                    <Text style={styles.cowsValue}>{attempt.misplaced}</Text>
                  </View>
                </View>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Pressable
          style={({ pressed }) => [
            styles.closeButton,
            pressed && styles.closeButtonPressed,
          ]}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.closeButtonText}>Close</Text>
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
    marginBottom: 25,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 5,
  },
  gameId: {
    fontSize: 14,
    color: '#7f8c8d',
    fontWeight: '600',
  },
  section: {
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 12,
  },
  infoCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 15,
    gap: 12,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontSize: 14,
    color: '#7f8c8d',
    fontWeight: '500',
  },
  value: {
    fontSize: 14,
    color: '#2c3e50',
    fontWeight: '600',
  },
  dateValue: {
    fontSize: 12,
    color: '#2c3e50',
  },
  secretCode: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#3498db',
    letterSpacing: 3,
  },
  statusCompleted: {
    color: '#2ecc71',
  },
  attemptCard: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    marginBottom: 12,
    borderLeftWidth: 4,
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
    letterSpacing: 2,
  },
  resultRow: {
    flexDirection: 'row',
    gap: 15,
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
  footer: {
    padding: 20,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#ecf0f1',
  },
  closeButton: {
    backgroundColor: '#3498db',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  closeButtonPressed: {
    opacity: 0.8,
  },
  closeButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default GameDetailScreen;

