import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

import { K } from '../theme/colors';
import { TEAM_COLORS, TEAM_NAMES } from '../theme/teamConfig';
import { Match } from '../types/match';

interface Props {
  match: Match;
  onPress: () => void;
}

function getWinnerLabel(winner: 'A' | 'B' | 'draw' | null): string {
  if (!winner) return '';
  if (winner === 'draw') return 'Seri';
  return `Tim ${TEAM_NAMES[winner] ?? winner} Menang`;
}

const MatchCard: React.FC<Props> = ({ match, onPress }) => {
  const isCompleted = match.status === 'completed';

  const colorA = TEAM_COLORS[match.teamA] ?? K.green;
  const colorB = TEAM_COLORS[match.teamB] ?? K.green;
  const nameA = `Tim ${TEAM_NAMES[match.teamA] ?? match.teamA}`;
  const nameB = `Tim ${TEAM_NAMES[match.teamB] ?? match.teamB}`;

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.8}>
      <View style={styles.card}>
        {/* Main row: Team A | Score/VS | Team B */}
        <View style={styles.mainRow}>
          {/* Team A */}
          <View style={styles.teamBox}>
            <View style={[styles.teamCircle, { backgroundColor: colorA }]}>
              <Text style={styles.teamLetter}>{match.teamA}</Text>
            </View>
            <Text style={styles.teamName}>{nameA}</Text>
          </View>

          {/* Center score/vs */}
          <View style={styles.centerBox}>
            {isCompleted ? (
              <Text style={styles.score}>
                {match.scoreA} - {match.scoreB}
              </Text>
            ) : (
              <Text style={styles.vs}>VS</Text>
            )}
          </View>

          {/* Team B */}
          <View style={styles.teamBox}>
            <View style={[styles.teamCircle, { backgroundColor: colorB }]}>
              <Text style={styles.teamLetter}>{match.teamB}</Text>
            </View>
            <Text style={styles.teamName}>{nameB}</Text>
          </View>
        </View>

        {/* Bottom row: status pill + winner pill */}
        <View style={styles.footer}>
          {/* Status pill */}
          <View
            style={[
              styles.pill,
              isCompleted ? styles.pillCompleted : styles.pillScheduled,
            ]}
          >
            <View
              style={[
                styles.pillDot,
                { backgroundColor: isCompleted ? K.green : K.amber },
              ]}
            />
            <Text
              style={[
                styles.pillText,
                { color: isCompleted ? K.green : K.amber },
              ]}
            >
              {isCompleted ? 'Selesai' : 'Terjadwal'}
            </Text>
          </View>

          {/* Winner pill */}
          {isCompleted && match.winner && (
            <View style={styles.pillWinner}>
              <Text style={styles.pillWinnerText}>
                {getWinnerLabel(match.winner)}
              </Text>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: K.surface,
    borderWidth: 1,
    borderColor: K.border,
    borderRadius: 16,
    padding: 14,
    marginHorizontal: 16,
    marginBottom: 10,
  },
  mainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  teamBox: {
    flex: 1,
    alignItems: 'center',
  },
  teamCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  teamLetter: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  teamName: {
    color: K.textSecondary,
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
  centerBox: {
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 70,
  },
  score: {
    color: K.textPrimary,
    fontSize: 22,
    fontWeight: '800',
  },
  vs: {
    color: K.textMuted,
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 1,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  pillScheduled: {
    backgroundColor: K.amber + '33', // amber ~20% opacity
  },
  pillCompleted: {
    backgroundColor: K.green + '33', // green ~20% opacity
  },
  pillDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  pillText: {
    fontSize: 12,
    fontWeight: '600',
  },
  pillWinner: {
    backgroundColor: K.surface3,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  pillWinnerText: {
    color: K.textSecondary,
    fontSize: 12,
    fontWeight: '600',
  },
});

export default MatchCard;
