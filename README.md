# Arcade Rush

Arcade Rush est une plateforme de mini-jeux web (arcade) mobile-first, construite en React + Vite + TypeScript + Tailwind, avec rendu Canvas pour des performances fluides sur téléphone.

## Jeux disponibles

- **Coin Rush** — attrape les pièces dorées, évite les bombes frauduleuses. Mode Endless et Time Attack. Combo, power-ups (bouclier, aimant), fever mode.
- **Pong** — le classique, contre une IA.
- **Snake** — le serpent grandissant, mange les pommes, évite les murs.
- **Breakout** — casse les briques avec la balle et la raquette.
- **Space Invaders** — shoot'em up, aliens + vaisseau + boucliers.

## Démarrage

```bash
npm install
npm run dev
```

Ouvre http://127.0.0.1:5173.

## Scripts

- `npm run dev` — serveur de dev
- `npm run build` — build production (tsc + vite)
- `npm run preview` — prévisualisation du build
- `npm test` — tests (Vitest)

## Structure

```
src/
├── games/          # un fichier par jeu (CoinRushGame, PongGame, SnakeGame, BreakoutGame, TetrisGame)
├── components/     # composants UI partagés
├── game/           # logique partagée (storage, audio, scoring, spawner, engine)
├── hooks/          # hooks React
├── render/         # rendu canvas
└── App.tsx         # hub + router
public/
└── sounds/         # sons optionnels (voir README.md dans le dossier)
```

## Sons

Les sons sont générés de façon procédurale (Web Audio) par défaut. Pour utiliser des fichiers audio réels, dépose-les dans `public/sounds/` avec les noms attendus (voir `public/sounds/README.md`). Les fichiers présents sont servis automatiquement par Vercel.

## Déploiement (Vercel)

Le projet est prévu pour Vercel (CI/CD sur push) :
1. Importer le repo GitHub dans Vercel.
2. Framework preset : Vite (détection auto).
3. Build command : `npm run build`, output : `dist`.
4. Chaque push sur `main` déclenche un déploiement.

## Roadmap

Voir `docs/roadmap.md` pour la liste complète des features planifiées :
- Leaderboard en ligne (quand le backend sera prêt)
- Skins / thèmes
- Sons réels (drop-in dans public/sounds/)
- Comptes utilisateurs, dashboard admin, API (projet séparé)
- Missions quotidiennes, boss bombs, multiplayer, partage social

## Licence

MIT — voir `LICENSE`.

## Contribution

Voir `CONTRIBUTING.md`.
