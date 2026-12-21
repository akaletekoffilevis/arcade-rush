import type { HudState } from "../types";

interface Props { hud: HudState; }

export function HUD({ hud }: Props) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={`Score ${hud.score}, niveau ${hud.level}, vies ${hud.lives}`}
      className="absolute top-0 left-0 right-0 z-10 flex items-center justify-between px-3 py-2 text-sm pointer-events-none"
    >
      <div className="flex items-center gap-3">
        <span className="font-display text-gold text-lg">{hud.score}</span>
        <span className="text-slate">Niv {hud.level}</span>
        {hud.mode === "endless" && (
          <span className="text-ember">{Array.from({ length: hud.lives }).map((_, i) => <span key={i}>❤</span>)}</span>
        )}
        {hud.mode === "timeattack" && (
          <span className="text-plasma font-display">{Math.ceil(hud.timeLeft)}s</span>
        )}
      </div>
      <div className="flex items-center gap-3">
        {hud.combo > 1 && <span className="text-plasma">x{hud.combo}</span>}
        <span className="text-slate">Record {hud.record}</span>
      </div>
    </div>
  );
}