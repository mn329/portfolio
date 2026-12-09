'use client';
import { useEffect, useSyncExternalStore } from 'react';
import { usePathname } from 'next/navigation';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersMotion } from '@/lib/motion';

gsap.registerPlugin(ScrollTrigger);

// Lenis のインスタンスを小さな外部ストアとして共有する
let current: Lenis | null = null;
const listeners = new Set<() => void>();
const setCurrent = (l: Lenis | null) => { current = l; listeners.forEach((f) => f()); };
const subscribe = (f: () => void) => { listeners.add(f); return () => { listeners.delete(f); }; };
export const useLenis = () => useSyncExternalStore(subscribe, () => current, () => null);

export function scrollToId(lenis: Lenis | null, id: string) {
  const el = document.querySelector<HTMLElement>(id);
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { duration: 1.6 });
  else el.scrollIntoView({ behavior: prefersMotion() ? 'smooth' : 'auto' });
}

export function SmoothScroll({ children }: { children: React.ReactNode }) {
  const lenis = useLenis();
  const pathname = usePathname();

  useEffect(() => {
    if (!prefersMotion()) return;
    const l = new Lenis({ lerp: 0.09 });
    l.on('scroll', ScrollTrigger.update);
    const tick = (t: number) => l.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    setCurrent(l);
    return () => {
      gsap.ticker.remove(tick);
      l.destroy();
      setCurrent(null);
    };
  }, []);

  // ページ遷移したら、ハッシュがあればその位置、なければ先頭へ即座に移動する
  useEffect(() => {
    const hash = window.location.hash;
    const target = hash ? document.querySelector<HTMLElement>(hash) : null;
    if (lenis) lenis.scrollTo(target ?? 0, { immediate: true, force: true });
    else if (target) target.scrollIntoView();
    requestAnimationFrame(() => ScrollTrigger.refresh());
  }, [pathname, lenis]);

  return <>{children}</>;
}
