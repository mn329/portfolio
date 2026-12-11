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

/** URL のハッシュの位置へ移動し、ハッシュを URL から消す。ページを開いたとき（top=true）はハッシュがなければ先頭へ */
function goToHash(top: boolean) {
  const hash = window.location.hash;
  const target = hash ? document.querySelector<HTMLElement>(hash) : null;
  if (!target && !top) return;
  // ハッシュが変わるとブラウザが先に要素の位置へ飛ぶ。Lenis は飛ぶ前の位置を基準に要素の位置を計算して戻してしまうので、
  // 実際のスクロール量から目標の位置を数値で渡す
  const y = target ? target.getBoundingClientRect().top + window.scrollY : 0;
  if (current) current.scrollTo(y, top ? { immediate: true, force: true } : { duration: 1.6, force: true });
  else if (target) target.scrollIntoView({ behavior: !top && prefersMotion() ? 'smooth' : 'auto' });
  if (hash) history.replaceState(history.state, '', window.location.pathname + window.location.search);
}

export function SmoothScroll({ children }: { children: React.ReactNode }) {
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

  // ページ遷移したら、ハッシュがあればその位置、なければ先頭へ即座に移動する。
  // 移動したらハッシュは URL から消す（CLOSE で /#works に戻っても、URL は / のまま見せる）。
  // ページごとに 1 回だけ動かす（Lenis の用意で再実行すると、ハッシュが消えた後で先頭に戻ってしまう）。
  // Lenis は上の effect で先に用意されるので、ここでは共有中のインスタンス（current）を使う
  useEffect(() => {
    goToHash(true);
    requestAnimationFrame(() => ScrollTrigger.refresh());
  }, [pathname]);

  // 同じページで #contact などハッシュだけ変わったときも、その位置へ移動して URL から消す
  useEffect(() => {
    const onHash = () => goToHash(false);
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  return <>{children}</>;
}
