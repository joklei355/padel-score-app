import { describe, it, expect } from 'vitest';
import { createInitialMatchState, defaultRules, pointWon } from './scoreEngine';
import { getPointLabel } from './scoreFormatter';
import { TeamInfo, MatchState } from './types';

const teamA: TeamInfo = { name: 'Team A' };
const teamB: TeamInfo = { name: 'Team B' };

function winGame(state: MatchState, team: 'teamA' | 'teamB'): MatchState {
  let cur = state;
  for (let p = 0; p < 4; p++) {
    ({ state: cur } = pointWon(team, cur));
  }
  return cur;
}

function winSet(state: MatchState, team: 'teamA' | 'teamB'): MatchState {
  let cur = state;
  for (let g = 0; g < 6; g++) {
    cur = winGame(cur, team);
  }
  return cur;
}

describe('ScoreEngine', () => {
  it('zählt normale Punkte 0-15-30-40', () => {
    let state = createInitialMatchState(teamA, teamB, defaultRules);
    expect(getPointLabel('teamA', state)).toBe('0');

    ({ state } = pointWon('teamA', state));
    expect(getPointLabel('teamA', state)).toBe('15');

    ({ state } = pointWon('teamA', state));
    expect(getPointLabel('teamA', state)).toBe('30');

    ({ state } = pointWon('teamA', state));
    expect(getPointLabel('teamA', state)).toBe('40');
  });

  it('erkennt Einstand und Vorteil', () => {
    let state = createInitialMatchState(teamA, teamB, defaultRules);
    for (let i = 0; i < 3; i++) ({ state } = pointWon('teamA', state));
    for (let i = 0; i < 3; i++) ({ state } = pointWon('teamB', state));

    expect(getPointLabel('teamA', state)).toBe('40');
    expect(getPointLabel('teamB', state)).toBe('40');

    ({ state } = pointWon('teamA', state));
    expect(getPointLabel('teamA', state)).toBe('Ad');

    ({ state } = pointWon('teamB', state));
    expect(getPointLabel('teamA', state)).toBe('40');
    expect(getPointLabel('teamB', state)).toBe('40');
  });

  it('gewinnt ein Spiel bei 4 Punkten mit 2 Abstand', () => {
    let state = createInitialMatchState(teamA, teamB, defaultRules);
    state = winGame(state, 'teamA');
    expect(state.currentSetGamesA).toBe(1);
  });

  it('gewinnt einen Satz bei 6 Spielen mit 2 Abstand', () => {
    let state = createInitialMatchState(teamA, teamB, defaultRules);
    state = winSet(state, 'teamA');
    expect(state.completedSets.length).toBe(1);
    expect(state.completedSets[0]).toEqual(
      expect.objectContaining({ gamesA: 6, gamesB: 0 })
    );
  });

  it('startet Tie-Break bei 6:6', () => {
    let state = createInitialMatchState(teamA, teamB, defaultRules);
    for (let i = 0; i < 6; i++) {
      state = winGame(state, 'teamA');
      state = winGame(state, 'teamB');
    }
    expect(state.currentSetGamesA).toBe(6);
    expect(state.currentSetGamesB).toBe(6);
    expect(state.isTieBreak).toBe(true);
  });

  it('Golden Point: Spiel endet sofort bei 40:40', () => {
    const rules = { ...defaultRules, goldenPoint: true };
    let state = createInitialMatchState(teamA, teamB, rules);
    for (let i = 0; i < 3; i++) ({ state } = pointWon('teamA', state));
    for (let i = 0; i < 3; i++) ({ state } = pointWon('teamB', state));

    ({ state } = pointWon('teamA', state));
    expect(state.currentSetGamesA).toBe(1);
  });

  it('gewinnt das Match nach 2 Sätzen (Best of 3)', () => {
    let state = createInitialMatchState(teamA, teamB, defaultRules);
    state = winSet(state, 'teamA');
    state = winSet(state, 'teamA');
    expect(state.isFinished).toBe(true);
    expect(state.winner).toBe('teamA');
  });
});