interface Props {
  muted: boolean;
  reducedEffects: boolean;
  highContrast: boolean;
  skin: string;
  difficulty: "easy" | "normal" | "hard";
  onToggleMute: () => void;
  onToggleEffects: () => void;
  onToggleContrast: () => void;
  onChangeSkin: (s: string) => void;
  onChangeDifficulty: (d: "easy" | "normal" | "hard") => void;
  onClose: () => void;
}

export function Settings({
  muted,
  reducedEffects,
  highContrast,
  skin,
  difficulty,
  onToggleMute,
  onToggleEffects,
  onToggleContrast,
  onChangeSkin,
  onChangeDifficulty,
  onClose,
}: Props) {
  const skins = [
    { id: "gold", label: "Or", color: "#FFD166" },
    { id: "plasma", label: "Plasma", color: "#00E5FF" },
    { id: "ember", label: "Braise", color: "#E63946" },
    { id: "green", label: "Néon", color: "#00E676" },
  ];
  return (
    <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-midnight/90 backdrop-blur-sm px-4">
      <div className="w-full max-w-sm bg-indigo rounded-lg p-4">
        <h2 className="font-display text-2xl text-gold mb-3 text-center">Paramètres</h2>
        <div className="flex items-center justify-between py-2 border-b border-slate/10">
          <span className="text-frost text-sm">Son</span>
          <button onClick={onToggleMute} className="text-sm text-plasma">{muted ? "Muet" : "Activé"}</button>
        </div>
        <div className="flex items-center justify-between py-2 border-b border-slate/10">
          <span className="text-frost text-sm">Effets réduits</span>
          <button onClick={onToggleEffects} className="text-sm text-plasma">{reducedEffects ? "Oui" : "Non"}</button>
        </div>
        <div className="flex items-center justify-between py-2 border-b border-slate/10">
          <span className="text-frost text-sm">Haut contraste</span>
          <button onClick={onToggleContrast} className="text-sm text-plasma">{highContrast ? "Oui" : "Non"}</button>
        </div>
        <div className="py-2 border-b border-slate/10">
          <span className="text-frost text-sm block mb-2">Skin</span>
          <div className="flex gap-2">
            {skins.map((s) => (
              <button
                key={s.id}
                onClick={() => onChangeSkin(s.id)}
                className={`w-8 h-8 rounded-full border-2 ${skin === s.id ? "border-gold" : "border-transparent"}`}
                style={{ backgroundColor: s.color }}
                aria-label={s.label}
              />
            ))}
          </div>
        </div>
        <div className="py-2 border-b border-slate/10">
          <span className="text-frost text-sm block mb-2">Difficulté</span>
          <div className="flex gap-2">
            {(["easy", "normal", "hard"] as const).map((d) => (
              <button
                key={d}
                onClick={() => onChangeDifficulty(d)}
                className={`px-3 py-1 rounded text-xs ${difficulty === d ? "bg-gold text-midnight" : "border border-slate/30 text-slate"}`}
              >
                {d === "easy" ? "Facile" : d === "normal" ? "Normal" : "Difficile"}
              </button>
            ))}
          </div>
        </div>
        <button onClick={onClose} className="mt-3 w-full rounded-lg border border-slate/30 text-slate py-2 text-sm">Fermer</button>
      </div>
    </div>
  );
}