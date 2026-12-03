import type { MatchState } from '../../engine/types';
import styles from './MatchEndView.module.css';

interface Props {
  finalState: MatchState;
  onNewMatch: () => void;
}

export default function MatchEndView({ finalState, onNewMatch }: Props) {
  const winnerName =
    finalState.winner === 'teamA' ? finalState.teamA.name : finalState.teamB.name;

  const setsA = finalState.completedSets.filter((s) => s.gamesA > s.gamesB).length;
  const setsB = finalState.completedSets.filter((s) => s.gamesB > s.gamesA).length;

  return (
    <div className={styles.container}>
      <div className={styles.trophy}>🏆</div>
      <div className={styles.winnerName}>{winnerName.toUpperCase()}</div>
      <div className={styles.winnerLabel}>GEWINNT</div>

      <div className={styles.overallScore}>
        {setsA} : {setsB}
      </div>

      <ul className={styles.setList}>
        {finalState.completedSets.map((s, i) => {
          let line = 'Satz ' + (i + 1) + ': ' + s.gamesA + ' : ' + s.gamesB;
          if (s.tieBreakScoreA !== undefined) {
            line = line + ' (TB ' + s.tieBreakScoreA + ':' + s.tieBreakScoreB + ')';
          }
          return <li key={i}>{line}</li>;
        })}
      </ul>

      <div className={styles.savedHint}>✓ Automatisch gespeichert</div>

      <button className={styles.newMatchButton} onClick={onNewMatch}>
        Neues Match
      </button>
    </div>
  );
}