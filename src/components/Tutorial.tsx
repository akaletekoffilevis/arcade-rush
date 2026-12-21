interface Props { onClose: () => void; }

export function Tutorial({ onClose }: Props) {
  return (
    <div className="absolute inset-0 z-40 flex flex-col items-center justify-center gap-4 bg-midnight/95 px-6 text-center">
      <h2 className="font-display text-3xl text-gold">Comment jouer</h2>
      <div className="max-w-sm text-sm text-frost/80 space-y-2 text-left">
        <p>← → ou A/D (ou glisser) pour déplacer l'attrapeur.</p>
        <p>Attrape les pièces dorées, évite les bombes.</p>
        <p>Toutes les 10 pièces, le niveau et la vitesse augmentent.</p>
        <p>Power-ups : bouclier, aimant, ralenti, double score, +1 vie, combo boost.</p>
        <p>Échap / P pour mettre en pause.</p>
      </div>
      <button onClick={onClose} className="rounded-lg bg-gold text-midnight font-display py-3 px-8 active:scale-95 transition-transform">
        Compris !
      </button>
    </div>
  );
}