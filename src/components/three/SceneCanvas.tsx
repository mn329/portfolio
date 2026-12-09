'use client';
import { useEffect } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { usePathname } from 'next/navigation';
import { ParticleMorph } from './ParticleMorph';
import { prefersMotion } from '@/lib/motion';
import { useClientValue } from '@/lib/useClientValue';
import styles from './three.module.css';

// 動きを止めている（frameloop=demand）ときも、スクロールに合わせて位置と濃さを描き直す
function RedrawOnScroll() {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    const f = () => invalidate();
    window.addEventListener('scroll', f, { passive: true });
    return () => window.removeEventListener('scroll', f);
  }, [invalidate]);
  return null;
}

export default function SceneCanvas() {
  const pathname = usePathname();
  const animate = useClientValue(prefersMotion, false);
  return (
    <div className={styles.wrap} aria-hidden data-testid="scene">
      <Canvas camera={{ fov: 35, position: [0, 0, 9] }} dpr={[1, 2]} gl={{ antialias: true, alpha: true }} frameloop={animate ? 'always' : 'demand'}>
        <ParticleMorph detail={pathname.startsWith('/works/')} animate={animate} />
        {!animate && <RedrawOnScroll />}
      </Canvas>
    </div>
  );
}
