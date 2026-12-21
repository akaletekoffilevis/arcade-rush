import { useEffect, useRef, useState } from "react";
import { loadGameBest, saveGameBest } from "../game/storage";

export default function BreakoutGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(() => loadGameBest("breakout"));
  const [lives, setLives] = useState(3);
  const [status, setStatus] = useState<"idle" | "playing" | "over">("idle");
  const statusRef = useRef(status);
  useEffect(() => { statusRef.current = status; }, [status]);
  useEffect(() => {
    if (status === "over" && score > best) {
      saveGameBest("breakout", score);
      setBest(score);
    }
  }, [status, score, best]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const W = 480, H = 400;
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

    const PADDLE_W = 80, PADDLE_H = 10;
    let paddleX = W / 2 - PADDLE_W / 2;
    let ball = { x: W / 2, y: H - 40, vx: 220, vy: -220 };
    const BRICK_ROWS = 5, BRICK_COLS = 8;
    const BRICK_W = W / BRICK_COLS - 4, BRICK_H = 16;
    let bricks: { x: number; y: number; alive: boolean; color: string }[] = [];
    const colors = ["#E63946", "#FFD166", "#00E5FF", "#F4A261", "#CBD5E1"];
    const initBricks = () => {
      bricks = [];
      for (let r = 0; r < BRICK_ROWS; r++)
        for (let c = 0; c < BRICK_COLS; c++)
          bricks.push({ x: c * (BRICK_W + 4) + 2, y: r * (BRICK_H + 4) + 30, alive: true, color: colors[r] });
    };
    initBricks();

    let sc = 0, lv = 3;
    const onMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * W;
      paddleX = Math.max(0, Math.min(W - PADDLE_W, x - PADDLE_W / 2));
    };
    const onTouch = (e: TouchEvent) => {
      e.preventDefault();
      if (!e.touches[0]) return;
      const rect = canvas.getBoundingClientRect();
      const x = ((e.touches[0].clientX - rect.left) / rect.width) * W;
      paddleX = Math.max(0, Math.min(W - PADDLE_W, x - PADDLE_W / 2));
    };
    canvas.addEventListener("mousemove", onMove);
    canvas.addEventListener("touchmove", onTouch, { passive: false });

    let last = 0, raf = 0;
    const resetBall = () => { ball.x = W / 2; ball.y = H - 40; ball.vx = 220 * (Math.random() > 0.5 ? 1 : -1); ball.vy = -220; };

    const loop = (t: number) => {
      if (last === 0) last = t;
      const dt = Math.min((t - last) / 1000, 0.05);
      last = t;
      if (statusRef.current === "playing") {
        ball.x += ball.vx * dt;
        ball.y += ball.vy * dt;
        if (ball.x - 6 < 0) { ball.x = 6; ball.vx = Math.abs(ball.vx); }
        if (ball.x + 6 > W) { ball.x = W - 6; ball.vx = -Math.abs(ball.vx); }
        if (ball.y - 6 < 0) { ball.y = 6; ball.vy = Math.abs(ball.vy); }
        // paddle
        if (ball.y + 6 > H - 20 && ball.x > paddleX && ball.x < paddleX + PADDLE_W) {
          ball.y = H - 26; ball.vy = -Math.abs(ball.vy);
          ball.vx += (ball.x - (paddleX + PADDLE_W / 2)) * 3;
        }
        // bricks
        for (const b of bricks) {
          if (!b.alive) continue;
          if (ball.x > b.x && ball.x < b.x + BRICK_W && ball.y - 6 < b.y + BRICK_H && ball.y + 6 > b.y) {
            b.alive = false;
            ball.vy = -ball.vy;
            sc += 10; setScore(sc);
          }
        }
        if (ball.y > H) {
          lv -= 1; setLives(lv);
          if (lv <= 0) setStatus("over");
          else resetBall();
        }
        if (bricks.every((b) => !b.alive)) {
          initBricks(); resetBall(); ball.vx *= 1.1; ball.vy *= 1.1;
        }
      }

      ctx.fillStyle = "#0B1026";
      ctx.fillRect(0, 0, W, H);
      // bricks
      for (const b of bricks) {
        if (!b.alive) continue;
        ctx.fillStyle = b.color;
        ctx.fillRect(b.x, b.y, BRICK_W, BRICK_H);
      }
      // paddle
      ctx.fillStyle = "#FFD166";
      ctx.fillRect(paddleX, H - 20, PADDLE_W, PADDLE_H);
      // ball
      ctx.fillStyle = "#F1F5F9";
      ctx.beginPath(); ctx.arc(ball.x, ball.y, 6, 0, Math.PI * 2); ctx.fill();

      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      canvas.removeEventListener("mousemove", onMove);
      canvas.removeEventListener("touchmove", onTouch);
    };
  }, []);

  const start = () => { setScore(0); setLives(3); setStatus("playing"); };

  return (
    <div className="relative h-full w-full overflow-hidden bg-midnight flex flex-col">
      <div className="absolute top-2 left-2 z-30"><a href="/" className="text-xs text-slate hover:text-gold">← Hub</a></div>
      <div className="flex items-center justify-center gap-4 py-2 text-sm z-10">
        <span className="font-display text-gold">BREAKOUT</span>
        <span className="text-slate">Score {score}</span>
        <span className="text-ember">Vies {lives}</span>
        <span className="text-slate">Meilleur {best}</span>
      </div>
      <div className="flex-1 relative">
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full block" style={{ touchAction: "none" }} />
        {status !== "playing" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-midnight/80">
            <div className="font-display text-3xl text-gold">{status === "over" ? "GAME OVER" : "BREAKOUT"}</div>
            {status === "over" && <div className="text-frost text-sm">Score : {score}</div>}
            <button onClick={start} className="rounded-lg bg-gold text-midnight font-display py-3 px-8 active:scale-95 transition-transform">
              {status === "over" ? "Rejouer" : "Commencer"}
            </button>
            <p className="text-xs text-slate">Souris/tactile pour bouger</p>
          </div>
        )}
      </div>
    </div>
  );
}