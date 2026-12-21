import { useEffect, useRef } from "react";

export function useInput(
  canvasRef: React.RefObject<HTMLCanvasElement | null>,
  setCatcherLeft: (x: number | ((p: number) => number)) => void,
  playWidth: number,
  catcherWidth: number,
  enabled: boolean,
) {
  const dragRef = useRef<{ active: boolean; offset: number }>({ active: false, offset: 0 });

  useEffect(() => {
    if (!enabled) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const keys = new Set<string>();
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") keys.add("L");
      if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") keys.add("R");
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") keys.delete("L");
      if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") keys.delete("R");
    };

    let raf = 0;
    const tick = () => {
      // keyboard movement handled via state in parent? We'll nudge via setCatcherLeft using functional not possible; instead expose via ref? 
      raf = requestAnimationFrame(tick);
    };
    // Simpler: handle keyboard by adjusting position in keydown
    const step = 12;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
        setCatcherLeft((prev) => Math.max(0, prev - step));
      }
      if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
        setCatcherLeft((prev) => Math.min(playWidth - catcherWidth, prev + step));
      }
    };

    const toCanvasX = (clientX: number) => {
      const rect = canvas.getBoundingClientRect();
      const offX = Math.max(0, (rect.width - playWidth) / 2);
      return clientX - rect.left - offX;
    };

    const onPointerDown = (e: PointerEvent) => {
      dragRef.current.active = true;
      dragRef.current.offset = 0;
      const x = toCanvasX(e.clientX);
      setCatcherLeft(Math.max(0, Math.min(playWidth - catcherWidth, x - catcherWidth / 2)));
      canvas.setPointerCapture(e.pointerId);
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!dragRef.current.active) return;
      const x = toCanvasX(e.clientX);
      setCatcherLeft(Math.max(0, Math.min(playWidth - catcherWidth, x - catcherWidth / 2)));
    };
    const onPointerUp = (e: PointerEvent) => {
      dragRef.current.active = false;
      try { canvas.releasePointerCapture(e.pointerId); } catch { /* */ }
    };

    const onTouchMove = (e: TouchEvent) => {
      e.preventDefault();
      if (e.touches.length === 0) return;
      const t = e.touches[0];
      const x = toCanvasX(t.clientX);
      setCatcherLeft(Math.max(0, Math.min(playWidth - catcherWidth, x - catcherWidth / 2)));
    };

    window.addEventListener("keydown", onKey);
    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("pointercancel", onPointerUp);
    canvas.addEventListener("touchmove", onTouchMove, { passive: false });

    return () => {
      window.removeEventListener("keydown", onKey);
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointercancel", onPointerUp);
      canvas.removeEventListener("touchmove", onTouchMove);
      cancelAnimationFrame(raf);
      void keys; void handleKey; void handleKeyUp; void tick;
    };
  }, [canvasRef, setCatcherLeft, playWidth, catcherWidth, enabled]);
}