let resolve: () => void = () => {};

export const introDone: Promise<void> =
  typeof window === 'undefined' ? Promise.resolve() : new Promise<void>((r) => { resolve = r; });

export function markIntroDone() {
  // layout の boot script の 5 秒フェイルセーフを止める
  (window as Window & { __miIntro?: boolean }).__miIntro = true;
  resolve();
}
