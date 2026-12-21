import { useEffect, useRef, useState } from "react";
import { loadGameBest, saveGameBest } from "../game/storage";

export default function SpaceInvadersGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(() => loadGameBest("spaceinvaders"));
  const [lives, setLives] = useState(3);
  const [status, setStatus] = useState<"idle" | "playing" | "over">("idle");
  const statusRef = useRef(status);
  useEffect(() => { statusRef.current = status; }, [status]);
  useEffect(() => {
    if (status === "over" && score > best) {
      saveGameBest("spaceinvaders", score);
      setBest(score);
    }
  }, [status, score, best]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const W = 480, H = 420;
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

    const keys = new Set<string>();
    let player = { x: W / 2 - 12, y: H - 30, w: 24, h: 12 };
    let bullets: { x: number; y: number }[] = [];
    let enemyBullets: { x: number; y: number }[] = [];
    let aliens: { x: number; y: number; alive: boolean }[] = [];
    let alienDir = 1;
    let alienSpeed = 0.4;
    let shields: { x: number; y: number; hp: number }[] = [];
    let sc = 0, lv = 3, level = 1;
    let shootCooldown = 0, enemyShootTimer = 1.5;

    const initAliens = () => {
      aliens = [];
      for (let r = 0; r < 4; r++)
        for (let c = 0; c < 8; c++)
          aliens.push({ x: 40 + c * 52, y: 40 + r * 36, alive: true });
    };
    const initShields = () => {
      shields = [];
      for (let i = 0; i < 4; i++)
        shields.push({ x: 60 + i * 110, y: H - 80, hp: 4 });
    };
    initAliens(); initShields();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") keys.add("L");
      if (e.key === "ArrowRight") keys.add("R");
      if (e.key === " " || e.key === "ArrowUp") keys.add("F");
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") keys.delete("L");
      if (e.key === "ArrowRight") keys.delete("R");
      if (e.key === " " || e.key === "ArrowUp") keys.delete("F");
    };
    const onMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * W;
      player.x = Math.max(0, Math.min(W - player.w, x - player.w / 2));
    };
    const onTouch = (e: TouchEvent) => {
      e.preventDefault();
      if (!e.touches[0]) return;
      const rect = canvas.getBoundingClientRect();
      const x = ((e.touches[0].clientX - rect.left) / rect.width) * W;
      player.x = Math.max(0, Math.min(W - player.w, x - player.w / 2));
    };
    const onTap = () => keys.add("F");
    window.addEventListener("keydown", onKey);
    window.addEventListener("keyup", onKeyUp);
    canvas.addEventListener("mousemove", onMove);
    canvas.addEventListener("touchmove", onTouch, { passive: false });
    canvas.addEventListener("touchstart", onTap);

    let last = 0, raf = 0;
    const loop = (t: number) => {
      if (last === 0) last = t;
      const dt = Math.min((t - last) / 1000, 0.05);
      last = t;
      if (statusRef.current === "playing") {
        // player move keyboard
        if (keys.has("L")) player.x = Math.max(0, player.x - 260 * dt);
        if (keys.has("R")) player.x = Math.min(W - player.w, player.x + 260 * dt);
        // shoot
        shootCooldown -= dt;
        if (keys.has("F") && shootCooldown <= 0) {
          bullets.push({ x: player.x + player.w / 2, y: player.y });
          shootCooldown = 0.35;
          keys.delete("F");
        }
        // move bullets
        bullets = bullets.filter((b) => { b.y -= 420 * dt; return b.y > 0; });
        enemyBullets = enemyBullets.filter((b) => { b.y += 260 * dt; return b.y < H; });

        // move aliens
        let hitEdge = false;
        for (const a of aliens) {
          if (!a.alive) continue;
          a.x += alienSpeed * alienDir * 60 * dt;
          if (a.x < 10 || a.x > W - 30) hitEdge = true;
        }
        if (hitEdge) {
          alienDir *= -1;
          for (const a of aliens) if (a.alive) a.y += 12;
        }

        // enemy shoot
        enemyShootTimer -= dt;
        if (enemyShootTimer <= 0) {
          const alive = aliens.filter((a) => a.alive);
          if (alive.length) {
            const shooter = alive[Math.floor(Math.random() * alive.length)];
            enemyBullets.push({ x: shooter.x + 12, y: shooter.y + 16 });
          }
          enemyShootTimer = 1.2 + Math.random() * 1.5;
        }

        // bullet-alien collision
        for (const b of bullets) {
          for (const a of aliens) {
            if (!a.alive) continue;
            if (b.x > a.x && b.x < a.x + 24 && b.y > a.y && b.y < a.y + 16) {
              a.alive = false; b.y = -10;
              sc += 10 * level; setScore(sc);
            }
          }
        }
        bullets = bullets.filter((b) => b.y > 0);

        // enemy bullet - player / shields
        for (const b of enemyBullets) {
          // shields
          for (const sh of shields) {
            if (sh.hp <= 0) continue;
            if (b.x > sh.x && b.x < sh.x + 40 && b.y > sh.y && b.y < sh.y + 20) {
              sh.hp--; b.y = H + 10;
            }
          }
          // player
          if (b.x > player.x && b.x < player.x + player.w && b.y > player.y && b.y < player.y + player.h) {
            b.y = H + 10;
            lv -= 1; setLives(lv);
            if (lv <= 0) setStatus("over");
          }
        }
        enemyBullets = enemyBullets.filter((b) => b.y < H);

        // aliens reach bottom
        for (const a of aliens) {
          if (a.alive && a.y + 16 > H - 40) { setStatus("over"); }
        }

        // level clear
        if (aliens.every((a) => !a.alive)) {
          level++; alienSpeed += 0.15;
          initAliens(); initShields();
        }
      }

      // draw
      ctx.fillStyle = "#0B1026";
      ctx.fillRect(0, 0, W, H);
      // stars
      ctx.fillStyle = "rgba(255,255,255,0.4)";
      for (let i = 0; i < 40; i++) ctx.fillRect((i * 37) % W, (i * 71) % H, 1, 1);
      // shields
      for (const sh of shields) {
        if (sh.hp <= 0) continue;
        ctx.fillStyle = `rgba(0,229,255,${0.2 + sh.hp * 0.15})`;
        ctx.fillRect(sh.x, sh.y, 40, 20);
      }
      // aliens
      for (const a of aliens) {
        if (!a.alive) continue;
        ctx.fillStyle = "#00E676";
        ctx.fillRect(a.x, a.y, 24, 16);
        ctx.fillStyle = "#0B1026";
        ctx.fillRect(a.x + 4, a.y + 4, 4, 4);
        ctx.fillRect(a.x + 16, a.y + 4, 4, 4);
      }
      // player
      ctx.fillStyle = "#FFD166";
      ctx.fillRect(player.x, player.y, player.w, player.h);
      // bullets
      ctx.fillStyle = "#FFD166";
      for (const b of bullets) ctx.fillRect(b.x - 1, b.y, 2, 8);
      ctx.fillStyle = "#E63946";
      for (const b of enemyBullets) ctx.fillRect(b.x - 1, b.y, 2, 8);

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
      canvas.removeEventListener("touchstart", onTap);
    };
  }, []);

  const start = () => { setScore(0); setLives(3); setStatus("playing"); };

  return (
    <div className="relative h-full w-full overflow-hidden bg-midnight flex flex-col">
      <div className="absolute top-2 left-2 z-30"><a href="/" className="text-xs text-slate hover:text-gold">← Hub</a></div>
      <div className="flex items-center justify-center gap-4 py-2 text-sm z-10">
        <span className="font-display text-gold">SPACE INVADERS</span>
        <span className="text-slate">Score {score}</span>
        <span className="text-ember">Vies {lives}</span>
        <span className="text-slate">Meilleur {best}</span>
      </div>
      <div className="flex-1 relative">
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full block" style={{ touchAction: "none" }} />
        {status !== "playing" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-midnight/80">
            <div className="font-display text-3xl text-gold">{status === "over" ? "GAME OVER" : "SPACE INVADERS"}</div>
            {status === "over" && <div className="text-frost text-sm">Score : {score}</div>}
            <button onClick={start} className="rounded-lg bg-gold text-midnight font-display py-3 px-8 active:scale-95 transition-transform">
              {status === "over" ? "Rejouer" : "Commencer"}
            </button>
            <p className="text-xs text-slate">← → pour bouger, Espace pour tirer</p>
          </div>
        )}
      </div>
    </div>
  );
}