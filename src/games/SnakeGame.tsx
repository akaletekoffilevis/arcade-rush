import { useEffect, useRef, useState } from "react";
import { loadGameBest, saveGameBest } from "../game/storage";

export default function SnakeGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(() => loadGameBest("snake"));
  const [status, setStatus] = useState<"idle" | "playing" | "over">("idle");
  const statusRef = useRef(status);
  useEffect(() => { statusRef.current = status; }, [status]);
  useEffect(() => {
    if (status === "over" && score > best) {
      saveGameBest("snake", score);
      setBest(score);
    }
  }, [status, score, best]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const COLS = 24, ROWS = 18, CELL = 20;
    const W = COLS * CELL, H = ROWS * CELL;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.floor(rect.width * dpr);
      canvas.height = Math.floor(rect.height * dpr);
      const scale = Math.min(rect.width / W, rect.height / H);
      ctx.setTransform(dpr * scale, 0, 0, dpr * scale, dpr * (rect.width - W * scale) / 2, dpr * (rect.height - H * scale) / 2);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    let snake = [{ x: 10, y: 9 }, { x: 9, y: 9 }, { x: 8, y: 9 }];
    let dir = { x: 1, y: 0 };
    let nextDir = { x: 1, y: 0 };
    let food = { x: 15, y: 9 };
    let acc = 0;
    const STEP = 0.13;
    let sc = 0;

    const placeFood = () => {
      let ok = false;
      while (!ok) {
        food = { x: Math.floor(Math.random() * COLS), y: Math.floor(Math.random() * ROWS) };
        ok = !snake.some((s) => s.x === food.x && s.y === food.y);
      }
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowUp" && dir.y !== 1) nextDir = { x: 0, y: -1 };
      if (e.key === "ArrowDown" && dir.y !== -1) nextDir = { x: 0, y: 1 };
      if (e.key === "ArrowLeft" && dir.x !== 1) nextDir = { x: -1, y: 0 };
      if (e.key === "ArrowRight" && dir.x !== -1) nextDir = { x: 1, y: 0 };
    };
    // touch swipe
    let touchStart: { x: number; y: number } | null = null;
    const onTouchStart = (e: TouchEvent) => { if (e.touches[0]) touchStart = { x: e.touches[0].clientX, y: e.touches[0].clientY }; };
    const onTouchEnd = (e: TouchEvent) => {
      if (!touchStart || !e.changedTouches[0]) return;
      const dx = e.changedTouches[0].clientX - touchStart.x;
      const dy = e.changedTouches[0].clientY - touchStart.y;
      if (Math.abs(dx) > Math.abs(dy)) {
        if (dx > 0 && dir.x !== -1) nextDir = { x: 1, y: 0 };
        else if (dx < 0 && dir.x !== 1) nextDir = { x: -1, y: 0 };
      } else {
        if (dy > 0 && dir.y !== -1) nextDir = { x: 0, y: 1 };
        else if (dy < 0 && dir.y !== 1) nextDir = { x: 0, y: -1 };
      }
      touchStart = null;
    };

    window.addEventListener("keydown", onKey);
    canvas.addEventListener("touchstart", onTouchStart);
    canvas.addEventListener("touchend", onTouchEnd);

    let last = 0, raf = 0;
    const loop = (t: number) => {
      if (last === 0) last = t;
      const dt = (t - last) / 1000;
      last = t;
      if (statusRef.current === "playing") {
        acc += dt;
        if (acc >= STEP) {
          acc = 0;
          dir = nextDir;
          const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
          // wall collision
          if (head.x < 0 || head.x >= COLS || head.y < 0 || head.y >= ROWS) {
            setStatus("over");
          } else if (snake.some((s) => s.x === head.x && s.y === head.y)) {
            setStatus("over");
          } else {
            snake.unshift(head);
            if (head.x === food.x && head.y === food.y) {
              sc += 10; setScore(sc); placeFood();
            } else {
              snake.pop();
            }
          }
        }
      }

      // draw
      ctx.fillStyle = "#0B1026";
      ctx.fillRect(0, 0, W, H);
      // grid
      ctx.strokeStyle = "rgba(255,255,255,0.04)";
      for (let i = 0; i <= COLS; i++) { ctx.beginPath(); ctx.moveTo(i * CELL, 0); ctx.lineTo(i * CELL, H); ctx.stroke(); }
      for (let j = 0; j <= ROWS; j++) { ctx.beginPath(); ctx.moveTo(0, j * CELL); ctx.lineTo(W, j * CELL); ctx.stroke(); }
      // food
      ctx.fillStyle = "#E63946";
      ctx.beginPath(); ctx.arc(food.x * CELL + CELL / 2, food.y * CELL + CELL / 2, CELL / 2 - 2, 0, Math.PI * 2); ctx.fill();
      // snake
      snake.forEach((s, i) => {
        ctx.fillStyle = i === 0 ? "#FFD166" : "#F4A261";
        ctx.fillRect(s.x * CELL + 1, s.y * CELL + 1, CELL - 2, CELL - 2);
      });

      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("keydown", onKey);
      canvas.removeEventListener("touchstart", onTouchStart);
      canvas.removeEventListener("touchend", onTouchEnd);
    };
  }, []);

  const start = () => { setScore(0); setStatus("playing"); };

  return (
    <div className="relative h-full w-full overflow-hidden bg-midnight flex flex-col">
      <div className="absolute top-2 left-2 z-30"><a href="/" className="text-xs text-slate hover:text-gold">← Hub</a></div>
      <div className="flex items-center justify-center gap-4 py-2 text-sm z-10">
        <span className="font-display text-gold">SNAKE</span>
        <span className="text-slate">Score {score}</span>
        <span className="text-slate">Meilleur {best}</span>
      </div>
      <div className="flex-1 relative">
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full block" style={{ touchAction: "none" }} />
        {status !== "playing" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-midnight/80">
            <div className="font-display text-3xl text-gold">{status === "over" ? "GAME OVER" : "SNAKE"}</div>
            {status === "over" && <div className="text-frost text-sm">Score : {score}</div>}
            <button onClick={start} className="rounded-lg bg-gold text-midnight font-display py-3 px-8 active:scale-95 transition-transform">
              {status === "over" ? "Rejouer" : "Commencer"}
            </button>
            <p className="text-xs text-slate">Flèches ou swipe</p>
          </div>
        )}
      </div>
    </div>
  );
}