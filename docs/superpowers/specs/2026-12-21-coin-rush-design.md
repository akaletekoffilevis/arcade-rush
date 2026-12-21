# Coin Rush — Design Document

**Date:** 2026-12-21
**Status:** Approved (approach + scope agreed in conversation)
**Project:** `C:\Users\hp\Desktop\coin-rush` (new, standalone)

## Intent & why

A fast, juicy arcade coin-catcher that runs smoothly on **any phone browser** without lag. Catch golden coins, dodge fraudulent bombs, climb levels as the pace rises. Built as a polished, distinctive mini-game (not a generic template) that can later grow into a fuller product (accounts, admin dashboard) per the roadmap.

## Goals

- Playable at 60 fps on low-end mobile browsers.
- Distinctive arcade-neon visual identity (not a default template look).
- Two modes: Endless and Time Attack (60 s).
- Score, level, lives, combo, record, local leaderboard.
- Power-ups (shield, magnet), particles, screen shake, fever mode.
- Audio with mute; preferences persisted.
- Pause (manual + auto on hidden tab).

## Non-goals (V1)

- User accounts / authentication.
- Admin dashboard.
- Missions, themes/skins, boss bombs, multiplayer, social sharing.
- Server-side leaderboard (local only in V1).

## Anti-goals

- No DOM-based game world (would lag on mobile).
- No heavy game engine (Phaser etc.) — keep bundle small.
- No generic "SaaS card" UI or default AI-template aesthetics.
- No motion that ignores `prefers-reduced-motion`.

## Constraints

- Stack: React 19 + Vite + Tailwind v4 + TypeScript (consistent with existing projects).
- Game world rendered on a single `<canvas>` (Canvas 2D), React only for HUD/menus/settings.
- Mobile-first performance: object pooling, DPR capped at 2, particle cap, reduced effects on mobile, passive touch listeners, `touch-action: none`, auto-pause on `visibilitychange`.
- Audio unlocked on first user gesture (mobile rule).
- Record/preferences/leaderboard in `localStorage`.

## Approaches considered

- **A. HTML/JS vanilla (canvas)** — max perf, but off-stack and hard to grow toward dashboard/admin later. Rejected.
- **B. React + DOM rendering** — too heavy on mobile with particles + many objects. Rejected for the perf constraint.
- **C. React (Vite/TS/Tailwind) + Canvas 2D game world + React overlay UI** — consistent stack + mobile perf. **Chosen.**

## Visual identity (distinctive, arcade-neon)

- **Palette (named hex):**
  - `Midnight` #0B1026 (background)
  - `Deep Indigo` #161B33 (surface)
  - `Coin Gold` #FFD166 (coins, accents)
  - `Ember Red` #E63946 (bombs, danger)
  - `Plasma Cyan` #00E5FF (power-ups, highlights)
  - `Frost` #F1F5F9 (text)
  - `Slate` #64748B (muted)
- **Typography:** `Bungee` (display/headlines, arcade chunky) + `Space Grotesk` (UI/body). Clearly distinct roles.
- **Layout:** full-bleed canvas as the hero; HUD overlaid at top; menus centered, card-less, with a single strong focal element (the game canvas). Left-aligned body copy.
- **Motion:** one orchestrated moment (level-up celebration); motion otherwise answers user action. Respect `prefers-reduced-motion`.
- **Copy:** plain, arcade-flavored, active voice. "Commencer", "Pause", "Rejouer", "Record".

## Game design (the how)

### World & objects
- Playfield: responsive canvas, aspect ~9:16 on mobile, wider on desktop but capped play width.
- Falling objects: bronze coin (1 pt), silver (2), gold (5), bomb (-1 life). Spawn from top with horizontal drift; gravity + slight sway.
- Catcher: bottom, movable via keyboard (←→/AD), mouse drag, touch drag. Width ~18% of playfield.
- Object pooling for coins/bombs/particles; spawn rate scales with level.

### Scoring & progression
- Catch coin: +points × combo multiplier. Combo increments on consecutive catches; resets on miss or bomb hit.
- Bomb hit: -1 life, screen shake (light), combo reset, brief invulnerability (~0.6 s).
- Every 10 coins caught → level up: speed +, spawn rate +, celebration animation, fever mode (coin rain) for ~3 s.
- 0 lives → game over screen with final score, best, "Rejouer".

### Modes
- **Endless:** lives start at 3, speed ramps indefinitely.
- **Time Attack:** 60 s timer, no lives (hearts hidden). Bomb hit = -3 s (no life loss). Pieces still spawn; bomb spawns too. Ends when timer reaches 0.

### Power-ups (spawn as rare "star" objects)
- Shield: absorb next bomb.
- Magnet: attract nearby coins for 5 s.

### Feedback
- Particles on catch (gold burst) and explosion (red shards), capped count.
- Screen shake on bomb (reduced on mobile / reduced-motion).
- Level-up: flash + text + fever rain.
- HUD: score, level, lives (hearts), record, combo (when >1), timer (Time Attack).

### Audio
- Purely procedural via Web Audio API (oscillators + noise), no audio files, no asset pipeline. SFX: coin (pitch scales with combo), bomb, level-up, power-up, game-over, fever. **No background music in V1** (can be added later as a file-based layer). Mute toggle; preference persisted. Unlock on first gesture.

### Persistence (localStorage)
- `cr_record` best score (Endless).
- `cr_record_ta` best (Time Attack).
- `cr_prefs` { muted, reducedEffects, controlSensitivity }.
- `cr_leaderboard` top 10 { name, score, mode, date }.

### Pause
- Manual: Esc / P. Auto: `visibilitychange` (hidden → pause). Overlay with "Reprendre".

## What's left to the builder (intentional)

- Exact particle counts, spawn curves, and easing — tune for feel.
- Canvas rendering details (glow, shadows) — keep cheap (no per-frame expensive filters on mobile).
- Leaderboard name entry UX (simple prompt vs. inline).
- Whether to include a tiny tutorial overlay on first run (recommended: yes, dismissible).

## Roadmap reference

See `docs/roadmap.md` for V2+ (accounts, admin dashboard, missions, themes, boss bombs, multiplayer, social share).
</doc>

## Approval

Approved by user on 2026-12-21 ("bien, on part dessus alors mais super jolie"). Next step: invoke `writing-plans`.
