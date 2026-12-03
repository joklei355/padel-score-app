import styles from './TeamScoreButton.module.css';

interface Props {
  label: string;
  score: string;
  isServing: boolean;
  onTap: () => void;
}

export default function TeamScoreButton({ label, score, isServing, onTap }: Props) {
  return (
    <button className={`${styles.button} ${isServing ? styles.serving : ''}`} onClick={onTap}>
      <div className={styles.labelRow}>
        {isServing && <span className={styles.serveDot} />}
        <span className={styles.label}>{label.toUpperCase()}</span>
      </div>
      <span className={styles.score}>{score}</span>
    </button>
  );
}