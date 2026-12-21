import { CONFIG } from "../config";
import type { GameObject } from "../types";

export function catcherWidth(playW: number): number {
  return playW * CONFIG.CATCHER_WIDTH_RATIO;
}

export function hitsCatcher(obj: GameObject, catcherX: number, catcherW: number, catcherY: number, catcherH: number): boolean {
  // circle-vs-rect
  const closestX = Math.max(catcherX, Math.min(obj.x, catcherX + catcherW));
  const closestY = Math.max(catcherY, Math.min(obj.y, catcherY + catcherH));
  const dx = obj.x - closestX;
  const dy = obj.y - closestY;
  return dx * dx + dy * dy <= obj.r * obj.r;
}