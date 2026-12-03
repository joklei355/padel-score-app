import { useState, useCallback, useEffect, useRef } from 'react';
import type { MatchState, Team, MatchEvent } from '../engine/types';
import { pointWon } from '../engine/scoreEngine';
import { saveCurrentMatch, type CurrentMatchFile } from '../storage/currentMatchStorage';

interface UseMatchResult {
  state: MatchState;
  lastEvents: MatchEvent[];
  addPoint: (team: Team) => void;
  undo: () => void;
  canUndo: boolean;
}

const DEBOUNCE_MS = 200;

export function useMatch(
  initialState: MatchState,
  initialUndoStack: MatchState[] = [],
  myTeam: Team = 'teamA'
): UseMatchResult {
  const [state, setState] = useState<MatchState>(initialState);
  const [undoStack, setUndoStack] = useState<MatchState[]>(initialUndoStack);
  const [lastEvents, setLastEvents] = useState<MatchEvent[]>([]);
  const lastActionTime = useRef<number>(0);

  useEffect(() => {
    if (state.isFinished) return;
    const file: CurrentMatchFile = { state, undoStack, myTeam };
    saveCurrentMatch(file);
  }, [state, undoStack, myTeam]);

  const addPoint = useCallback((team: Team) => {
    const now = Date.now();
    if (now - lastActionTime.current < DEBOUNCE_MS) return;
    lastActionTime.current = now;

    setState((prevState) => {
      if (prevState.isFinished) return prevState;
      setUndoStack((prevStack) => [...prevStack, prevState]);
      const { state: newState, events } = pointWon(team, prevState);
      setLastEvents(events);
      return newState;
    });
  }, []);

  const undo = useCallback(() => {
    setUndoStack((prevStack) => {
      if (prevStack.length === 0) return prevStack;
      const last = prevStack[prevStack.length - 1];
      setState(last);
      return prevStack.slice(0, -1);
    });
  }, []);

  return {
    state,
    lastEvents,
    addPoint,
    undo,
    canUndo: undoStack.length > 0,
  };
}