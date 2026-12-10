'use client';
import { useEffect, useRef, type RefObject } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { usePathname } from 'next/navigation';
import { ParticleMorph } from './ParticleMorph';
import { hasWorkShape } from './shapes';
import { prefersMotion } from '@/lib/motion';
import { useClientValue } from '@/lib/useClientValue';
import { useSceneMode } from '@/lib/sceneMode';
import styles from './three.module.css';

// 動きを止めている（frameloop=demand）ときも、スクロールやページ移動に合わせて位置と形と濃さを描き直す
function RedrawOnScroll({ shape }: { shape: string }) {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => invalidate(), [invalidate, shape]);
  useEffect(() => {
    const f = () => invalidate();
    window.addEventListener('scroll', f, { passive: true });
    return () => window.removeEventListener('scroll', f);
  }, [invalidate]);
  return null;
}

// 描画の回数を決める: 3D が消えていれば止め、操作がなければ半分にする
const IDLE_MS = 3000;
function FrameDriver({ shape, visibleRef }: { shape: string; visibleRef: RefObject<boolean> }) {
  const invalidate = useThree((s) => s.invalidate);
  const lastInput = useRef(0);
  useEffect(() => { lastInput.current = performance.now(); }, [shape]);
  useEffect(() => {
    let id = 0, n = 0;
    const poke = () => { lastInput.current = performance.now(); };
    const events = ['scroll', 'pointermove', 'wheel', 'touchmove', 'keydown', 'resize'] as const;
    events.forEach((e) => window.addEventListener(e, poke, { passive: true }));
    const tick = (t: number) => {
      id = requestAnimationFrame(tick);
      const idle = t - lastInput.current > IDLE_MS;
      if (idle && !visibleRef.current) return;
      if (idle && n++ % 2) return;
      invalidate();
    };
    id = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(id);
      events.forEach((e) => window.removeEventListener(e, poke));
    };
  }, [invalidate, visibleRef]);
  return null;
}

export default function SceneCanvas() {
  const pathname = usePathname();
  const animate = useClientValue(prefersMotion, false);
  const mode = useSceneMode();
  const visibleRef = useRef(true);
  const detail = pathname.startsWith('/works/') && mode === 'normal';
  const slug = detail ? decodeURIComponent(pathname.split('/')[2] ?? '') : null;
  const shape = !detail ? 'morph' : slug && hasWorkShape(slug) ? slug : 'sphere';
  return (
    <div className={styles.wrap} aria-hidden data-testid="scene" data-mode={mode} data-shape={shape}>
      {/* 粒子の絵なので、解像度は 1.5 倍まで・ふちの補正なしで十分 */}
      <Canvas camera={{ fov: 35, position: [0, 0, 9] }} dpr={[1, 1.5]} gl={{ antialias: false, alpha: true }} frameloop="demand">
        <ParticleMorph detail={detail} slug={slug} lost={mode === 'lost'} animate={animate} visibleRef={visibleRef} />
        {animate ? <FrameDriver shape={shape} visibleRef={visibleRef} /> : <RedrawOnScroll shape={shape} />}
      </Canvas>
    </div>
  );
}
