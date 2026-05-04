import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { formatDistanceToNow } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import auth from '@react-native-firebase/auth';
import { useNotifications } from '../../hooks/useNotifications';
import { markNotificationRead, markAllNotificationsRead } from '../../services/notificationService';
import { K } from '../../theme/colors';

const NotifScreen: React.FC = () => {
  const user = auth().currentUser!;
  const { notifications, loading } = useNotifications(user.uid);

  const hasUnread = notifications.some(n => !n.read);

  const handleMarkAll = async () => {
    await markAllNotificationsRead(user.uid);
  };

  const handleTap = async (id: string, read: boolean) => {
    if (!read) await markNotificationRead(id);
  };

  const timeAgo = (ts: any) => {
    try {
      return formatDistanceToNow(ts.toDate(), { addSuffix: true, locale: localeId });
    } catch {
      return '';
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.headRow}>
          <Text style={styles.heading}>Notifikasi</Text>
          {hasUnread && (
            <TouchableOpacity onPress={handleMarkAll} activeOpacity={0.7}>
              <Text style={styles.markAllText}>Tandai semua dibaca</Text>
            </TouchableOpacity>
          )}
        </View>

        {loading ? (
          <ActivityIndicator color={K.green} style={{ marginTop: 40 }} />
        ) : notifications.length === 0 ? (
          <View style={styles.empty}>
            <Icon name="bell-outline" size={52} color={K.textMuted} />
            <Text style={styles.emptyText}>Belum ada notifikasi</Text>
          </View>
        ) : (
          <View style={styles.list}>
            {notifications.map(item => (
              <TouchableOpacity
                key={item.id}
                style={[styles.item, !item.read && styles.itemUnread]}
                onPress={() => handleTap(item.id, item.read)}
                activeOpacity={0.8}
              >
                {/* Unread dot */}
                {!item.read && (
                  <View style={[styles.unreadDot, { backgroundColor: item.iconColor }]} />
                )}

                {/* Icon box */}
                <View style={[
                  styles.iconBox,
                  { backgroundColor: item.iconColor + '18', borderColor: item.iconColor + '30' },
                ]}>
                  <Icon name={item.icon} size={20} color={item.iconColor} />
                </View>

                {/* Body */}
                <View style={styles.itemBody}>
                  <Text
                    style={[styles.itemTitle, !item.read && styles.itemTitleUnread]}
                    numberOfLines={2}
                  >
                    {item.title}
                  </Text>
                  <Text style={styles.itemSub} numberOfLines={1}>{item.body}</Text>
                  <Text style={styles.itemTime}>{timeAgo(item.createdAt)}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: K.bg },
  scroll: { flex: 1 },
  content: { padding: 20, paddingBottom: 80 },

  headRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  heading: { fontSize: 20, fontWeight: '800', color: K.textPrimary },
  markAllText: { fontSize: 12, fontWeight: '600', color: K.green },

  list: { gap: 8 },
  item: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    backgroundColor: K.surface + '99',
    borderWidth: 1,
    borderColor: K.border + '80',
    borderRadius: 14,
    padding: 12,
    position: 'relative',
  },
  itemUnread: {
    backgroundColor: K.surface,
    borderColor: K.border,
  },
  unreadDot: {
    position: 'absolute',
    top: 14,
    right: 14,
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: 13,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
  itemBody: { flex: 1, gap: 2 },
  itemTitle: {
    fontSize: 13,
    fontWeight: '500',
    color: K.textSecondary,
    lineHeight: 18,
  },
  itemTitleUnread: { fontWeight: '600', color: K.textPrimary },
  itemSub: { fontSize: 11, color: K.textMuted },
  itemTime: { fontSize: 10, color: K.textMuted, marginTop: 2 },

  empty: { alignItems: 'center', marginTop: 60, gap: 12 },
  emptyText: { fontSize: 14, color: K.textSecondary },
});

export default NotifScreen;
