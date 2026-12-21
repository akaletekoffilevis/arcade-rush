import { useEffect, useState } from "react";
import { useGame } from "../hooks/useGame";
import { GameCanvas } from "../components/GameCanvas";
import { HUD } from "../components/HUD";
import { StartScreen } from "../components/StartScreen";
import { GameOverScreen } from "../components/GameOverScreen";
import { PauseOverlay } from "../components/PauseOverlay";
import { Leaderboard } from "../components/Leaderboard";
import { Tutorial } from "../components/Tutorial";
import { Settings } from "../components/Settings";
import { loadRecord, loadLeaderboard, loadPrefs, savePrefs, addLeaderEntry } from "../game/storage";
import type { Mode } from "../types";

export default function CoinRushGame() {
  const {
    engine,
    audio,
    hud,
    start,
    pause,
    resume,
    reset,
    setCatcherLeft,
    setDimensions,
    unlockAudio,
    setMuted: setAudioMuted,
  } = useGame();

  const [showStart, setShowStart] = useState(true);
  const [showPause, setShowPause] = useState(false);
  const [showOver, setShowOver] = useState(false);
  const [showLB, setShowLB] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [recordE, setRecordE] = useState(() => loadRecord("endless"));
  const [recordTA, setRecordTA] = useState(() => loadRecord("timeattack"));
  const [lbEntries, setLbEntries] = useState(() => loadLeaderboard());
  const [prefs, setPrefs] = useState(() => loadPrefs());
  const [lastScore, setLastScore] = useState(0);
  const [gameStats, setGameStats] = useState({ maxCombo: 0, coins: 0, level: 1 });
  const [isNewBest, setIsNewBest] = useState(false);
  useEffect(() => {
    document.documentElement.classList.toggle("high-contrast", prefs.highContrast);
  }, [prefs.highContrast]);
  const [showTutorial, setShowTutorial] = useState(() => {
    try { return !localStorage.getItem("cr_tutorial_seen"); } catch { return false; }
  });

  useEffect(() => {
    if (hud.status === "paused") setShowPause(true);
    else setShowPause(false);
    if (hud.status === "gameover" && !showOver) {
      setShowOver(true);
      setLastScore(hud.score);
      setGameStats({ maxCombo: engine["maxCombo"] as number, coins: engine["coinsCaught"] as number, level: hud.level });
      const best = hud.mode === "endless" ? recordE : recordTA;
      setIsNewBest(hud.score > best);
      if (hud.mode === "endless") setRecordE(Math.max(recordE, hud.score));
      else setRecordTA(Math.max(recordTA, hud.score));
    }
    if (hud.status === "idle") {
      setShowStart(true);
      setShowOver(false);
    }
    if (hud.status === "playing") {
      setShowStart(false);
      setShowOver(false);
    }
  }, [hud.status, hud.score, hud.mode, recordE, recordTA, showOver]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "p" || e.key === "P") {
        if (hud.status === "playing") pause();
        else if (hud.status === "paused") resume();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [hud.status, pause, resume]);

  const handleStart = (mode: Mode) => {
    unlockAudio();
    audio.setMuted(prefs.muted);
    engine.setReduced(prefs.reducedEffects);
    engine.setSkin(prefs.skin);
    engine.setDifficulty(prefs.difficulty);
    setShowStart(false);
    setShowOver(false);
    start(mode);
  };

  const handleReplay = () => {
    setShowOver(false);
    reset();
    setShowStart(true);
  };

  const closeTutorial = () => {
    try { localStorage.setItem("cr_tutorial_seen", "1"); } catch { /* */ }
    setShowTutorial(false);
  };

  const handleShare = async () => {
    const text = `Coin Rush — Score ${lastScore} !`;
    if (navigator.share) {
      try { await navigator.share({ title: "Coin Rush", text, url: window.location.href }); } catch { /* */ }
    } else {
      try { await navigator.clipboard.writeText(text + " " + window.location.href); } catch { /* */ }
    }
  };

  const handleSubmitScore = (name: string) => {
    addLeaderEntry({ name, score: lastScore, mode: hud.mode, date: Date.now() });
    setLbEntries(loadLeaderboard());
  };

  const toggleMute = () => {
    const next = { ...prefs, muted: !prefs.muted };
    setPrefs(next);
    savePrefs(next);
    setAudioMuted(next.muted);
    audio.setMuted(next.muted);
  };

  const toggleEffects = () => {
    const next = { ...prefs, reducedEffects: !prefs.reducedEffects };
    setPrefs(next);
    savePrefs(next);
    engine.setReduced(next.reducedEffects);
  };

  const toggleContrast = () => {
    const next = { ...prefs, highContrast: !prefs.highContrast };
    setPrefs(next);
    savePrefs(next);
    document.documentElement.classList.toggle("high-contrast", next.highContrast);
  };

  const changeSkin = (s: string) => {
    const next = { ...prefs, skin: s };
    setPrefs(next);
    savePrefs(next);
    engine.setSkin(s);
  };

  const changeDifficulty = (d: "easy" | "normal" | "hard") => {
    const next = { ...prefs, difficulty: d };
    setPrefs(next);
    savePrefs(next);
    engine.setDifficulty(d);
  };

  return (
    <div className="relative h-full w-full overflow-hidden bg-midnight">
      <div className="absolute top-2 left-2 z-30">
        <a href="/" className="text-xs text-slate hover:text-gold">← Hub</a>
      </div>
      <GameCanvas
        engine={engine}
        setDimensions={setDimensions}
        setCatcherLeft={setCatcherLeft}
        playWidth={engine["playW"]}
        enabled={hud.status === "playing"}
      />
      {hud.status !== "idle" && <HUD hud={hud} />}

      {hud.status === "playing" && (
        <button
          onClick={pause}
          className="absolute top-2 right-2 z-20 w-8 h-8 rounded-full bg-indigo/80 text-frost text-sm flex items-center justify-center"
          aria-label="Pause"
        >
          ⏸
        </button>
      )}

      {showStart && (
        <StartScreen
          record={recordE}
          recordTA={recordTA}
          onStart={handleStart}
          onSettings={() => setShowSettings(true)}
          onLeaderboard={() => setShowLB(true)}
        />
      )}

      {showOver && (
        <GameOverScreen
          score={lastScore}
          best={hud.mode === "endless" ? recordE : recordTA}
          isNewBest={isNewBest}
          stats={gameStats}
          onReplay={handleReplay}
          onSubmitScore={handleSubmitScore}
          onShare={handleShare}
        />
      )}

      {showPause && <PauseOverlay onResume={() => { resume(); setShowPause(false); }} />}

      {showTutorial && <Tutorial onClose={closeTutorial} />}

      {showLB && <Leaderboard entries={lbEntries} onClose={() => setShowLB(false)} />}
      {showSettings && (
        <Settings
          muted={prefs.muted}
          reducedEffects={prefs.reducedEffects}
          highContrast={prefs.highContrast}
          skin={prefs.skin}
          difficulty={prefs.difficulty}
          onToggleMute={toggleMute}
          onToggleEffects={toggleEffects}
          onToggleContrast={toggleContrast}
          onChangeSkin={changeSkin}
          onChangeDifficulty={changeDifficulty}
          onClose={() => setShowSettings(false)}
        />
      )}
    </div>
  );
}