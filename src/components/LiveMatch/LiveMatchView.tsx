import { useEffect, useState } from 'react';
import type { MatchState, Team } from '../../engine/types';
import { useMatch } from '../../hooks/useMatch';
import { getPointLabel } from '../../engine/scoreFormatter';
import { getCurrentServer } from '../../engine/scoreEngine';
import { clearCurrentMatch } from '../../storage/currentMatchStorage';
import TeamScoreButton from './TeamScoreButton';
import ConfirmDialog from '../common/ConfirmDialog';
import styles from './LiveMatchView.module.css';

interface Props {
  initialState: MatchState;
  initialUndoStack: MatchState[];
  myTeam: Team;
  onFinished: (finalState: MatchState, durationMs: number) => void;
  onAbort: () => void;
  onGoToStart: () => void;
}

export default function LiveMatchView({
  initialState,
  initialUndoStack,
  myTeam,
  onFinished,
  onAbort,
  onGoToStart,
}: Props) {
  const { state, addPoint, undo, canUndo } = useMatch(initialState, initialUndoStack, myTeam);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    if (state.isFinished) {
      const duration = Date.now() - new Date(state.startDate).getTime();
      onFinished(state, duration);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.isFinished]);

  const server = getCurrentServer(state);

  const confirmReset = () => {
    setShowResetConfirm(false);
    clearCurrentMatch();
    onAbort();
  };

  const statusLabel = state.isTieBreak
    ? 'TIE-BREAK'
    : 'Satz ' +
      (state.completedSets.length + 1) +
      ' · ' +
      state.currentSetGamesA +
      ':' +
      state.currentSetGamesB;

  return (
    <div className={styles.container}>
      <div className={styles.statusBar}>
        <div className={styles.leftGroup}>
          <button
            className={styles.iconButton}
            onClick={onGoToStart}
            aria-label="Zum Start (Match bleibt gespeichert)"
          >
            ⌂
          </button>
          <button
            className={styles.iconButton}
            onClick={undo}
            disabled={!canUndo}
            aria-label="Rückgängig"
          >
            ↺
          </button>
        </div>

        <span className={styles.statusText}>{statusLabel}</span>

        <button
          className={styles.iconButton}
          onClick={() => setShowDetails(true)}
          aria-label="Details"
        >
          ⋯
        </button>
      </div>

      <TeamScoreButton
        label={state.teamA.name}
        score={getPointLabel('teamA', state)}
        isServing={server === 'teamA'}
        onTap={() => addPoint('teamA')}
      />

      <div className={styles.divider} />

      <TeamScoreButton
        label={state.teamB.name}
        score={getPointLabel('teamB', state)}
        isServing={server === 'teamB'}
        onTap={() => addPoint('teamB')}
      />

      {showResetConfirm && (
        <ConfirmDialog
          title="Match zurücksetzen?"
          message="Der gesamte Spielstand geht verloren."
          confirmLabel="Zurücksetzen"
          cancelLabel="Abbrechen"
          onConfirm={confirmReset}
          onCancel={() => setShowResetConfirm(false)}
        />
      )}

      {showDetails && (
        <div className={styles.overlay} onClick={() => setShowDetails(false)}>
          <div className={styles.overlayContent} onClick={(e) => e.stopPropagation()}>
            <h3>Matchdetails</h3>
            <ul className={styles.setList}>
              {state.completedSets.map((s, i) => (
                <li key={i}>
                  Satz {i + 1}: {s.gamesA} : {s.gamesB}
                  {s.tieBreakScoreA !== undefined
                    ? ' (TB ' + s.tieBreakScoreA + ':' + s.tieBreakScoreB + ')'
                    : ''}
                </li>
              ))}
              <li>
                Satz {state.completedSets.length + 1} (läuft): {state.currentSetGamesA} :{' '}
                {state.currentSetGamesB}
              </li>
            </ul>
            <button
              className={styles.dangerButton}
              onClick={() => {
                setShowDetails(false);
                setShowResetConfirm(true);
              }}
            >
              Match zurücksetzen
            </button>
            <button className={styles.closeButton} onClick={() => setShowDetails(false)}>
              Schließen
            </button>
          </div>
        </div>
      )}
    </div>
  );
}