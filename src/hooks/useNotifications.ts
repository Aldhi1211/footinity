import { useState, useEffect } from 'react';
import { Notification } from '../types/notification';
import { subscribeNotifications } from '../services/notificationService';

export const useNotifications = (userId: string) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) return;
    const unsub = subscribeNotifications(userId, data => {
      setNotifications(data);
      setLoading(false);
    });
    return unsub;
  }, [userId]);

  const unreadCount = notifications.filter(n => !n.read).length;

  return { notifications, loading, unreadCount };
};
