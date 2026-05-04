import firestore from '@react-native-firebase/firestore';
import { Notification, NotifType } from '../types/notification';

const ICON_MAP: Record<NotifType, { icon: string; color: string }> = {
  join:            { icon: 'account-plus-outline', color: '#22A855' },
  invited:         { icon: 'calendar-check-outline', color: '#3B82F6' },
  team_assigned:   { icon: 'account-group-outline',  color: '#22A855' },
  match_result:    { icon: 'trophy-outline',          color: '#F59E0B' },
  match_reminder:  { icon: 'bell-ring-outline',       color: '#EF4444' },
};

export const createNotification = async (data: {
  userId: string;
  type: NotifType;
  title: string;
  body: string;
  agendaId: string;
}): Promise<void> => {
  const { icon, color } = ICON_MAP[data.type];
  const ref = firestore().collection('notifications').doc();
  await ref.set({
    id: ref.id,
    userId: data.userId,
    type: data.type,
    icon,
    iconColor: color,
    title: data.title,
    body: data.body,
    agendaId: data.agendaId,
    read: false,
    createdAt: firestore.Timestamp.now(),
  });
};

export const subscribeNotifications = (
  userId: string,
  callback: (notifs: Notification[]) => void
): (() => void) => {
  return firestore()
    .collection('notifications')
    .where('userId', '==', userId)
    .onSnapshot(
      snapshot => {
        const notifs = snapshot.docs
          .map(doc => doc.data() as Notification)
          .sort((a, b) => b.createdAt.toMillis() - a.createdAt.toMillis());
        callback(notifs);
      },
      error => {
        console.error('subscribeNotifications error:', error.message);
        callback([]);
      }
    );
};

export const markNotificationRead = async (notifId: string): Promise<void> => {
  await firestore().collection('notifications').doc(notifId).update({ read: true });
};

export const markAllNotificationsRead = async (userId: string): Promise<void> => {
  const snapshot = await firestore()
    .collection('notifications')
    .where('userId', '==', userId)
    .where('read', '==', false)
    .get();

  const batch = firestore().batch();
  snapshot.docs.forEach(doc => batch.update(doc.ref, { read: true }));
  await batch.commit();
};
