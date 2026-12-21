# Contributing to Arcade Rush

Merci de contribuer ! Quelques règles simples.

## Démarrer

```bash
npm install
npm run dev
```

## Ajouter un jeu

1. Créer `src/games/<Nom>Game.tsx` (composant React, canvas pour le rendu).
2. L'ajouter au hub dans `src/App.tsx` (route + carte).
3. Ajouter une entrée dans `docs/roadmap.md`.

## Style

- TypeScript strict, pas de `any` non justifié.
- Tailwind pour l'UI, canvas pour le jeu.
- Respecter `prefers-reduced-motion` et la perf mobile (pooling, DPR cap 2).
- Tests pour la logique pure (Vitest).

## Commits

Messages courts en français ou anglais, préfixe type : `feat:`, `fix:`, `docs:`, `chore:`.

## Pull requests

- Une PR = un changement cohérent.
- Vérifier `npm run build` et `npm test` avant de pousser.
- Ne jamais committer `node_modules/`, `dist/` ou `.superpowers/` (déjà ignorés).
