import { useSyncExternalStore } from 'react';

/** 3D の見せ方。404 ページだけ 'lost'（粒子が散らばる） */
export type SceneMode = 'normal' | 'lost';

let mode: SceneMode = 'normal';
const listeners = new Set<() => void>();

export function setSceneMode(m: SceneMode) {
  if (mode === m) return;
  mode = m;
  listeners.forEach((f) => f());
}

const subscribe = (f: () => void) => {
  listeners.add(f);
  return () => { listeners.delete(f); };
};

export const useSceneMode = () => useSyncExternalStore(subscribe, () => mode, () => 'normal' as SceneMode);
