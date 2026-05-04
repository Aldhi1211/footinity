import { FirebaseFirestoreTypes } from '@react-native-firebase/firestore';

export type AgendaCategory = 'futsal' | 'mini_soccer' | 'football';

export const CATEGORY_CONFIG = {
  futsal:      { label: 'Futsal',      playersPerTeam: 5,  icon: 'soccer',          color: '#22A855' },
  mini_soccer: { label: 'Mini Soccer', playersPerTeam: 7,  icon: 'soccer-field',    color: '#3B82F6' },
  football:    { label: 'Football',    playersPerTeam: 11, icon: 'stadium-variant',  color: '#F59E0B' },
} as const;

export interface Agenda {
  id: string;
  title: string;
  location: string;
  date: FirebaseFirestoreTypes.Timestamp;
  time: string;
  timeEnd?: string;
  visibility: 'public' | 'private';
  creatorId: string;
  creatorName: string;
  participants: string[];
  maxParticipants: number;
  createdAt: FirebaseFirestoreTypes.Timestamp;
  category?: AgendaCategory;
}
