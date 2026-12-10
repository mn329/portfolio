'use client';
import { useRef, useState } from 'react';

export type CopyState = 'idle' | 'copied' | 'failed';

/** 押すと text をコピーし、2 秒だけ「コピーしました」などの状態にする */
export function useCopy(text: string) {
  const [state, setState] = useState<CopyState>('idle');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setState('copied');
    } catch {
      setState('failed');
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState('idle'), 2000);
  };
  return { state, copy };
}
