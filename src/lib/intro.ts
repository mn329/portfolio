let resolve: () => void = () => {};

export const introDone: Promise<void> =
  typeof window === 'undefined' ? Promise.resolve() : new Promise<void>((r) => { resolve = r; });

export function markIntroDone() {
  resolve();
}
