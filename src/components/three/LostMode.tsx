'use client';
import { useEffect } from 'react';
import { setSceneMode } from '@/lib/sceneMode';

/** 置いたページにいる間だけ、3D を「迷子」にする */
export function LostMode() {
  useEffect(() => {
    setSceneMode('lost');
    return () => setSceneMode('normal');
  }, []);
  return null;
}
