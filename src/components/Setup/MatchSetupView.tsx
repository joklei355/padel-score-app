import { useState } from 'react';
import type { TeamInfo, MatchRules, Team } from '../../engine/types';
import { defaultRules } from '../../engine/scoreEngine';
import styles from './MatchSetupView.module.css';

interface Props {
  onStart: (teamA: TeamInfo, teamB: TeamInfo, rules: MatchRules, myTeam: Team) => void;
  onCancel: () => void;
}

export default function MatchSetupView({ onStart, onCancel }: Props) {
  const [teamAName, setTeamAName] = useState('Team A');
  const [teamBName, setTeamBName] = useState('Team B');
  const [goldenPoint, setGoldenPoint] = useState(false);
  const [bestOf3, setBestOf3] = useState(true);
  const [myTeam, setMyTeam] = useState<Team>('teamA');

  const handleStart = () => {
    const teamA: TeamInfo = { name: teamAName.trim() || 'Team A' };
    const teamB: TeamInfo = { name: teamBName.trim() || 'Team B' };
    const rules: MatchRules = { ...defaultRules, goldenPoint, bestOf: bestOf3 ? 3 : 1 };
    onStart(teamA, teamB, rules, myTeam);
  };

  return (
    <div className={styles.container}>
      <button className={styles.backButton} onClick={onCancel}>
        ‹ Zurück
      </button>
      <h2 className={styles.heading}>Match-Setup</h2>

      <label className={styles.fieldLabel}>Team A</label>
      <input
        className={styles.input}
        value={teamAName}
        onChange={(e) => setTeamAName(e.target.value)}
        maxLength={20}
      />

      <label className={styles.fieldLabel}>Team B</label>
      <input
        className={styles.input}
        value={teamBName}
        onChange={(e) => setTeamBName(e.target.value)}
        maxLength={20}
      />

      <label className={styles.fieldLabel}>Das ist mein Team</label>
      <div className={styles.segmentRow}>
        <button
          className={`${styles.segmentButton} ${myTeam === 'teamA' ? styles.segmentActive : ''}`}
          onClick={() => setMyTeam('teamA')}
        >
          {teamAName || 'Team A'}
        </button>
        <button
          className={`${styles.segmentButton} ${myTeam === 'teamB' ? styles.segmentActive : ''}`}
          onClick={() => setMyTeam('teamB')}
        >
          {teamBName || 'Team B'}
        </button>
      </div>

      <div className={styles.toggleRow}>
        <span>Golden Point</span>
        <input
          type="checkbox"
          checked={goldenPoint}
          onChange={(e) => setGoldenPoint(e.target.checked)}
          className={styles.toggle}
        />
      </div>

      <div className={styles.toggleRow}>
        <span>Best of 3 Sätze</span>
        <input
          type="checkbox"
          checked={bestOf3}
          onChange={(e) => setBestOf3(e.target.checked)}
          className={styles.toggle}
        />
      </div>

      <button className={styles.startButton} onClick={handleStart}>
        ▶ Match starten
      </button>
    </div>
  );
}