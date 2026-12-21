import type { Mode } from "../types";

interface Props {
  record: number;
  recordTA: number;
  onStart: (mode: Mode) => void;
  onSettings: () => void;
  onLeaderboard: () => void;
}

export function StartScreen({ record, recordTA, onStart, onSettings, onLeaderboard }: Props) {
  return (
    <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-6 bg-midnight/80 backdrop-blur-sm px-6 text-center">
      <h1 className="font-display text-5xl text-gold drop-shadow-[0_0_12px_rgba(255,209,102,0.6)]">COIN RUSH</h1>
      <p className="max-w-xs text-frost/80 text-sm leading-relaxed">
        Prêt à jouer ? Attrape les pièces dorées et évite les bombes frauduleuses. Toutes les 10 pièces, le rythme augmente.
      </p>
      <div className="flex flex-col gap-3 w-full max-w-xs">
        <button
          onClick={() => onStart("endless")}
          className="rounded-lg bg-gold text-midnight font-display py-3 active:scale-95 transition-transform"
        >
          Endless — Commencer
        </button>
        <button
          onClick={() => onStart("timeattack")}
          className="rounded-lg border border-plasma text-plasma font-display py-3 active:scale-95 transition-transform"
        >
          Time Attack 60s
        </button>
      </div>
      <div className="text-xs text-slate flex gap-4">
        <span>Record Endless: {record}</span>
        <span>Record TA: {recordTA}</span>
      </div>
      <div className="flex gap-4 text-xs text-slate">
        <button onClick={onLeaderboard} className="underline">Classement</button>
        <button onClick={onSettings} className="underline">Paramètres</button>
      </div>
    </div>
  );
}