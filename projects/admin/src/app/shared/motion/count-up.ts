import { effect, signal, untracked, type Signal } from '@angular/core';
import { KO_MOTION_DURATION } from './motion-presets';

function prefersReducedMotion(): boolean {
  return typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Contagem animada compartilhada. Reage a signals da fonte, cancela animações anteriores
 * e vira atualização instantânea quando o usuário prefere movimento reduzido.
 */
export function createCountUp(source: () => number, duration = KO_MOTION_DURATION.countUp): Signal<number> {
  const value = signal(0);
  const reduce = prefersReducedMotion();

  effect((onCleanup) => {
    const target = Math.round(source());
    if (reduce) {
      value.set(target);
      return;
    }

    const from = untracked(() => value());
    if (from === target) return;

    const started = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const progress = Math.min(1, (now - started) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      value.set(Math.round(from + (target - from) * eased));
      if (progress < 1) raf = requestAnimationFrame(step);
    };

    raf = requestAnimationFrame(step);
    onCleanup(() => cancelAnimationFrame(raf));
  });

  return value.asReadonly();
}
