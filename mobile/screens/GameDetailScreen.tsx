import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import { HistoryStackParamList } from '../navigation.types';
import AttemptCard from '../components/common/AttemptCard';
import StatusBadge from '../components/common/StatusBadge';
import Button from '../components/common/Button';
import { commonStyles } from '../styles/commonStyles';
import { formatDateTime, getDuration } from '../utils/dateUtils';
import { COLORS, SPACING, FONT_SIZES, FONT_WEIGHTS } from '../utils/constants';

type GameDetailRouteProp = RouteProp<HistoryStackParamList, 'GameDetail'>;
type GameDetailNavigationProp = StackNavigationProp<HistoryStackParamList, 'GameDetail'>;

const GameDetailScreen: React.FC = () => {
  const route = useRoute<GameDetailRouteProp>();
  const navigation = useNavigation<GameDetailNavigationProp>();
  const game = route.params.game;

  return (
    <View style={commonStyles.container}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={commonStyles.title}>Game Details</Text>
          <Text style={styles.gameId}>{game.id.toUpperCase()}</Text>
        </View>

        <View style={commonStyles.section}>
          <Text style={commonStyles.sectionTitle}>Game Information</Text>
          
          <View style={commonStyles.card}>
            <View style={commonStyles.row}>
              <Text style={commonStyles.label}>Secret Code:</Text>
              <Text style={styles.secretCode}>{game.secret_code.join(' ')}</Text>
            </View>

            <View style={commonStyles.row}>
              <Text style={commonStyles.label}>Status:</Text>
              <StatusBadge status={game.status} />
            </View>

            <View style={commonStyles.row}>
              <Text style={commonStyles.label}>Total Attempts:</Text>
              <Text style={commonStyles.value}>{game.total_attempts}</Text>
            </View>

            <View style={commonStyles.row}>
              <Text style={commonStyles.label}>Duration:</Text>
              <Text style={commonStyles.value}>
                {getDuration(game.created_at, game.completed_at)}
              </Text>
            </View>

            <View style={commonStyles.row}>
              <Text style={commonStyles.label}>Created:</Text>
              <Text style={styles.dateValue}>{formatDateTime(game.created_at)}</Text>
            </View>

            {game.completed_at && (
              <View style={commonStyles.row}>
                <Text style={commonStyles.label}>Completed:</Text>
                <Text style={styles.dateValue}>{formatDateTime(game.completed_at)}</Text>
              </View>
            )}
          </View>
        </View>

        <View style={commonStyles.section}>
          <Text style={commonStyles.sectionTitle}>Attempt History</Text>
          
          {game.attempts.map((attempt, index) => (
            <AttemptCard
              key={index}
              attempt={attempt}
              attemptNumber={index + 1}
              showWinBadge={attempt.well_placed === 4}
            />
          ))}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Button variant="primary" size="large" onPress={() => navigation.goBack()}>
          Close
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
  header: {
    alignItems: 'center',
    marginBottom: SPACING.xxl,
  },
  gameId: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.secondary,
    fontWeight: FONT_WEIGHTS.semibold,
  },
  secretCode: {
    fontSize: FONT_SIZES.lg,
    fontWeight: FONT_WEIGHTS.bold,
    color: COLORS.primary,
    letterSpacing: 3,
  },
  dateValue: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.text.primary,
  },
  footer: {
    padding: SPACING.xl,
    backgroundColor: COLORS.background.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.border.light,
  },
});

export default GameDetailScreen;
