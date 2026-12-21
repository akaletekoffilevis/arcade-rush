import { CONFIG } from "../config";
import type { GameEngine } from "../game/engine";
import type { GameObject } from "../types";

function playfieldOffset(w: number, playW: number): number {
  return Math.max(0, (w - playW) / 2);
}

export function drawWorld(ctx: CanvasRenderingContext2D, engine: GameEngine, w: number, h: number) {
  const playW = engine["playW"] as number;
  const playH = h;
  const offX = playfieldOffset(w, playW);

  // shake
  let shakeX = 0, shakeY = 0;
  const sh = engine.getShake();
  if (sh > 0) {
    shakeX = (Math.random() - 0.5) * sh * 12;
    shakeY = (Math.random() - 0.5) * sh * 12;
  }
  // shake timer decremented in engine.update

  ctx.save();
  ctx.translate(offX + shakeX, shakeY);

  // background gradient
  const grad = ctx.createLinearGradient(0, 0, 0, playH);
  grad.addColorStop(0, "#0B1026");
  grad.addColorStop(1, "#161B33");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, playW, playH);

  // parallax stars
  const t = Date.now() / 1000;
  for (let layer = 0; layer < 3; layer++) {
    const speed = 8 + layer * 12;
    const size = 1 + layer * 0.5;
    const alpha = 0.15 + layer * 0.1;
    ctx.fillStyle = `rgba(255,255,255,${alpha})`;
    for (let i = 0; i < 25; i++) {
      const x = (i * 47 + layer * 13) % playW;
      const y = ((i * 73 + layer * 31) % playH + (t * speed) % playH) % playH;
      ctx.fillRect(x, y, size, size);
    }
  }

  // objects
  for (const o of engine.getObjects()) {
    if (!o.alive) continue;
    drawObject(ctx, o);
  }

  // catcher
  const cw = playW * CONFIG.CATCHER_WIDTH_RATIO;
  const ch = CONFIG.CATCHER_HEIGHT;
  const cx = engine.getCatcherX();
  const cy = playH - CONFIG.CATCHER_Y_OFFSET - ch;
  const skin = CONFIG.SKINS.find((s) => s.id === engine["skin"]) ?? CONFIG.SKINS[0];
  // glow
  ctx.shadowColor = skin.glow;
  ctx.shadowBlur = 12;
  const cgrad = ctx.createLinearGradient(cx, cy, cx, cy + ch);
  cgrad.addColorStop(0, skin.color);
  cgrad.addColorStop(1, skin.color + "99");
  ctx.fillStyle = cgrad;
  roundRect(ctx, cx, cy, cw, ch, 6);
  ctx.fill();
  ctx.shadowBlur = 0;
  // highlight
  ctx.fillStyle = "rgba(255,255,255,0.35)";
  ctx.fillRect(cx + 4, cy + 3, cw - 8, 3);

  // particles
  engine.getParticles().draw(ctx);

  // floaters
  for (const f of engine.getFloaters()) {
    const a = Math.max(0, f.life / f.maxLife);
    ctx.globalAlpha = a;
    ctx.fillStyle = f.color;
    ctx.font = "bold 14px Bungee, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;

  // fever overlay
  if (engine["feverTimer"] > 0) {
    ctx.fillStyle = "rgba(255,209,102,0.06)";
    ctx.fillRect(0, 0, playW, playH);
  }

  ctx.restore();

  // side fade (desktop)
  if (w > playW) {
    ctx.fillStyle = "rgba(11,16,38,0.6)";
    ctx.fillRect(0, 0, offX, h);
    ctx.fillRect(offX + playW, 0, w - offX - playW, h);
  }
}

function drawObject(ctx: CanvasRenderingContext2D, o: GameObject) {
  if (o.kind === "bomb" || o.kind === "megabomb" || o.kind === "timedbomb") {
    const color = o.kind === "megabomb" ? "#9C27B0" : "#E63946";
    ctx.shadowColor = color;
    ctx.shadowBlur = 10;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    // fuse
    ctx.strokeStyle = "#F1F5F9";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(o.x, o.y - o.r);
    ctx.lineTo(o.x + 4, o.y - o.r - 6);
    ctx.stroke();
    if (o.kind === "timedbomb" && o.timer !== undefined) {
      ctx.fillStyle = "#F1F5F9";
      ctx.font = "bold 10px Space Grotesk, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(o.timer.toFixed(1), o.x, o.y + 4);
    }
    // skull-ish dots
    ctx.fillStyle = "#0B1026";
    ctx.beginPath();
    ctx.arc(o.x - 3, o.y - 1, 1.5, 0, Math.PI * 2);
    ctx.arc(o.x + 3, o.y - 1, 1.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (o.kind === "bossbomb") {
    ctx.shadowColor = "#FF1744";
    ctx.shadowBlur = 16;
    ctx.fillStyle = "#FF1744";
    ctx.beginPath();
    ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#F1F5F9";
    ctx.font = "bold 10px Space Grotesk, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(String(o.hp ?? 1), o.x, o.y + 4);
  } else if (o.kind === "malus") {
    ctx.shadowColor = "#FF006E";
    ctx.shadowBlur = 10;
    ctx.fillStyle = "#FF006E";
    ctx.beginPath();
    ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#0B1026";
    ctx.font = "bold 12px Space Grotesk, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("!", o.x, o.y + 4);
  } else if (o.kind === "powerup") {
    const color = o.extra === "shield" ? "#00E5FF" : "#FF006E";
    ctx.shadowColor = color;
    ctx.shadowBlur = 12;
    ctx.fillStyle = color;
    ctx.beginPath();
    // star
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      const r = i % 2 === 0 ? o.r : o.r * 0.5;
      const x = o.x + Math.cos(a) * r;
      const y = o.y + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
  } else if (o.kind === "diamond") {
    ctx.shadowColor = "#B9F2FF";
    ctx.shadowBlur = 12;
    ctx.fillStyle = "#B9F2FF";
    // diamond shape
    ctx.beginPath();
    ctx.moveTo(o.x, o.y - o.r);
    ctx.lineTo(o.x + o.r, o.y);
    ctx.lineTo(o.x, o.y + o.r);
    ctx.lineTo(o.x - o.r, o.y);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = "rgba(255,255,255,0.5)";
    ctx.beginPath();
    ctx.moveTo(o.x, o.y - o.r * 0.5);
    ctx.lineTo(o.x + o.r * 0.5, o.y);
    ctx.lineTo(o.x, o.y + o.r * 0.5);
    ctx.lineTo(o.x - o.r * 0.5, o.y);
    ctx.closePath();
    ctx.fill();
  } else {
    // coin
    const color = o.kind === "gold" ? "#FFD166" : o.kind === "silver" ? "#CBD5E1" : "#CD7F32";
    ctx.shadowColor = color;
    ctx.shadowBlur = 8;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    // inner
    ctx.fillStyle = "rgba(255,255,255,0.4)";
    ctx.beginPath();
    ctx.arc(o.x - 2, o.y - 2, o.r * 0.4, 0, Math.PI * 2);
    ctx.fill();
    // rim
    ctx.strokeStyle = "rgba(0,0,0,0.25)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}