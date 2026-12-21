interface Props { onResume: () => void; }

export function PauseOverlay({ onResume }: Props) {
  return (
    <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-4 bg-midnight/80 backdrop-blur-sm">
      <h2 className="font-display text-3xl text-gold">PAUSE</h2>
      <button
        onClick={onResume}
        className="rounded-lg bg-gold text-midnight font-display py-3 px-8 active:scale-95 transition-transform"
      >
        Reprendre
      </button>
      <p className="text-xs text-slate">Échap / P pour reprendre</p>
    </div>
  );
}