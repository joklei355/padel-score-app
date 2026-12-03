import type { MatchRecord } from '../engine/types';
const HISTORY_KEY = 'padel_history_v1';

export function saveMatchToHistory(record: MatchRecord): void {
  const all = loadHistory();
  all.unshift(record);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(all));
}

export function loadHistory(): MatchRecord[] {
  const raw = localStorage.getItem(HISTORY_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as MatchRecord[];
  } catch {
    return [];
  }
}

export function clearHistory(): void {
  localStorage.removeItem(HISTORY_KEY);
}