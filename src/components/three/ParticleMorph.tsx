'use client';
import { useMemo, useRef, type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import type * as THREE from 'three';
import { createShapes, createWorkShape, morphState, mulberry32 } from './shapes';
import { at, narrowPlacement, scrollProgress, targetOpacity, type Key } from '@/lib/scrollProgress';

type Props = { detail: boolean; slug: string | null; lost: boolean; animate: boolean; visibleRef: RefObject<boolean> };

const DETAIL_KEY: Key = [0, 2.6, 1.2, 0.6];
const LOST_KEY: Key = [0, 0, 0, 1];

export function ParticleMorph({ detail, slug, lost, animate, visibleRef }: Props) {
  const shapes = useMemo(() => createShapes(undefined, mulberry32(329)), []);
  // 作品詳細では作品にちなんだ形。形のない作品は球
  const workShape = useMemo(() => (slug && createWorkShape(slug, undefined, mulberry32(329))) || shapes.sphere, [slug, shapes]);
  const positions = useMemo(() => new Float32Array(shapes.sphere), [shapes]);
  const group = useRef<THREE.Group>(null);
  const geo = useRef<THREE.BufferGeometry>(null);
  const sm = useRef({ x: 0, y: 0, px: 1.9, py: 0.5, s: 1, o: 1, lost: 0, follow: 1, ready: false });

  useFrame(({ clock, pointer, size, gl }) => {
    if (!group.current || !geo.current) return;
    const t = clock.getElapsedTime();
    const narrow = size.width < 800 && !lost;
    const p = detail || lost ? 0 : scrollProgress();
    const [, tx, ty, ts] = lost ? LOST_KEY : detail ? DETAIL_KEY : at(p);
    const s = sm.current;
    // 最初のフレームは目標位置に置く（直接開いたページで 3D が飛んでこないように）
    const k = animate && s.ready ? 0.06 : 1;
    const place = narrow ? narrowPlacement(ts) : { x: tx, y: ty, s: ts };
    s.px += (place.x - s.px) * k;
    s.py += (place.y - s.py) * k;
    s.s += (place.s - s.s) * k;
    s.x += (pointer.x / 2 - s.x) * 0.05;
    s.y += (-pointer.y / 2 - s.y) * 0.05;
    group.current.position.set(s.px, s.py + (animate ? Math.sin(t * 0.8) * 0.08 : 0), 0);
    group.current.scale.setScalar(s.s);
    // スマホ・ブラウザの形が読めるよう回転はさせず、マウスに少し傾くだけ
    group.current.rotation.y = animate ? s.x * 0.5 + Math.sin(t * 0.5) * 0.15 : 0;
    group.current.rotation.x = animate ? s.y * 0.6 : 0;

    // 404 では散らばり、戻るとゆっくり元の形に集まる
    s.lost += ((lost ? 1 : 0) - s.lost) * (animate && s.ready ? 0.03 : 1);
    // 詳細ページへの出入りでは粒子が次の形へ集まり直す。トップではスクロールにそのまま追従する
    s.follow = detail ? 0 : s.follow + (1 - s.follow) * 0.03;
    const kk = animate && s.ready ? 0.06 + 0.94 * s.follow : 1;
    const m = morphState(p);
    const a = shapes[m.from], b = shapes[m.to], c = shapes.scatter;
    const attr = geo.current.attributes.position;
    const arr = attr.array as Float32Array;
    for (let i = 0; i < arr.length; i++) {
      const wob = animate && !detail && m.from === 'sphere' ? Math.sin(t * 1.5 + i) * 0.015 * (1 - m.f) : 0;
      const base = detail ? workShape[i] : a[i] + (b[i] - a[i]) * m.f + wob;
      const drift = c[i] + Math.sin(t * 0.3 + i) * 0.15;
      arr[i] += (base + (drift - base) * s.lost - arr[i]) * kk;
    }
    attr.needsUpdate = true;

    // About・Skills の文字の後ろでは薄くする
    const overText = ['about', 'skills'].some((id) => {
      const r = document.getElementById(id)?.getBoundingClientRect();
      return !!r && r.top < window.innerHeight * 0.5 && r.bottom > window.innerHeight * 0.5;
    });
    const target = lost ? 0.6 : targetOpacity({ overText, narrow, p, detail });
    s.o += (target - s.o) * (animate && s.ready ? 0.08 : 1);
    s.ready = true;
    gl.domElement.style.opacity = String(s.o);
    // ほぼ透明なら描画を止めてよい（FrameDriver が見る）
    visibleRef.current = s.o > 0.03 || target > 0.005;
  });

  return (
    <group ref={group}>
      <points>
        <bufferGeometry ref={geo}>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
          <bufferAttribute attach="attributes-color" args={[shapes.colors, 3]} />
        </bufferGeometry>
        <pointsMaterial size={0.035} vertexColors />
      </points>
    </group>
  );
}
