import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import CoinRushGame from "./games/CoinRushGame";
import PongGame from "./games/PongGame";
import SnakeGame from "./games/SnakeGame";
import BreakoutGame from "./games/BreakoutGame";
import TetrisGame from "./games/TetrisGame";
import SpaceInvadersGame from "./games/SpaceInvadersGame";

function Hub() {
  const games = [
    { to: "/coin-rush", name: "COIN RUSH", desc: "Attrape les pièces, évite les bombes", border: "border-gold/30", hover: "hover:border-gold", text: "text-gold" },
    { to: "/pong", name: "PONG", desc: "Le classique, vs IA", border: "border-plasma/30", hover: "hover:border-plasma", text: "text-plasma" },
    { to: "/snake", name: "SNAKE", desc: "Mange, grandis, survive", border: "border-gold/30", hover: "hover:border-gold", text: "text-gold" },
    { to: "/breakout", name: "BREAKOUT", desc: "Casse les briques", border: "border-plasma/30", hover: "hover:border-plasma", text: "text-plasma" },
    { to: "/tetris", name: "TETRIS", desc: "Puzzle classique", border: "border-gold/30", hover: "hover:border-gold", text: "text-gold" },
    { to: "/space-invaders", name: "SPACE INVADERS", desc: "Shoot'em up, aliens", border: "border-plasma/30", hover: "hover:border-plasma", text: "text-plasma" },
  ];
  return (
    <div className="h-full w-full flex flex-col items-center justify-center gap-6 bg-midnight px-6 overflow-auto">
      <h1 className="font-display text-5xl text-gold drop-shadow-[0_0_12px_rgba(255,209,102,0.6)]">ARCADE RUSH</h1>
      <p className="text-frost/70 text-sm">Choisis ton jeu</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 w-full max-w-2xl">
        {games.map((g) => (
          <Link
            key={g.to}
            to={g.to}
            className={`rounded-xl bg-indigo border ${g.border} p-6 text-center ${g.hover} transition-colors active:scale-95`}
          >
            <div className={`font-display text-2xl ${g.text} mb-1`}>{g.name}</div>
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