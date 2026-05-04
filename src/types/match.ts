export interface GoalEvent {
  uid: string;
  teamId: string;
  minute: number;
}

export interface Lineup {
  goalkeeper: string;
  defenders: string[];
  midfielders: string[];
  forwards: string[];
}

export interface Match {
  id: string;
  teamA: string;
  teamB: string;
  status: 'scheduled' | 'completed';
  winner: 'A' | 'B' | 'draw' | null;
  scoreA: number;
  scoreB: number;
  goals: GoalEvent[];
  lineups: { A: Lineup; B: Lineup };
}

export interface Team {
  teamId: string;
  starters: string[];
  substitutes: string[];
}

export interface TeamMap {
  [key: string]: Team;
}

export interface StandingRow {
  teamId: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDiff: number;
  points: number;
}
