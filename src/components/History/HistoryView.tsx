import type { MatchRecord } from '../../engine/types';
import styles from './HistoryView.module.css';

interface Props {
  records: MatchRecord[];
  onSelect: (record: MatchRecord) => void;
  onBack: () => void;
}

export default function HistoryView({ records, onSelect, onBack }: Props) {
  return (
    <div className={styles.container}>
      <button className={styles.backButton} onClick={onBack}>
        ‹ Zurück
      </button>
      <h2 className={styles.heading}>Verlauf</h2>

      {records.length === 0 && (
        <p className={styles.emptyHint}>Noch keine Matches gespeichert.</p>
      )}

      <ul className={styles.list}>
        {records.map((record) => {
          const setsA = record.sets.filter((s) => s.gamesA > s.gamesB).length;
          const setsB = record.sets.filter((s) => s.gamesB > s.gamesA).length;
          const date = new Date(record.date);
          const dateLabel = date.toLocaleDateString('de-DE', {
            day: '2-digit',
            month: '2-digit',
          });
          const timeLabel = date.toLocaleTimeString('de-DE', {
            hour: '2-digit',
            minute: '2-digit',
          });

          return (
            <li
              key={record.id}
              className={styles.item}
              onClick={() => onSelect(record)}
            >
              <div className={styles.itemDate}>
                {dateLabel}, {timeLabel}
              </div>
              <div className={styles.itemScoreRow}>
                <span>{record.teamAName}</span>
                <span className={styles.itemScore}>
                  {setsA} : {setsB}
                </span>
                <span>{record.teamBName}</span>
                <span className={styles.itemWinner}>
                  ✓{record.winner === 'teamA' ? 'A' : 'B'}
                </span>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}