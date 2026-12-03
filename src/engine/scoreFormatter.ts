import { MatchState, Team } from './types';

/** Übersetzt interne Zählung in Tennis-/Padel-Notation. */
export function getPointLabel(team: Team, state: MatchState): string {
  if (state.isTieBreak) {
    return String(team === 'teamA' ? state.tieBreakPointsA : state.tieBreakPointsB);
  }

  const p = team === 'teamA' ? state.currentGamePointsA : state.currentGamePointsB;
  const o = team === 'teamA' ? state.currentGamePointsB : state.currentGamePointsA;

  switch (p) {
    case 0:
      return '0';
    case 1:
      return '15';
    case 2:
      return '30';
    default:
      break;
  }

  if (state.rules.goldenPoint) return '40';
  if (o <= 2) return '40';
  if (p === o) return '40'; // Einstand
  return p > o ? 'Ad' : '40';
}