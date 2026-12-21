import { useEffect, useRef } from "react";
import { useInput } from "../hooks/useInput";
import type { GameEngine } from "../game/engine";
import { CONFIG } from "../config";

interface Props {
  engine: GameEngine;
  setDimensions: (w: number, h: number) => void;
  setCatcherLeft: (x: number | ((p: number) => number)) => void;
  playWidth: number;
  enabled: boolean;
}

export function GameCanvas({ engine, setDimensions, setCatcherLeft, playWidth, enabled }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const catcherWidth = playWidth * CONFIG.CATCHER_WIDTH_RATIO;

  useInput(canvasRef, setCatcherLeft, playWidth, catcherWidth, enabled);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(1, Math.floor(rect.width * dpr));
      const h = Math.max(1, Math.floor(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      setDimensions(rect.width, rect.height);
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    let raf = 0;
    const draw = () => {
      const rect = canvas.getBoundingClientRect();
      const cssW = rect.width;
      const cssH = rect.height;
      ctx.clearRect(0, 0, cssW, cssH);
      engine.draw(ctx, cssW, cssH);
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [engine, setDimensions]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full block"
      style={{ touchAction: "none" }}
    />
  );
}