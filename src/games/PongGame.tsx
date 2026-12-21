import { useEffect, useRef, useState } from "react";
import { loadGameBest, saveGameBest } from "../game/storage";
import { AudioEngine } from "../game/audio";

export default function PongGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState({ player: 0, ai: 0 });
  const [best, setBest] = useState(() => loadGameBest("pong"));
  const [difficulty, setDifficulty] = useState<"easy" | "normal" | "hard">("normal");
  const [status, setStatus] = useState<"idle" | "playing" | "over">("idle");
  const statusRef = useRef(status);
  useEffect(() => { statusRef.current = status; }, [status]);

  useEffect(() => {
    if (status === "over" && score.player > best) {
      saveGameBest("pong", score.player);
      setBest(score.player);
    }
  }, [status, score.player, best]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const audio = new AudioEngine();
    audio.unlock();
    const W = 640, H = 400;
    const PADDLE_H = 70, PADDLE_W = 10, BALL_R = 7;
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

    let playerY = H / 2 - PADDLE_H / 2;
    let aiY = H / 2 - PADDLE_H / 2;
    let ball = { x: W / 2, y: H / 2, vx: 260, vy: 160 };
    let playerScore = 0, aiScore = 0;
    const keys = new Set<string>();
    const trail: { x: number; y: number; a: number }[] = [];
    const particles: { x: number; y: number; vx: number; vy: number; life: number; color: string }[] = [];
    let aiReaction = 0;
    const aiSpeed = difficulty === "easy" ? 160 : difficulty === "hard" ? 320 : 220;
    const aiError = difficulty === "easy" ? 40 : difficulty === "hard" ? 8 : 20;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowUp" || e.key === "w") keys.add("U");
      if (e.key === "ArrowDown" || e.key === "s") keys.add("D");
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === "ArrowUp" || e.key === "w") keys.delete("U");
      if (e.key === "ArrowDown" || e.key === "s") keys.delete("D");
    };
    const onMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const y = ((e.clientY - rect.top) / rect.height) * H;
      playerY = Math.max(0, Math.min(H - PADDLE_H, y - PADDLE_H / 2));
    };
    const onTouch = (e: TouchEvent) => {
      e.preventDefault();
      if (!e.touches[0]) return;
      const rect = canvas.getBoundingClientRect();
      const y = ((e.touches[0].clientY - rect.top) / rect.height) * H;
      playerY = Math.max(0, Math.min(H - PADDLE_H, y - PADDLE_H / 2));
    };

    window.addEventListener("keydown", onKey);
    window.addEventListener("keyup", onKeyUp);
    canvas.addEventListener("mousemove", onMove);
    canvas.addEventListener("touchmove", onTouch, { passive: false });

    let last = 0, raf = 0;
    const resetBall = (dir: number) => {
      ball.x = W / 2; ball.y = H / 2;
      ball.vx = 260 * dir; ball.vy = (Math.random() * 2 - 1) * 180;
      trail.length = 0;
    };
    const spawnParticles = (x: number, y: number, color: string) => {
      for (let i = 0; i < 12; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = 60 + Math.random() * 80;
        particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.4, color });
      }
    };

    const loop = (t: number) => {
      if (last === 0) last = t;
      const dt = Math.min((t - last) / 1000, 0.05);
      last = t;

      if (statusRef.current === "playing") {
        if (keys.has("U")) playerY = Math.max(0, playerY - 320 * dt);
        if (keys.has("D")) playerY = Math.min(H - PADDLE_H, playerY + 320 * dt);

        // AI with reaction delay and error
        aiReaction -= dt;
        if (aiReaction <= 0) {
          aiReaction = 0.05;
          const target = ball.y - PADDLE_H / 2 + (Math.random() - 0.5) * aiError;
          const diff = target - aiY;
          aiY += Math.sign(diff) * Math.min(Math.abs(diff), aiSpeed * dt);
        }
        aiY = Math.max(0, Math.min(H - PADDLE_H, aiY));

        ball.x += ball.vx * dt;
        ball.y += ball.vy * dt;
        if (ball.y - BALL_R < 0) { ball.y = BALL_R; ball.vy = Math.abs(ball.vy); audio.sfx("click"); }
        if (ball.y + BALL_R > H) { ball.y = H - BALL_R; ball.vy = -Math.abs(ball.vy); audio.sfx("click"); }

        if (ball.x - BALL_R < PADDLE_W + 4 && ball.y > playerY && ball.y < playerY + PADDLE_H) {
          ball.x = PADDLE_W + 4 + BALL_R;
          ball.vx = Math.abs(ball.vx) * 1.05;
          ball.vy += (ball.y - (playerY + PADDLE_H / 2)) * 4;
          spawnParticles(ball.x, ball.y, "#FFD166");
          audio.sfx("coin", 1.2);
        }
        if (ball.x + BALL_R > W - PADDLE_W - 4 && ball.y > aiY && ball.y < aiY + PADDLE_H) {
          ball.x = W - PADDLE_W - 4 - BALL_R;
          ball.vx = -Math.abs(ball.vx) * 1.05;
          ball.vy += (ball.y - (aiY + PADDLE_H / 2)) * 4;
          spawnParticles(ball.x, ball.y, "#00E5FF");
          audio.sfx("coin", 0.9);
        }

        if (ball.x < 0) {
          aiScore++; setScore({ player: playerScore, ai: aiScore });
          spawnParticles(0, ball.y, "#E63946");
          audio.sfx("bomb");
          if (aiScore >= 7) setStatus("over");
          resetBall(1);
        }
        if (ball.x > W) {
          playerScore++; setScore({ player: playerScore, ai: aiScore });
          spawnParticles(W, ball.y, "#FFD166");
          audio.sfx("levelup");
          if (playerScore >= 7) setStatus("over");
          resetBall(-1);
        }
      }

      // trail
      trail.push({ x: ball.x, y: ball.y, a: 1 });
      if (trail.length > 12) trail.shift();
      for (const tr of trail) tr.a *= 0.85;

      // particles
      for (const p of particles) {
        p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 200 * dt; p.life -= dt;
      }
      for (let i = particles.length - 1; i >= 0; i--) if (particles[i].life <= 0) particles.splice(i, 1);

      // draw
      ctx.fillStyle = "#0B1026";
      ctx.fillRect(0, 0, W, H);
      // center line
      ctx.strokeStyle = "rgba(255,255,255,0.15)";
      ctx.setLineDash([6, 8]);
      ctx.beginPath(); ctx.moveTo(W / 2, 0); ctx.lineTo(W / 2, H); ctx.stroke();
      ctx.setLineDash([]);
      // trail
      for (const tr of trail) {
        ctx.globalAlpha = tr.a * 0.5;
        ctx.fillStyle = "#F1F5F9";
        ctx.beginPath(); ctx.arc(tr.x, tr.y, BALL_R * 0.6, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      // paddles
      ctx.fillStyle = "#FFD166";
      ctx.fillRect(4, playerY, PADDLE_W, PADDLE_H);
      ctx.fillStyle = "#00E5FF";
      ctx.fillRect(W - PADDLE_W - 4, aiY, PADDLE_W, PADDLE_H);
      // ball
      ctx.fillStyle = "#F1F5F9";
      ctx.beginPath(); ctx.arc(ball.x, ball.y, BALL_R, 0, Math.PI * 2); ctx.fill();
      // particles
      for (const p of particles) {
        ctx.globalAlpha = Math.max(0, p.life / 0.4);
        ctx.fillStyle = p.color;
        ctx.beginPath(); ctx.arc(p.x, p.y, 2, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      // score
      ctx.font = "bold 32px Bungee, sans-serif";
      ctx.fillStyle = "rgba(255,255,255,0.15)";
      ctx.textAlign = "center";
      ctx.fillText(String(playerScore), W / 4, 50);
      ctx.fillText(String(aiScore), (3 * W) / 4, 50);

      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("keyup", onKeyUp);
      canvas.removeEventListener("mousemove", onMove);
      canvas.removeEventListener("touchmove", onTouch);
    };
  }, [difficulty]);

  const start = () => {
    setScore({ player: 0, ai: 0 });
    setStatus("playing");
  };

  return (
    <div className="relative h-full w-full overflow-hidden bg-midnight flex flex-col">
      <div className="absolute top-2 left-2 z-30"><a href="/" className="text-xs text-slate hover:text-gold">← Hub</a></div>
      <div className="flex items-center justify-center gap-4 py-2 text-sm z-10">
        <span className="font-display text-gold">{score.player}</span>
        <span className="text-slate">PONG</span>
        <span className="font-display text-plasma">{score.ai}</span>
        <span className="text-slate text-xs ml-2">Meilleur {best}</span>
        <select
          value={difficulty}
          onChange={(e) => setDifficulty(e.target.value as "easy" | "normal" | "hard")}
          className="ml-2 bg-indigo text-frost text-xs rounded px-1"
          disabled={status === "playing"}
        >
          <option value="easy">Facile</option>
          <option value="normal">Normal</option>
          <option value="hard">Difficile</option>
        </select>
      </div>
      <div className="flex-1 relative">
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full block" style={{ touchAction: "none" }} />
        {status !== "playing" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-midnight/80">
            <div className="font-display text-3xl text-gold">{status === "over" ? "FIN" : "PONG"}</div>
            {status === "over" && (
              <div className="text-frost text-sm">
                {score.player >= 7 ? "Tu gagnes !" : "L'IA gagne"} — Score {score.player}
              </div>
            )}
            <button onClick={start} className="rounded-lg bg-gold text-midnight font-display py-3 px-8 active:scale-95 transition-transform">
              {status === "over" ? "Rejouer" : "Commencer"}
            </button>
            <p className="text-xs text-slate">Souris/tactile ou ↑↓ pour bouger</p>
          </div>
        )}
      </div>
    </div>
  );
}