import { useEffect, useRef, useState } from "react";
import { loadGameBest, saveGameBest } from "../game/storage";

const COLS = 10, ROWS = 20, CELL = 24;
const PIECES: number[][][] = [
  [[1,1,1,1]],
  [[1,1],[1,1]],
  [[0,1,0],[1,1,1]],
  [[1,0,0],[1,1,1]],
  [[0,0,1],[1,1,1]],
  [[0,1,1],[1,1,0]],
  [[1,1,0],[0,1,1]],
];
const COLORS = ["#00E5FF", "#FFD166", "#E040FB", "#00B0FF", "#FF6D00", "#00E676", "#FF1744"];

export default function TetrisGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(() => loadGameBest("tetris"));
  const [lines, setLines] = useState(0);
  const [status, setStatus] = useState<"idle" | "playing" | "over">("idle");
  const statusRef = useRef(status);
  useEffect(() => { statusRef.current = status; }, [status]);
  useEffect(() => {
    if (status === "over" && score > best) {
      saveGameBest("tetris", score);
      setBest(score);
    }
  }, [status, score, best]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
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

    let grid: number[][] = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
function rotateShape(s: number[][], times: number): number[][] {
  let cur = s.map((r) => r.slice());
  for (let t = 0; t < (times % 4); t++) {
    const rows = cur.length, cols = cur[0].length;
    const next: number[][] = Array.from({ length: cols }, () => Array(rows).fill(0));
    for (let i = 0; i < rows; i++)
      for (let j = 0; j < cols; j++)
        next[j][rows - 1 - i] = cur[i][j];
    cur = next;
  }
  return cur;
}

    let piece = 0, rot = 0, px = 3, py = 0;
    let nextPiece = Math.floor(Math.random() * PIECES.length);
    let sc = 0, ln = 0, level = 1;
    const newPiece = () => {
      piece = nextPiece;
      nextPiece = Math.floor(Math.random() * PIECES.length);
      rot = 0; px = 3; py = 0;
      if (collide(px, py, rot)) setStatus("over");
    };
    function shape() { return rotateShape(PIECES[piece], rot); }
    function collide(x: number, y: number, r: number) {
      const s = rotateShape(PIECES[piece], r);
      for (let i = 0; i < s.length; i++)
        for (let j = 0; j < s[i].length; j++)
          if (s[i][j]) {
            const gx = x + j, gy = y + i;
            if (gx < 0 || gx >= COLS || gy >= ROWS) return true;
            if (gy >= 0 && grid[gy][gx]) return true;
          }
      return false;
    }
    function rotate() {
      const nr = (rot + 1) % 4;
      if (!collide(px, py, nr)) rot = nr;
    }
    function move(dx: number) { if (!collide(px + dx, py, rot)) px += dx; }
    function drop() {
      if (!collide(px, py + 1, rot)) { py++; return true; }
      // lock
      const s = shape();
      for (let i = 0; i < s.length; i++)
        for (let j = 0; j < s[i].length; j++)
          if (s[i][j] && py + i >= 0) grid[py + i][px + j] = piece + 1;
      // clear lines
      let cleared = 0;
      for (let r = ROWS - 1; r >= 0; r--) {
        if (grid[r].every((c) => c !== 0)) {
          grid.splice(r, 1);
          grid.unshift(Array(COLS).fill(0));
          cleared++; r++;
        }
      }
      if (cleared) {
        ln += cleared;
        sc += [0, 100, 300, 500, 800][cleared] * level;
        setScore(sc); setLines(ln);
        level = Math.floor(ln / 10) + 1;
      }
      newPiece();
      return false;
    }

    const onKey = (e: KeyboardEvent) => {
      if (statusRef.current !== "playing") return;
      if (e.key === "ArrowLeft") move(-1);
      if (e.key === "ArrowRight") move(1);
      if (e.key === "ArrowDown") drop();
      if (e.key === "ArrowUp") rotate();
      if (e.key === " ") { while (drop()) {} }
    };
    window.addEventListener("keydown", onKey);

    newPiece();
    let acc = 0;
    let last = 0, raf = 0;
    const speed = () => Math.max(0.08, 0.6 - (level - 1) * 0.05);
    const loop = (t: number) => {
      if (last === 0) last = t;
      const dt = (t - last) / 1000;
      last = t;
      if (statusRef.current === "playing") {
        acc += dt;
        if (acc >= speed()) { acc = 0; drop(); }
      }
      // draw
      ctx.fillStyle = "#0B1026";
      ctx.fillRect(0, 0, W, H);
      // grid
      for (let r = 0; r < ROWS; r++)
        for (let c = 0; c < COLS; c++) {
          if (grid[r][c]) {
            ctx.fillStyle = COLORS[grid[r][c] - 1];
            ctx.fillRect(c * CELL + 1, r * CELL + 1, CELL - 2, CELL - 2);
          }
        }
      // current piece
      const s = shape();
      for (let i = 0; i < s.length; i++)
        for (let j = 0; j < s[i].length; j++)
          if (s[i][j]) {
            ctx.fillStyle = COLORS[piece];
            ctx.fillRect((px + j) * CELL + 1, (py + i) * CELL + 1, CELL - 2, CELL - 2);
          }
      // next piece preview (top-right corner)
      const ns = rotateShape(PIECES[nextPiece], 0);
      const previewX = W - 4 * CELL - 4;
      const previewY = 4;
      ctx.fillStyle = "rgba(0,0,0,0.5)";
      ctx.fillRect(previewX - 2, previewY - 2, 4 * CELL + 4, 4 * CELL + 4);
      ctx.strokeStyle = "rgba(255,255,255,0.15)";
      ctx.strokeRect(previewX - 2, previewY - 2, 4 * CELL + 4, 4 * CELL + 4);
      for (let i = 0; i < ns.length; i++)
        for (let j = 0; j < ns[i].length; j++)
          if (ns[i][j]) {
            ctx.fillStyle = COLORS[nextPiece];
            ctx.fillRect(previewX + j * (CELL * 0.6), previewY + i * (CELL * 0.6), CELL * 0.6 - 1, CELL * 0.6 - 1);
          }

      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  const start = () => { setScore(0); setLines(0); setStatus("playing"); };

  return (
    <div className="relative h-full w-full overflow-hidden bg-midnight flex flex-col">
      <div className="absolute top-2 left-2 z-30"><a href="/" className="text-xs text-slate hover:text-gold">← Hub</a></div>
      <div className="flex items-center justify-center gap-4 py-2 text-sm z-10">
        <span className="font-display text-gold">TETRIS</span>
        <span className="text-slate">Score {score}</span>
        <span className="text-slate">Lignes {lines}</span>
        <span className="text-slate">Meilleur {best}</span>
      </div>
      <div className="flex-1 relative flex items-center justify-center">
        <canvas ref={canvasRef} style={{ width: COLS * CELL, height: ROWS * CELL, touchAction: "none" }} className="block" />
        {status !== "playing" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-midnight/80">
            <div className="font-display text-3xl text-gold">{status === "over" ? "GAME OVER" : "TETRIS"}</div>
            {status === "over" && <div className="text-frost text-sm">Score : {score}</div>}
            <button onClick={start} className="rounded-lg bg-gold text-midnight font-display py-3 px-8 active:scale-95 transition-transform">
              {status === "over" ? "Rejouer" : "Commencer"}
            </button>
            <p className="text-xs text-slate">← → ↓ ↑ et Espace</p>
          </div>
        )}
      </div>
    </div>
  );
}