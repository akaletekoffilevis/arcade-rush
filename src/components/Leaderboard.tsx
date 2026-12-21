import type { LeaderEntry } from "../types";

interface Props { entries: LeaderEntry[]; onClose: () => void; }

export function Leaderboard({ entries, onClose }: Props) {
  return (
    <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-midnight/90 backdrop-blur-sm px-4">
      <div className="w-full max-w-sm">
        <h2 className="font-display text-2xl text-gold mb-3 text-center">Classement</h2>
        <div className="bg-indigo rounded-lg overflow-hidden">
          {entries.length === 0 && <div className="p-4 text-center text-slate text-sm">Aucun score</div>}
          {entries.map((e, i) => (
            <div key={i} className="flex items-center justify-between px-4 py-2 border-b border-slate/10 text-sm">
              <span className="text-slate w-6">{i + 1}</span>
              <span className="flex-1 text-frost">{e.name}</span>
              <span className="text-gold font-display">{e.score}</span>
              <span className="text-slate text-xs ml-2">{e.mode === "endless" ? "E" : "TA"}</span>
            </div>
          ))}
        </div>
        <button onClick={onClose} className="mt-3 w-full rounded-lg border border-slate/30 text-slate py-2 text-sm">Fermer</button>
      </div>
    </div>
  );
}