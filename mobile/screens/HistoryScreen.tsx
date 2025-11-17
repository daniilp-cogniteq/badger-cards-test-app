import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  Pressable,
  RefreshControl,
} from 'react-native';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import type { RouteProp } from '@react-navigation/native';
import { api } from '../api';
import { GameHistory, HistoryStackParamList } from '../navigation.types';
import { GameListItem } from '../types';

type HistoryScreenNavigationProp = StackNavigationProp<HistoryStackParamList, 'HistoryList'>;
type HistoryScreenRouteProp = RouteProp<HistoryStackParamList, 'HistoryList'>;

interface HistoryScreenProps {}

const HistoryScreen: React.FC<HistoryScreenProps> = () => {
  const navigation = useNavigation<HistoryScreenNavigationProp>();
  const route = useRoute<HistoryScreenRouteProp>();
  const [games, setGames] = useState<GameListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadGames = async () => {
    try {
      setError(null);
      const data = await api.getAllGames(20);
      setGames(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load games');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadGames();
  }, []);

  // Refresh games when screen is focused
  useFocusEffect(
    React.useCallback(() => {
      loadGames();
    }, [])
  );

  // Show game details if gameIdToShow is provided
  useEffect(() => {
    const gameIdToShow = route.params?.gameIdToShow;
    if (gameIdToShow) {
      const showGameDetails = async () => {
        try {
          const fullGameData = await api.getGameHistory(20);
          const fullGame = fullGameData.find(g => g.id === gameIdToShow);
          if (fullGame) {
            navigation.navigate('GameDetail', { game: fullGame });
          }
        } catch (error) {
          console.error('Error loading game details:', error);
        }
      };
      showGameDetails();
    }
  }, [route.params?.gameIdToShow, navigation]);

  const onRefresh = () => {
    setRefreshing(true);
    loadGames();
  };

  const handleGamePress = async (game: GameListItem) => {
    if (game.is_active) {
      // Show join options screen - backend will handle role checking
      navigation.navigate('GameJoinOptions', { gameId: game.id });
    } else if (!game.is_active) {
      const fullGameData = await api.getGameHistory(20);
      const fullGame = fullGameData.find(g => g.id === game.id);
      if (fullGame) {
        navigation.navigate('GameDetail', { game: fullGame });
      }
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const getScoreColor = (attempts: number) => {
    if (attempts <= 3) return '#2ecc71';
    if (attempts <= 5) return '#f39c12';
    if (attempts <= 7) return '#e67e22';
    return '#e74c3c';
  };

  const renderGameItem = ({ item }: { item: GameListItem }) => {
    const getStatusColor = () => {
      if (item.status === 'completed') return '#2ecc71';
      if (item.status === 'active') return '#f39c12';
      return '#94a3b8';
    };

    const getStatusLabel = () => {
      if (item.is_active) {
        return item.status === 'active' ? 'LIVE' : 'WAITING';
      }
      return 'COMPLETED';
    };

    return (
      <Pressable
        style={({ pressed }) => [
          styles.gameCard,
          pressed && styles.gameCardPressed,
          item.is_active && styles.activeGameCard,
        ]}
        onPress={() => handleGamePress(item)}
      >
        {item.is_active && (
          <View style={styles.liveBadge}>
            <View style={styles.liveDot} />
            <Text style={styles.liveText}>LIVE</Text>
          </View>
        )}

        <View style={styles.gameHeader}>
          <Text style={styles.gameId}>
            {item.id.toUpperCase().substring(0, 8)}...
          </Text>
          <View style={[styles.badge, { backgroundColor: getStatusColor() }]}>
            <Text style={styles.badgeText}>{getStatusLabel()}</Text>
          </View>
        </View>

        <View style={styles.gameInfo}>
          <View style={styles.infoRow}>
            <Text style={styles.label}>Attempts:</Text>
            <Text style={[styles.value, { color: getScoreColor(item.total_attempts) }]}>
              {item.total_attempts}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.label}>Created:</Text>
            <Text style={styles.value}>{formatDate(item.created_at)}</Text>
          </View>

          {item.completed_at && (
            <View style={styles.infoRow}>
              <Text style={styles.label}>Completed:</Text>
              <Text style={styles.value}>{formatDate(item.completed_at)}</Text>
            </View>
          )}
        </View>

        <Text style={styles.tapHint}>
          {item.is_active ? 'Tap to watch game' : 'Tap to view details'}
        </Text>
      </Pressable>
    );
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#3498db" />
        <Text style={styles.loadingText}>Loading history...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>{error}</Text>
        <Pressable style={styles.retryButton} onPress={loadGames}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </Pressable>
      </View>
    );
  }

  if (games.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.emptyText}>No completed games yet</Text>
        <Text style={styles.emptySubtext}>
          Play some games and they will appear here!
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={games}
        renderItem={renderGameItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f7f9fc',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f7f9fc',
    padding: 20,
  },
  listContent: {
    padding: 15,
  },
  gameCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  gameCardPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },
  activeGameCard: {
    borderWidth: 2,
    borderColor: '#f39c12',
    backgroundColor: '#fffbf5',
  },
  liveBadge: {
    position: 'absolute',
    top: -8,
    right: -8,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e74c3c',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#fff',
  },
  liveText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  gameHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  gameId: {
    fontSize: 14,
    fontWeight: '600',
    color: '#7f8c8d',
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  gameInfo: {
    gap: 8,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontSize: 14,
    color: '#95a5a6',
    fontWeight: '500',
  },
  value: {
    fontSize: 14,
    color: '#2c3e50',
  },
  secretCode: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#3498db',
    letterSpacing: 2,
  },
  status: {
    fontSize: 14,
    fontWeight: '600',
    color: '#95a5a6',
  },
  statusCompleted: {
    color: '#2ecc71',
  },
  tapHint: {
    marginTop: 10,
    fontSize: 12,
    color: '#bdc3c7',
    fontStyle: 'italic',
    textAlign: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#7f8c8d',
  },
  errorText: {
    fontSize: 16,
    color: '#e74c3c',
    textAlign: 'center',
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: '#3498db',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 10,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  emptyText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 10,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#7f8c8d',
    textAlign: 'center',
  },
});

export default HistoryScreen;

