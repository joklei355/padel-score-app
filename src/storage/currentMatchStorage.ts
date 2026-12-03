import type { MatchState, Team } from '../engine/types';

const STORAGE_KEY = 'padel_current_match_v1';

export interface CurrentMatchFile {
  state: MatchState;
  undoStack: MatchState[];
  myTeam?: Team;
}

export function saveCurrentMatch(file: CurrentMatchFile): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(file));
  } catch (e) {
    console.error('Fehler beim Speichern des Matches', e);
  }
}

export function loadCurrentMatch(): CurrentMatchFile | null {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as CurrentMatchFile;
  } catch (e) {
    console.error('Fehler beim Laden des Matches', e);
    return null;
  }
}

export function clearCurrentMatch(): void {
  localStorage.removeItem(STORAGE_KEY);
}