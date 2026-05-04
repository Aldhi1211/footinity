import firestore from '@react-native-firebase/firestore';
import { Team, TeamMap } from '../types/match';
import { Agenda, AgendaCategory, CATEGORY_CONFIG } from '../types/agenda';
import { TEAM_NAMES } from '../theme/teamConfig';
import { generateTeams } from '../utils/generateTeams';
import { generateSchedule } from '../utils/generateSchedule';
import { createNotification } from './notificationService';

export const createTeams = async (
  agendaId: string,
  participants: string[],
  category?: AgendaCategory,
  title?: string,
): Promise<TeamMap> => {
  let resolvedCategory = category;
  let resolvedTitle = title;
  if (!resolvedCategory || !resolvedTitle) {
    const agendaDoc = await firestore().collection('agendas').doc(agendaId).get();
    const agendaData = agendaDoc.exists ? (agendaDoc.data() as Agenda) : null;
    resolvedCategory = resolvedCategory ?? agendaData?.category ?? 'futsal';
    resolvedTitle = resolvedTitle ?? agendaData?.title ?? 'agenda';
  }
  const playersPerTeam = CATEGORY_CONFIG[resolvedCategory].playersPerTeam;
  const agendaTitle = resolvedTitle;

  const teams = generateTeams(participants, playersPerTeam);

  const batch = firestore().batch();
  Object.values(teams).forEach(team => {
    const ref = firestore()
      .collection('agendas')
      .doc(agendaId)
      .collection('teams')
      .doc(team.teamId);
    batch.set(ref, team);
  });
  await batch.commit();

  await generateSchedule(agendaId, Object.keys(teams));

  // Send notification to every player with their team info
  const notifPromises: Promise<void>[] = [];
  Object.values(teams).forEach(team => {
    const teamName = TEAM_NAMES[team.teamId] ?? `Tim ${team.teamId}`;
    const allPlayers = [...team.starters, ...team.substitutes];
    allPlayers.forEach(uid => {
      notifPromises.push(
        createNotification({
          userId: uid,
          type: 'team_assigned',
          title: `Kamu masuk ke Tim ${teamName}`,
          body: agendaTitle,
          agendaId,
        })
      );
    });
  });

  await Promise.all(notifPromises);
  return teams;
};

export const resetTeams = async (agendaId: string): Promise<void> => {
  const agendaRef = firestore().collection('agendas').doc(agendaId);
  const [teamsSnap, matchesSnap] = await Promise.all([
    agendaRef.collection('teams').get(),
    agendaRef.collection('matches').get(),
  ]);

  const batch = firestore().batch();
  teamsSnap.docs.forEach(doc => batch.delete(doc.ref));
  matchesSnap.docs.forEach(doc => batch.delete(doc.ref));
  await batch.commit();
};

export const subscribeTeams = (
  agendaId: string,
  callback: (teams: Team[]) => void
): (() => void) => {
  return firestore()
    .collection('agendas')
    .doc(agendaId)
    .collection('teams')
    .onSnapshot(snapshot => {
      const teams = snapshot.docs.map(doc => doc.data() as Team);
      callback(teams);
    });
};

export const getTeams = async (agendaId: string): Promise<Team[]> => {
  const snapshot = await firestore()
    .collection('agendas')
    .doc(agendaId)
    .collection('teams')
    .get();
  return snapshot.docs.map(doc => doc.data() as Team);
};
