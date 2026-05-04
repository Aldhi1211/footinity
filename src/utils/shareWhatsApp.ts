import { Linking } from 'react-native';
import { format } from 'date-fns';
import { Agenda } from '../types/agenda';

export const shareToWhatsApp = (agenda: Agenda, participantCount: number): void => {
  const text = encodeURIComponent(
    `⚽ *${agenda.title}*\n` +
    `📍 Lapangan: ${agenda.location}\n` +
    `📅 ${format(agenda.date.toDate(), 'dd MMM yyyy')} pukul ${agenda.time}\n` +
    `👥 Peserta: ${participantCount}/${agenda.maxParticipants}\n\n` +
    `Bergabung lewat aplikasi Football Community!`
  );
  Linking.openURL(`whatsapp://send?text=${text}`).catch(() => {
    Linking.openURL(`https://wa.me/?text=${text}`);
  });
};
