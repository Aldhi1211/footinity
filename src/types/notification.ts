import { FirebaseFirestoreTypes } from '@react-native-firebase/firestore';

export type NotifType =
  | 'join'           // orang join agenda kamu
  | 'invited'        // kamu join agenda baru
  | 'team_assigned'  // pembagian tim selesai
  | 'match_result'   // hasil pertandingan disimpan
  | 'match_reminder'; // pertandingan mau mulai

export interface Notification {
  id: string;
  userId: string;
  type: NotifType;
  icon: string;
  iconColor: string;
  title: string;
  body: string;
  agendaId: string;
  read: boolean;
  createdAt: FirebaseFirestoreTypes.Timestamp;
}
