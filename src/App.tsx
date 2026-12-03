import { useState, useEffect } from 'react';
import type { MatchState, TeamInfo, MatchRules, MatchRecord, Team } from './engine/types';
import { createInitialMatchState } from './engine/scoreEngine';
import { loadCurrentMatch, clearCurrentMatch } from './storage/currentMatchStorage';
import { loadHistory, saveMatchToHistory } from './storage/historyStorage';
import StartView from './components/Start/StartView';
import MatchSetupView from './components/Setup/MatchSetupView';
import LiveMatchView from './components/LiveMatch/LiveMatchView';
import MatchEndView from './components/MatchEnd/MatchEndView';
import HistoryView from './components/History/HistoryView';
import HistoryDetailView from './components/History/HistoryDetailView';

type Screen = 'start' | 'setup' | 'live' | 'end' | 'history' | 'historyDetail';

function App() {
  const [screen, setScreen] = useState<Screen>('start');
  const [liveInitialState, setLiveInitialState] = useState<MatchState | null>(null);
  const [liveInitialUndoStack, setLiveInitialUndoStack] = useState<MatchState[]>([]);
  const [myTeam, setMyTeam] = useState<Team>('teamA');
  const [finishedState, setFinishedState] = useState<MatchState | null>(null);
  const [hasResumableMatch, setHasResumableMatch] = useState(false);
  const [resumableSummary, setResumableSummary] = useState('');
  const [historyRecords, setHistoryRecords] = useState<MatchRecord[]>([]);
  const [selectedRecord, setSelectedRecord] = useState<MatchRecord | null>(null);

  useEffect(() => {
    checkResumable();
  }, []);

  function checkResumable() {
    const saved = loadCurrentMatch();
    if (saved && !saved.state.isFinished) {
      setHasResumableMatch(true);
      const setsA = saved.state.completedSets.filter((s) => s.gamesA > s.gamesB).length;
      const setsB = saved.state.completedSets.filter((s) => s.gamesB > s.gamesA).length;
      setResumableSummary(
        `${saved.state.teamA.name} ${setsA}:${setsB} ${saved.state.teamB.name}`
      );
    } else {
      setHasResumableMatch(false);
    }
  }

  function handleGoToSetup() {
    setScreen('setup');
  }

  function handleStartMatch(
    teamA: TeamInfo,
    teamB: TeamInfo,
    rules: MatchRules,
    selectedMyTeam: Team
  ) {
    const newState = createInitialMatchState(teamA, teamB, rules);
    setLiveInitialState(newState);
    setLiveInitialUndoStack([]);
    setMyTeam(selectedMyTeam);
    setScreen('live');
  }

  function handleResumeMatch() {
    const saved = loadCurrentMatch();
    if (!saved) return;
    setLiveInitialState(saved.state);
    setLiveInitialUndoStack(saved.undoStack);
    setMyTeam(saved.myTeam ?? 'teamA');
    setScreen('live');
  }

  function handleShowHistory() {
    setHistoryRecords(loadHistory());
    setScreen('history');
  }

  function handleSelectHistoryRecord(record: MatchRecord) {
    setSelectedRecord(record);
    setScreen('historyDetail');
  }

  function handleMatchFinished(finalState: MatchState, durationMs: number) {
    if (finalState.winner) {
      const record: MatchRecord = {
        id: crypto.randomUUID(),
        date: new Date().toISOString(),
        teamAName: finalState.teamA.name,
        teamBName: finalState.teamB.name,
        winner: finalState.winner,
        sets: finalState.completedSets,
        rules: finalState.rules,
        durationMs,
      };
      saveMatchToHistory(record);
    }
    clearCurrentMatch();
    setFinishedState(finalState);
    setScreen('end');
  }

  function handleAbortMatch() {
    clearCurrentMatch();
    checkResumable();
    setScreen('start');
  }

  function handleGoToStartFromLive() {
    checkResumable();
    setScreen('start');
  }

  function handleBackToStartFromEnd() {
    checkResumable();
    setScreen('start');
  }

  if (screen === 'start') {
    return (
      <StartView
        hasResumableMatch={hasResumableMatch}
        resumableSummary={resumableSummary}
        onNewMatch={handleGoToSetup}
        onResumeMatch={handleResumeMatch}
        onShowHistory={handleShowHistory}
      />
    );
  }

  if (screen === 'setup') {
    return (
      <MatchSetupView onStart={handleStartMatch} onCancel={() => setScreen('start')} />
    );
  }

  if (screen === 'live' && liveInitialState) {
    return (
      <LiveMatchView
        initialState={liveInitialState}
        initialUndoStack={liveInitialUndoStack}
        myTeam={myTeam}
        onFinished={handleMatchFinished}
        onAbort={handleAbortMatch}
        onGoToStart={handleGoToStartFromLive}
      />
    );
  }

  if (screen === 'end' && finishedState) {
    return (
      <MatchEndView finalState={finishedState} onNewMatch={handleBackToStartFromEnd} />
    );
  }

  if (screen === 'history') {
    return (
      <HistoryView
        records={historyRecords}
        onSelect={handleSelectHistoryRecord}
        onBack={() => setScreen('start')}
      />
    );
  }

  if (screen === 'historyDetail' && selectedRecord) {
    return (
      <HistoryDetailView record={selectedRecord} onBack={() => setScreen('history')} />
    );
  }

  return null;
}

export default App;