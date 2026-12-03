import type { MatchRecord } from '../../engine/types';
import styles from './HistoryView.module.css';

interface Props {
  record: MatchRecord;
  onBack: () => void;
}

export default function HistoryDetailView({ record, onBack }: Props) {
  const setsA = record.sets.filter((s) => s.gamesA > s.gamesB).length;
  const setsB = record.sets.filter((s) => s.gamesB > s.gamesA).length;
  const winnerName = record.winner === 'teamA' ? record.teamAName : record.teamBName;
  const date = new Date(record.date);

  return (
    <div className={styles.container}>
      <button className={styles.backButton} onClick={onBack}>
        ‹ Zurück
      </button>
      <h2 className={styles.heading}>Matchdetails</h2>

      <p style={{ color: '#8e8e93', fontSize: '0.8rem' }}>
        {date.toLocaleDateString('de-DE')} ·{' '}
        {date.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })}
      </p>

      <p style={{ color: '#ccff00', fontWeight: 700, fontSize: '1.1rem' }}>
        {winnerName} gewinnt
      </p>

      <p style={{ fontSize: '1.5rem', fontWeight: 700 }}>
        {setsA} : {setsB}
      </p>

      <ul className={styles.list} style={{ display: 'block' }}>
        {record.sets.map((s, i) => {
          let line = 'Satz ' + (i + 1) + ': ' + s.gamesA + ' : ' + s.gamesB;
          if (s.tieBreakScoreA !== undefined) {
            line = line + ' (TB ' + s.tieBreakScoreA + ':' + s.tieBreakScoreB + ')';
          }
          return (
            <li key={i} style={{ background: 'transparent', padding: '0.3rem 0' }}>
              {line}
            </li>
          );
        })}
      </ul>
    </div>
  );
}