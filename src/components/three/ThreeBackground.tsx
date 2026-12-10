'use client';
import dynamic from 'next/dynamic';
import { useSyncExternalStore } from 'react';
import { useClientValue } from '@/lib/useClientValue';

// 3D は文章の後から読み込む
const SceneCanvas = dynamic(() => import('./SceneCanvas'), { ssr: false });

// ページの読み込み（画像など）が終わり、ブラウザの手が空いてから 3D を用意する
let pageReady = false, waiting = false;
const readyListeners = new Set<() => void>();
function waitForPage() {
  const go = () => {
    const idle = window.requestIdleCallback ?? ((f: () => void) => setTimeout(f, 200));
    idle(() => { pageReady = true; readyListeners.forEach((f) => f()); }, { timeout: 1500 });
  };
  if (document.readyState === 'complete') go();
  else window.addEventListener('load', go, { once: true });
}
function subscribeReady(f: () => void) {
  if (!waiting) { waiting = true; waitForPage(); }
  readyListeners.add(f);
  return () => { readyListeners.delete(f); };
}
const usePageReady = () => useSyncExternalStore(subscribeReady, () => pageReady, () => false);

let webgl: boolean | undefined;
function hasWebGL() {
  if (webgl === undefined) {
    try {
      const c = document.createElement('canvas');
      webgl = !!(c.getContext('webgl2') || c.getContext('webgl'));
    } catch {
      webgl = false;
    }
  }
  return webgl;
}

export function ThreeBackground() {
  const ok = useClientValue(hasWebGL, false);
  const ready = usePageReady();
  return ok && ready ? <SceneCanvas /> : null;
}
