import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import CoinRushGame from "./games/CoinRushGame";
import PongGame from "./games/PongGame";
import SnakeGame from "./games/SnakeGame";
import BreakoutGame from "./games/BreakoutGame";
import TetrisGame from "./games/TetrisGame";
import SpaceInvadersGame from "./games/SpaceInvadersGame";

function Hub() {
  const games = [
    { to: "/coin-rush", name: "COIN RUSH", desc: "Attrape les pièces, évite les bombes", border: "border-gold/40", hover: "hover:border-gold", text: "text-gold", glow: "hover:shadow-[0_0_24px_rgba(255,209,102,0.35)]" },
    { to: "/pong", name: "PONG", desc: "Le classique, vs IA", border: "border-plasma/40", hover: "hover:border-plasma", text: "text-plasma", glow: "hover:shadow-[0_0_24px_rgba(0,229,255,0.35)]" },
    { to: "/snake", name: "SNAKE", desc: "Mange, grandis, survive", border: "border-gold/40", hover: "hover:border-gold", text: "text-gold", glow: "hover:shadow-[0_0_24px_rgba(255,209,102,0.35)]" },
    { to: "/breakout", name: "BREAKOUT", desc: "Casse les briques", border: "border-plasma/40", hover: "hover:border-plasma", text: "text-plasma", glow: "hover:shadow-[0_0_24px_rgba(0,229,255,0.35)]" },
    { to: "/tetris", name: "TETRIS", desc: "Puzzle classique", border: "border-gold/40", hover: "hover:border-gold", text: "text-gold", glow: "hover:shadow-[0_0_24px_rgba(255,209,102,0.35)]" },
    { to: "/space-invaders", name: "SPACE INVADERS", desc: "Shoot'em up, aliens", border: "border-plasma/40", hover: "hover:border-plasma", text: "text-plasma", glow: "hover:shadow-[0_0_24px_rgba(0,229,255,0.35)]" },
  ];
  return (
    <div className="relative h-full w-full overflow-hidden bg-midnight flex flex-col items-center justify-center gap-6 px-6 py-8">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(255,209,102,0.08),_transparent_60%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,_rgba(0,229,255,0.06),_transparent_60%)]" />
      <h1 className="relative font-display text-5xl sm:text-6xl text-gold drop-shadow-[0_0_16px_rgba(255,209,102,0.7)]">
        ARCADE RUSH
      </h1>
      <p className="relative text-frost/70 text-sm">Choisis ton jeu</p>
      <div className="relative grid grid-cols-2 sm:grid-cols-3 gap-4 w-full max-w-3xl">
        {games.map((g) => (
          <Link
            key={g.to}
            to={g.to}
            className={`group rounded-2xl bg-indigo/60 backdrop-blur border ${g.border} p-5 text-center ${g.hover} ${g.glow} transition-all active:scale-95`}
          >
            <div className={`font-display text-xl ${g.text} mb-1 group-hover:scale-105 transition-transform`}>{g.name}</div>
            <div className="text-xs text-slate">{g.desc}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Hub />} />
        <Route path="/coin-rush" element={<CoinRushGame />} />
        <Route path="/pong" element={<PongGame />} />
        <Route path="/snake" element={<SnakeGame />} />
        <Route path="/breakout" element={<BreakoutGame />} />
        <Route path="/tetris" element={<TetrisGame />} />
        <Route path="/space-invaders" element={<SpaceInvadersGame />} />
      </Routes>
    </BrowserRouter>
  );
}