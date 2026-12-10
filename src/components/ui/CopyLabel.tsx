import type { CopyState } from './useCopy';

/**
 * アドレス・「コピーしました ✓」・「コピーできませんでした」を同じ場所に重ね、今の状態の 1 つだけ見せる。
 * 幅は一番長いものに合わせて固定されるので、表示が変わってもボタンの大きさは変わらない
 */
export function CopyLabel({ state, idle, className }: { state: CopyState; idle: string; className?: string }) {
  const variants = [['idle', idle], ['copied', 'コピーしました ✓'], ['failed', 'コピーできませんでした']] as const;
  return (
    <>
      <span className={`copySwap ${className ?? ''}`}>
        {variants.map(([k, text]) => <span key={k} aria-hidden={k !== state}>{text}</span>)}
      </span>
      <span className="srOnly" aria-live="polite">{state === 'copied' ? 'コピーしました' : state === 'failed' ? 'コピーできませんでした' : ''}</span>
    </>
  );
}
