import styles from './StartView.module.css';

interface Props {
  hasResumableMatch: boolean;
  resumableSummary: string;
  onNewMatch: () => void;
  onResumeMatch: () => void;
  onShowHistory: () => void;
}

export default function StartView({
  hasResumableMatch,
  resumableSummary,
  onNewMatch,
  onResumeMatch,
  onShowHistory,
}: Props) {
  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Padel Score</h1>

      <button className={styles.primaryButton} onClick={onNewMatch}>
        ▶ Neues Match
      </button>

      {hasResumableMatch && (
        <button className={styles.secondaryButton} onClick={onResumeMatch}>
          ⏸ Match fortsetzen
          <span className={styles.summary}>{resumableSummary}</span>
        </button>
      )}

      <button className={styles.tertiaryButton} onClick={onShowHistory}>
        📋 Letzte Matches
      </button>
    </div>
  );
}