import firestore from '@react-native-firebase/firestore';
import { Match, GoalEvent, Lineup } from '../types/match';
import { createNotification } from './notificationService';

export const subscribeMatches = (
  agendaId: string,
  callback: (matches: Match[]) => void
): (() => void) => {
  return firestore()
    .collection('agendas')
    .doc(agendaId)
    .collection('matches')
    .onSnapshot(snapshot => {
      const matches = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      } as Match));
      callback(matches);
    });
};

export const subscribeMatch = (
  agendaId: string,
  matchId: string,
  callback: (match: Match | null) => void
): (() => void) => {
  return firestore()
    .collection('agendas')
    .doc(agendaId)
    .collection('matches')
    .doc(matchId)
    .onSnapshot(doc => {
      if (!doc.exists) { callback(null); return; }
      callback({ id: doc.id, ...doc.data() } as Match);
    });
};

export const updateMatchResult = async (
  agendaId: string,
  matchId: string,
  scoreA: number,
  scoreB: number,
  goals: GoalEvent[],
  lineups: { A: Lineup; B: Lineup }
): Promise<void> => {
  let winner: 'A' | 'B' | 'draw';
  if (scoreA > scoreB) winner = 'A';
  else if (scoreB > scoreA) winner = 'B';
  else winner = 'draw';

  await firestore()
    .collection('agendas')
    .doc(agendaId)
    .collection('matches')
    .doc(matchId)
    .update({ scoreA, scoreB, goals, lineups, winner, status: 'completed' });

  // Ambil data agenda untuk notif ke semua peserta
  const agendaDoc = await firestore().collection('agendas').doc(agendaId).get();
  if (!agendaDoc.exists) return;
  const agenda = agendaDoc.data() as any;

  // Ambil nama tim dari match
  const matchDoc = await firestore()
    .collection('agendas')
    .doc(agendaId)
    .collection('matches')
    .doc(matchId)
    .get();
  const match = matchDoc.data() as Match | undefined;
  const teamA = match?.teamA ?? 'Tim A';
  const teamB = match?.teamB ?? 'Tim B';

  const resultLabel =
    winner === 'A' ? `${teamA} menang` :
    winner === 'B' ? `${teamB} menang` :
    'Seri';

  const notifBody = `${teamA} ${scoreA}–${scoreB} ${teamB} · ${resultLabel} · ${agenda.title}`;

  // Kirim notif ke semua peserta
  const participants: string[] = agenda.participants ?? [];
  await Promise.all(
    participants.map(uid =>
      createNotification({
        userId: uid,
        type: 'match_result',
        title: 'Hasil pertandingan telah disimpan',
        body: notifBody,
        agendaId,
      })
    )
  );
};
