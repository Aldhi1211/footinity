import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

import { K } from '../theme/colors';
import { TEAM_COLORS, TEAM_NAMES } from '../theme/teamConfig';
import { Team } from '../types/match';

const AVATAR_COLORS = ['#22A855', '#F59E0B', '#3B82F6', '#EF4444', '#A855F7', '#06B6D4'];

interface Props {
  team: Team;
  nameMap: Record<string, string>;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return (parts[0] ?? name).slice(0, 2).toUpperCase();
}

function getAvatarColor(name: string): string {
  return AVATAR_COLORS[name.charCodeAt(0) % AVATAR_COLORS.length];
}

interface PlayerRowProps {
  id: string;
  nameMap: Record<string, string>;
}

function PlayerRow({ id, nameMap }: PlayerRowProps) {
  const name = nameMap[id];
  const displayName = name ?? id;
  const avatarColor = name ? getAvatarColor(name) : K.surface3;
  const initials = name ? getInitials(name) : '?';

  return (
    <View style={styles.playerRow}>
      <View style={[styles.avatar, { backgroundColor: avatarColor }]}>
        <Text style={styles.avatarText}>{initials}</Text>
      </View>
      <Text style={styles.playerName} numberOfLines={1}>{displayName}</Text>
    </View>
  );
}

const TeamCard: React.FC<Props> = ({ team, nameMap }) => {
  const { teamId, starters, substitutes } = team;
  const teamColor = TEAM_COLORS[teamId] ?? K.green;
  const teamName = TEAM_NAMES[teamId] ?? teamId;
  const totalPlayers = starters.length + substitutes.length;

  return (
    <View style={[styles.card, { borderTopColor: teamColor }]}>
      <View style={styles.header}>
        <View style={[styles.dot, { backgroundColor: teamColor }]} />
        <Text style={styles.teamName}>Tim {teamName}</Text>
        <Text style={styles.playerCount}>{totalPlayers} pemain</Text>
      </View>

      <Text style={styles.sectionLabel}>Starter</Text>
      {starters.map(id => (
        <PlayerRow key={id} id={id} nameMap={nameMap} />
      ))}

      {substitutes.length > 0 && (
        <>
          <Text style={[styles.sectionLabel, styles.sectionLabelSpaced]}>Cadangan</Text>
          {substitutes.map(id => (
            <PlayerRow key={id} id={id} nameMap={nameMap} />
          ))}
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: K.surface,
    borderWidth: 1,
    borderColor: K.border,
    borderTopWidth: 3,
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  teamName: {
    fontSize: 15,
    fontWeight: '700',
    color: K.textPrimary,
    flex: 1,
    fontFamily: 'Inter',
  },
  playerCount: {
    fontSize: 11,
    color: K.textSecondary,
    fontFamily: 'Inter',
  },
  sectionLabel: {
    color: K.textMuted,
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 6,
  },
  sectionLabelSpaced: {
    marginTop: 10,
  },
  playerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 4,
  },
  avatar: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: K.surface2,
  },
  avatarText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#fff',
  },
  playerName: {
    color: K.textPrimary,
    fontSize: 13,
    flex: 1,
  },
});

export default TeamCard;
