import { TeamMap } from '../types/match';

export const generateTeams = (uids: string[], playersPerTeam: number): TeamMap => {
  const shuffled = [...uids].sort(() => Math.random() - 0.5);

  const numTeams = Math.max(2, Math.floor(shuffled.length / playersPerTeam));
  const labels = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.slice(0, numTeams).split('');

  const teams: TeamMap = {};

  // Assign starters: each team gets exactly playersPerTeam starters
  labels.forEach((label, i) => {
    const starters = shuffled.slice(i * playersPerTeam, (i + 1) * playersPerTeam);
    teams[label] = { teamId: label, starters, substitutes: [] };
  });

  // Remaining players become substitutes, distributed round-robin
  const startOfSubs = numTeams * playersPerTeam;
  const subs = shuffled.slice(startOfSubs);
  subs.forEach((uid, idx) => {
    const targetLabel = labels[idx % numTeams];
    teams[targetLabel].substitutes.push(uid);
  });

  return teams;
};
