import firestore from '@react-native-firebase/firestore';
import { Match } from '../types/match';

export const generateSchedule = async (agendaId: string, teamIds: string[]): Promise<void> => {
  const batch = firestore().batch();
  const matchesRef = firestore().collection(`agendas/${agendaId}/matches`);

  // Generate all unique pairs (round-robin: every team plays every other team once)
  for (let i = 0; i < teamIds.length; i++) {
    for (let j = i + 1; j < teamIds.length; j++) {
      const docRef = matchesRef.doc();
      const match: Omit<Match, 'id'> = {
        teamA: teamIds[i],
        teamB: teamIds[j],
        status: 'scheduled',
        winner: null,
        scoreA: 0,
        scoreB: 0,
        goals: [],
        lineups: {
          A: { goalkeeper: '', defenders: [], midfielders: [], forwards: [] },
          B: { goalkeeper: '', defenders: [], midfielders: [], forwards: [] },
        },
      };
      batch.set(docRef, match);
    }
  }

  await batch.commit();
};
