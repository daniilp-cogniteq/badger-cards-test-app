import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, Pressable, RefreshControl } from 'react-native';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import type { RouteProp } from '@react-navigation/native';
import { api } from '../api';
import { GameHistory, HistoryStackParamList } from '../navigation.types';
import { GameListItem } from '../types';
import StatusBadge from '../components/common/StatusBadge';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorDisplay from '../components/common/ErrorDisplay';
import EmptyState from '../components/common/EmptyState';
import Button from '../components/common/Button';
import { commonStyles } from '../styles/commonStyles';
import { formatDateTime, getRelativeTime } from '../utils/dateUtils';
import { getScoreColor, getStatusColor } from '../utils/gameUtils';
import { COLORS, SPACING, FONT_SIZES, FONT_WEIGHTS } from '../utils/constants';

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

  useFocusEffect(
    React.useCallback(() => {
      loadGames();
    }, [])
  );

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
      navigation.navigate('GameJoinOptions', { gameId: game.id });
    } else if (!game.is_active) {
      const fullGameData = await api.getGameHistory(20);
      const fullGame = fullGameData.find(g => g.id === game.id);
      if (fullGame) {
        navigation.navigate('GameDetail', { game: fullGame });
      }
    }
  };

  const renderGameItem = ({ item }: { item: GameListItem }) => {
    return (
      <Pressable
        style={({ pressed }) => [
          commonStyles.card,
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
          <StatusBadge status={item.status} isActive={item.is_active} />
        </View>

        <View style={styles.gameInfo}>
          <View style={commonStyles.row}>
            <Text style={commonStyles.label}>Attempts:</Text>
            <Text style={[commonStyles.value, { color: getScoreColor(item.total_attempts) }]}>
              {item.total_attempts}
            </Text>
          </View>

          <View style={commonStyles.row}>
            <Text style={commonStyles.label}>Created:</Text>
            <Text style={commonStyles.value}>{getRelativeTime(item.created_at)}</Text>
          </View>

          {item.completed_at && (
            <View style={commonStyles.row}>
              <Text style={commonStyles.label}>Completed:</Text>
              <Text style={commonStyles.value}>{getRelativeTime(item.completed_at)}</Text>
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
      <View style={commonStyles.centeredContainer}>
        <LoadingSpinner message="Loading history..." />
      </View>
    );
  }

  if (error) {
    return (
      <View style={commonStyles.centeredContainer}>
        <ErrorDisplay error={error} onRetry={loadGames} />
      </View>
    );
  }

  if (games.length === 0) {
    return (
      <View style={commonStyles.centeredContainer}>
        <EmptyState
          title="No games yet"
          message="Play some games and they will appear here!"
        />
      </View>
    );
  }

  return (
    <View style={commonStyles.container}>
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
  listContent: {
    padding: SPACING.md,
  },
  gameCardPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },
  activeGameCard: {
    borderWidth: 2,
    borderColor: COLORS.warning,
    backgroundColor: '#fffbf5',
  },
  liveBadge: {
    position: 'absolute',
    top: -8,
    right: -8,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.danger,
    paddingHorizontal: SPACING.xs,
    paddingVertical: SPACING.xs / 2,
    borderRadius: 12,
    gap: SPACING.xs / 2,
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
    backgroundColor: COLORS.text.white,
  },
  liveText: {
    color: COLORS.text.white,
    fontSize: FONT_SIZES.xs,
    fontWeight: FONT_WEIGHTS.bold,
  },
  gameHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  gameId: {
    fontSize: FONT_SIZES.sm,
    fontWeight: FONT_WEIGHTS.semibold,
    color: COLORS.text.secondary,
  },
  gameInfo: {
    gap: SPACING.xs,
  },
  tapHint: {
    marginTop: SPACING.sm,
    fontSize: FONT_SIZES.xs,
    color: COLORS.border.medium,
    fontStyle: 'italic',
    textAlign: 'center',
  },
});

export default HistoryScreen;
