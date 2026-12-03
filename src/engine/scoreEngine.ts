import { MatchState, MatchEvent, Team, SetResult, TeamInfo, MatchRules } from './types';

export const defaultRules: MatchRules = {
  bestOf: 3,
  goldenPoint: false,
  tieBreakAt: 6,
  pointsToWinTieBreak: 7,
};

export function createInitialMatchState(
  teamA: TeamInfo,
  teamB: TeamInfo,
  rules: MatchRules
): MatchState {
  return {
    rules,
    teamA,
    teamB,
    completedSets: [],
    currentSetGamesA: 0,
    currentSetGamesB: 0,
    currentGamePointsA: 0,
    currentGamePointsB: 0,
    isTieBreak: false,
    tieBreakPointsA: 0,
    tieBreakPointsB: 0,
    startDate: new Date().toISOString(),
    isFinished: false,
    winner: undefined,
  };
}

/**
 * Reiner Reducer: nimmt einen Zustand + Aktion entgegen,
 * gibt neuen Zustand + ausgelöste Ereignisse zurück.
 * Mutiert niemals den übergebenen Zustand.
 */
export function pointWon(
  team: Team,
  state: MatchState
): { state: MatchState; events: MatchEvent[] } {
  if (state.isFinished) {
    return { state, events: [] };
  }

  const events: MatchEvent[] = [{ type: 'pointScored' }];

  if (state.isTieBreak) {
    return pointWonInTieBreak(team, state, events);
  }
  return pointWonInGame(team, state, events);
}

function pointWonInGame(
  team: Team,
  state: MatchState,
  events: MatchEvent[]
): { state: MatchState; events: MatchEvent[] } {
  let next: MatchState = {
    ...state,
    currentGamePointsA:
      team === 'teamA' ? state.currentGamePointsA + 1 : state.currentGamePointsA,
    currentGamePointsB:
      team === 'teamB' ? state.currentGamePointsB + 1 : state.currentGamePointsB,
  };

  const gWinner = getGameWinner(next);
  if (!gWinner) {
    return { state: next, events };
  }

  events.push({ type: 'gameWon', team: gWinner });

  next = {
    ...next,
    currentGamePointsA: 0,
    currentGamePointsB: 0,
    currentSetGamesA: gWinner === 'teamA' ? next.currentSetGamesA + 1 : next.currentSetGamesA,
    currentSetGamesB: gWinner === 'teamB' ? next.currentSetGamesB + 1 : next.currentSetGamesB,
  };

  if (shouldStartTieBreak(next)) {
    next = { ...next, isTieBreak: true, tieBreakPointsA: 0, tieBreakPointsB: 0 };
    events.push({ type: 'tieBreakStarted' });
    return { state: next, events };
  }

  const sWinner = getSetWinner(next);
  if (sWinner) {
    events.push({ type: 'setWon', team: sWinner });
    const result: SetResult = {
      gamesA: next.currentSetGamesA,
      gamesB: next.currentSetGamesB,
    };
    next = finishSet(result, next);

    const mWinner = getMatchWinner(next);
    if (mWinner) {
      next = { ...next, isFinished: true, winner: mWinner };
      events.push({ type: 'matchWon', team: mWinner });
    }
  }

  return { state: next, events };
}

function pointWonInTieBreak(
  team: Team,
  state: MatchState,
  events: MatchEvent[]
): { state: MatchState; events: MatchEvent[] } {
  let next: MatchState = {
    ...state,
    tieBreakPointsA: team === 'teamA' ? state.tieBreakPointsA + 1 : state.tieBreakPointsA,
    tieBreakPointsB: team === 'teamB' ? state.tieBreakPointsB + 1 : state.tieBreakPointsB,
  };

  const tbWinner = getTieBreakWinner(next);
  if (!tbWinner) {
    return { state: next, events };
  }

  events.push({ type: 'gameWon', team: tbWinner });

  next = {
    ...next,
    currentSetGamesA: tbWinner === 'teamA' ? next.currentSetGamesA + 1 : next.currentSetGamesA,
    currentSetGamesB: tbWinner === 'teamB' ? next.currentSetGamesB + 1 : next.currentSetGamesB,
  };

  events.push({ type: 'setWon', team: tbWinner });

  const result: SetResult = {
    gamesA: next.currentSetGamesA,
    gamesB: next.currentSetGamesB,
    tieBreakScoreA: next.tieBreakPointsA,
    tieBreakScoreB: next.tieBreakPointsB,
  };
  next = finishSet(result, next);

  const mWinner = getMatchWinner(next);
  if (mWinner) {
    next = { ...next, isFinished: true, winner: mWinner };
    events.push({ type: 'matchWon', team: mWinner });
  }

  return { state: next, events };
}

function getGameWinner(s: MatchState): Team | undefined {
  const a = s.currentGamePointsA;
  const b = s.currentGamePointsB;

  if (s.rules.goldenPoint) {
    if (a >= 4 && a > b) return 'teamA';
    if (b >= 4 && b > a) return 'teamB';
    return undefined;
  }

  if (a >= 4 && a - b >= 2) return 'teamA';
  if (b >= 4 && b - a >= 2) return 'teamB';
  return undefined;
}

function getTieBreakWinner(s: MatchState): Team | undefined {
  const a = s.tieBreakPointsA;
  const b = s.tieBreakPointsB;
  const target = s.rules.pointsToWinTieBreak;
  if (a >= target && a - b >= 2) return 'teamA';
  if (b >= target && b - a >= 2) return 'teamB';
  return undefined;
}

function shouldStartTieBreak(s: MatchState): boolean {
  return s.currentSetGamesA === s.rules.tieBreakAt && s.currentSetGamesB === s.rules.tieBreakAt;
}

function getSetWinner(s: MatchState): Team | undefined {
  const a = s.currentSetGamesA;
  const b = s.currentSetGamesB;
  if (a >= 6 && a - b >= 2) return 'teamA';
  if (b >= 6 && b - a >= 2) return 'teamB';
  return undefined;
}

function finishSet(result: SetResult, state: MatchState): MatchState {
  return {
    ...state,
    completedSets: [...state.completedSets, result],
    currentSetGamesA: 0,
    currentSetGamesB: 0,
    currentGamePointsA: 0,
    currentGamePointsB: 0,
    isTieBreak: false,
    tieBreakPointsA: 0,
    tieBreakPointsB: 0,
  };
}

function getMatchWinner(s: MatchState): Team | undefined {
  const setsNeeded = Math.floor(s.rules.bestOf / 2) + 1;
  const setsA = s.completedSets.filter((r) => r.gamesA > r.gamesB).length;
  const setsB = s.completedSets.filter((r) => r.gamesB > r.gamesA).length;
  if (setsA >= setsNeeded) return 'teamA';
  if (setsB >= setsNeeded) return 'teamB';
  return undefined;
}

/** Wer schlägt gerade im aktuellen Spiel auf (wechselt jedes Spiel). */
export function getGameServer(state: MatchState): Team {
  const totalGames =
    state.completedSets.reduce((sum, s) => sum + s.gamesA + s.gamesB, 0) +
    state.currentSetGamesA +
    state.currentSetGamesB;
  return totalGames % 2 === 0 ? 'teamA' : 'teamB';
}

/** Aufschlagrotation im Tie-Break (1 Punkt, danach alle 2 Punkte Wechsel). */
export function getCurrentServer(state: MatchState): Team {
  if (!state.isTieBreak) return getGameServer(state);
  const pointsPlayed = state.tieBreakPointsA + state.tieBreakPointsB;
  const server = getGameServer(state);
  if (pointsPlayed === 0) return server;
  const block = Math.floor((pointsPlayed - 1) / 2);
  return block % 2 === 0 ? (server === 'teamA' ? 'teamB' : 'teamA') : server;
}