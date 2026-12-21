import { useCallback, useEffect, useRef, useState } from "react";
import { GameEngine } from "../game/engine";
import { AudioEngine } from "../game/audio";
import { CONFIG } from "../config";
import type { HudState, Mode } from "../types";

export function useGame() {
  const engineRef = useRef<GameEngine>(new GameEngine());
  const audioRef = useRef<AudioEngine>(new AudioEngine());
  const rafRef = useRef<number>(0);
  const lastRef = useRef<number>(0);
  const [hud, setHud] = useState<HudState>({
    score: 0,
    level: 1,
    lives: CONFIG.LIVES_START,
    combo: 0,
    maxCombo: 0,
    record: 0,
    timeLeft: CONFIG.TIMEATTACK_DURATION,
    status: "idle",
    mode: "endless",
  });

  useEffect(() => {
    const engine = engineRef.current;
    const audio = audioRef.current;
    engine.setAudio(audio);
    engine.onHud(setHud);

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    engine.setReduced(reduced || CONFIG.DEFAULT_PREFS.reducedEffects);

    // load prefs
    // (storage imported lazily to avoid SSR; fine in browser)
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const loop = useCallback((t: number) => {
    const engine = engineRef.current;
    if (lastRef.current === 0) lastRef.current = t;
    const dt = (t - lastRef.current) / 1000;
    lastRef.current = t;
    if (engine.status === "playing") {
      engine.update(dt);
    }
    rafRef.current = requestAnimationFrame(loop);
  }, []);

  useEffect(() => {
    rafRef.current = requestAnimationFrame(loop);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [loop]);

  // auto-pause on hidden
  useEffect(() => {
    const onVis = () => {
      const engine = engineRef.current;
      if (document.hidden && engine.status === "playing") engine.pause();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  const unlockAudio = useCallback(() => {
    audioRef.current.unlock();
  }, []);

  const start = useCallback((mode: Mode) => {
    unlockAudio();
    engineRef.current.start(mode);
  }, [unlockAudio]);

  const pause = useCallback(() => engineRef.current.pause(), []);
  const resume = useCallback(() => engineRef.current.resume(), []);
  const reset = useCallback(() => engineRef.current.reset(), []);

  const setCatcherLeft = useCallback((x: number | ((p: number) => number)) => {
    const engine = engineRef.current;
    const cw = engine["playW"] * CONFIG.CATCHER_WIDTH_RATIO;
    const playW = engine["playW"];
    const cur = engine.getCatcherX();
    const invert = engine["invertControls"] as boolean;
    let next = typeof x === "function" ? x(cur) : x;
    if (invert) next = playW - cw - next;
    engine.setCatcherX(Math.max(0, Math.min(playW - cw, next)));
  }, []);

  const setDimensions = useCallback((w: number, h: number) => {
    engineRef.current.setDimensions(w, h);
  }, []);

  const setMuted = useCallback((v: boolean) => {
    audioRef.current.setMuted(v);
  }, []);

  return {
    engine: engineRef.current,
    audio: audioRef.current,
    hud,
    start,
    pause,
    resume,
    reset,
    setCatcherLeft,
    setDimensions,
    unlockAudio,
    setMuted,
  };
}