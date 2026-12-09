'use client';
import dynamic from 'next/dynamic';
import { useClientValue } from '@/lib/useClientValue';

// 3D は文章の後から読み込む
const SceneCanvas = dynamic(() => import('./SceneCanvas'), { ssr: false });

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
  return ok ? <SceneCanvas /> : null;
}
