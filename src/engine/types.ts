export type Team = 'teamA' | 'teamB';

export interface TeamInfo {
  name: string;
  player1?: string;
  player2?: string;
}

export interface MatchRules {
  bestOf: number; // 1 oder 3
  goldenPoint: boolean;
  tieBreakAt: number; // Standard: 6
  pointsToWinTieBreak: number; // Standard: 7
}

export interface SetResult {
  gamesA: number;
  gamesB: number;
  tieBreakScoreA?: number;
  tieBreakScoreB?: number;
}

export interface MatchState {
  rules: MatchRules;
  teamA: TeamInfo;
  teamB: TeamInfo;

  completedSets: SetResult[];
  currentSetGamesA: number;
  currentSetGamesB: number;

  currentGamePointsA: number;
  currentGamePointsB: number;

  isTieBreak: boolean;
  tieBreakPointsA: number;
  tieBreakPointsB: number;

  startDate: string; // ISO-Datum
  isFinished: boolean;
  winner?: Team;
}

export type MatchEvent =
  | { type: 'pointScored' }
  | { type: 'gameWon'; team: Team }
  | { type: 'setWon'; team: Team }
  | { type: 'tieBreakStarted' }
  | { type: 'matchWon'; team: Team };

export interface MatchRecord {
  id: string;
  date: string;
  teamAName: string;
  teamBName: string;
  winner: Team;
  sets: SetResult[];
  rules: MatchRules;
  durationMs: number;
}