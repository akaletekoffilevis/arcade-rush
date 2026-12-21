interface Props {
  score: number;
  best: number;
  isNewBest: boolean;
  stats?: { maxCombo: number; coins: number; level: number };
  onReplay: () => void;
  onSubmitScore: (name: string) => void;
  onShare?: () => void;
}

export function GameOverScreen({ score, best, isNewBest, stats, onReplay, onSubmitScore, onShare }: Props) {
  return (
    <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-5 bg-midnight/90 backdrop-blur-sm px-6 text-center">
      <h2 className="font-display text-4xl text-ember">GAME OVER</h2>
      <div className="text-frost">
        <div className="text-3xl font-display text-gold">{score}</div>
        <div className="text-xs text-slate">Meilleur: {best}{isNewBest ? " — Nouveau record !" : ""}</div>
      </div>
      {stats && (
        <div className="flex gap-4 text-xs text-slate">
          <span>Niveau {stats.level}</span>
          <span>Pièces {stats.coins}</span>
          <span>Combo max {stats.maxCombo}</span>
        </div>
      )}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const fd = new FormData(e.currentTarget);
          const name = String(fd.get("name") || "").trim() || "Anon";
          onSubmitScore(name);
        }}
        className="flex gap-2 w-full max-w-xs"
      >
        <input
          name="name"
          maxLength={12}
          placeholder="Ton pseudo"
          className="flex-1 rounded-md bg-indigo px-3 py-2 text-frost border border-slate/30 focus:outline-none focus:border-gold"
        />
        <button type="submit" className="rounded-md bg-plasma text-midnight px-3 py-2 font-display text-xs">OK</button>
      </form>
      {onShare && (
        <button
          onClick={onShare}
          className="rounded-lg border border-plasma text-plasma font-display py-2 px-6 active:scale-95 transition-transform text-sm"
        >
          Partager
        </button>
      )}
      <button
        onClick={onReplay}
        className="rounded-lg bg-gold text-midnight font-display py-3 px-8 active:scale-95 transition-transform"
      >
        Rejouer
      </button>
    </div>
  );
}