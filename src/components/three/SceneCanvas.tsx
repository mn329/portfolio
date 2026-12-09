'use client';
import { Canvas } from '@react-three/fiber';
import { usePathname } from 'next/navigation';
import { ParticleMorph } from './ParticleMorph';
import { prefersMotion } from '@/lib/motion';
import { useClientValue } from '@/lib/useClientValue';
import styles from './three.module.css';

export default function SceneCanvas() {
  const pathname = usePathname();
  const animate = useClientValue(prefersMotion, false);
  return (
    <div className={styles.wrap} aria-hidden data-testid="scene">
      <Canvas camera={{ fov: 35, position: [0, 0, 9] }} dpr={[1, 2]} gl={{ antialias: true, alpha: true }} frameloop={animate ? 'always' : 'demand'}>
        <ParticleMorph detail={pathname.startsWith('/works/')} animate={animate} />
      </Canvas>
    </div>
  );
}
