export const IDLE_MS = 1500;

/**
 * rAF の時刻（ミリ秒）から、このフレームを描くかと R3F に渡す時計（秒）を決める。
 * 3D が消えていて、操作もしばらくなければ描かない。
 */
export function planFrame(nowMs: number, lastInputMs: number, visible: boolean) {
  return { draw: visible || nowMs - lastInputMs <= IDLE_MS, clock: nowMs / 1000 };
}
