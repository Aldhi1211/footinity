import { Match, StandingRow } from '../types/match';

export const calculateStandings = (matches: Match[]): StandingRow[] => {
  const table: Record<string, StandingRow> = {};

  const ensureTeam = (teamId: string) => {
    if (!table[teamId]) {
      table[teamId] = {
        teamId,
        played: 0,
        won: 0,
        drawn: 0,
        lost: 0,
        goalsFor: 0,
        goalsAgainst: 0,
        goalDiff: 0,
        points: 0,
      };
    }
  };

  matches
    .filter(m => m.status === 'completed')
    .forEach(match => {
      ensureTeam(match.teamA);
      ensureTeam(match.teamB);

      const a = table[match.teamA];
      const b = table[match.teamB];

      a.played++;
      b.played++;
      a.goalsFor += match.scoreA;
      a.goalsAgainst += match.scoreB;
      b.goalsFor += match.scoreB;
      b.goalsAgainst += match.scoreA;

      if (match.winner === 'A') {
        a.won++;
        a.points += 3;
        b.lost++;
      } else if (match.winner === 'B') {
        b.won++;
        b.points += 3;
        a.lost++;
      } else if (match.winner === 'draw') {
        a.drawn++;
        b.drawn++;
        a.points += 1;
        b.points += 1;
      }

      a.goalDiff = a.goalsFor - a.goalsAgainst;
      b.goalDiff = b.goalsFor - b.goalsAgainst;
    });

  return Object.values(table).sort((x, y) => {
    if (y.points !== x.points) return y.points - x.points;
    if (y.goalDiff !== x.goalDiff) return y.goalDiff - x.goalDiff;
    return y.goalsFor - x.goalsFor;
  });
};
