import React from 'react';
import { StyleSheet, View, TouchableOpacity, Text } from 'react-native';
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import { Agenda } from '../types/agenda';
import { K } from '../theme/colors';

interface Props {
  agenda: Agenda;
  onPress: () => void;
  compact?: boolean;
}

const AgendaCard: React.FC<Props> = ({ agenda, onPress, compact }) => {
  const date = agenda.date.toDate();
  const dateStr = format(date, 'dd MMM yyyy', { locale: localeId });
  const isPublic = agenda.visibility === 'public';

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.8}>
      <View style={[styles.card, compact && styles.cardCompact]}>
        <View style={styles.topRow}>
          <Text style={[styles.title, compact && styles.titleCompact]} numberOfLines={1}>
            {agenda.title}
          </Text>
          {isPublic && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>Publik</Text>
            </View>
          )}
        </View>
        <View style={styles.metaCol}>
          <View style={styles.metaRow}>
            <Text style={styles.metaIcon}>📍</Text>
            <Text style={styles.metaText} numberOfLines={1}>{agenda.location}</Text>
          </View>
          <View style={styles.metaRowGroup}>
            <View style={styles.metaRow}>
              <Text style={styles.metaIcon}>📅</Text>
              <Text style={styles.metaText}>{dateStr}</Text>
            </View>
            <View style={[styles.metaRow, { marginLeft: 12 }]}>
              <Text style={styles.metaIcon}>🕐</Text>
              <Text style={styles.metaText}>{agenda.time}</Text>
            </View>
          </View>
        </View>
        <View style={styles.footerRow}>
          <Text style={styles.playerIcon}>👥</Text>
          <Text style={styles.playerText}>
            {agenda.participants.length}/{agenda.maxParticipants} pemain
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: K.surface,
    borderRadius: 14,
    padding: 14,
    borderLeftWidth: 3,
    borderLeftColor: K.green,
    borderWidth: 1,
    borderColor: K.border,
    gap: 8,
  },
  cardCompact: {
    padding: 10,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
  },
  title: {
    flex: 1,
    fontSize: 15,
    fontWeight: '700',
    color: K.textPrimary,
    lineHeight: 20,
  },
  titleCompact: {
    fontSize: 13,
  },
  badge: {
    backgroundColor: K.green + '22',
    borderWidth: 1,
    borderColor: K.green + '44',
    borderRadius: 6,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: K.green,
  },
  metaCol: {
    gap: 5,
  },
  metaRowGroup: {
    flexDirection: 'row',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  metaIcon: {
    fontSize: 12,
  },
  metaText: {
    fontSize: 12,
    color: K.textSecondary,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  playerIcon: {
    fontSize: 12,
  },
  playerText: {
    fontSize: 12,
    fontWeight: '600',
    color: K.green,
  },
});

export default AgendaCard;
