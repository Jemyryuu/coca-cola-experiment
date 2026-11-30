'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import Lenis from 'lenis';
import { getActiveActForProgress } from '@/lib/choreography';
import { prefersReducedMotion, subscribeReducedMotion } from '@/lib/reducedMotion';
import { registerLenis, resetManualOrbit, scrollStore } from '@/lib/scrollStore';
import type { ActId } from '@/types/showcase';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger, useGSAP);
}

export interface ScrollControllerProps {
  onActChange?: (act: ActId) => void;
}

export function ScrollController({ onActChange }: ScrollControllerProps) {
  const onActChangeRef = useRef(onActChange);
  const lastActRef = useRef<ActId>(scrollStore.activeAct);

  useEffect(() => {
    onActChangeRef.current = onActChange;
  }, [onActChange]);

  useGSAP(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      return;
    }

    let reduced = prefersReducedMotion();
    let lenis: Lenis | null = null;
    let unsubscribeLenisScroll: (() => void) | null = null;
    let rafCallback: ((time: number) => void) | null = null;

    const decayVelocity = () => {
      if (reduced) {
        scrollStore.velocity = 0;
        return;
      }
      scrollStore.velocity *= 0.9;
      if (Math.abs(scrollStore.velocity) < 0.01) {
        scrollStore.velocity = 0;
      }
    };

    const stopLenis = () => {
      if (rafCallback) {
        gsap.ticker.remove(rafCallback);
        rafCallback = null;
      }
      if (unsubscribeLenisScroll) {
        unsubscribeLenisScroll();
        unsubscribeLenisScroll = null;
      }
      if (lenis) {
        lenis.destroy();
        lenis = null;
      }
      registerLenis(null);
    };

    const startLenis = () => {
      stopLenis();
      if (reduced) {
        return;
      }

      const instance = new Lenis({
        lerp: 0.09,
        smoothWheel: true,
        autoResize: typeof ResizeObserver !== 'undefined',
      });

      lenis = instance;
      registerLenis(instance);
      unsubscribeLenisScroll = instance.on('scroll', ScrollTrigger.update);

      rafCallback = (time: number) => {
        instance.raf(time * 1000);
      };
      gsap.ticker.add(rafCallback);
      gsap.ticker.lagSmoothing(0);
    };

    startLenis();
    gsap.ticker.add(decayVelocity);

    const syncState = (progress: number, rawVelocity: number) => {
      const clampedProgress = Math.min(1, Math.max(0, Number.isFinite(progress) ? progress : 0));
      scrollStore.progress = clampedProgress;

      if (reduced) {
        scrollStore.velocity = 0;
      } else {
        const scaledVelocity = lenis ? lenis.velocity : rawVelocity * 0.025;
        const clampedVelocity = Math.max(-80, Math.min(80, Number.isFinite(scaledVelocity) ? scaledVelocity : 0));
        scrollStore.velocity = scrollStore.velocity * 0.8 + clampedVelocity * 0.2;
      }

      const nextAct = getActiveActForProgress(clampedProgress);
      const prevAct = lastActRef.current;

      if (nextAct !== prevAct && nextAct !== 'studio-lab') {
        resetManualOrbit();
      }

      scrollStore.activeAct = nextAct;
      scrollStore.labInteractive = nextAct === 'studio-lab';

      if (nextAct !== prevAct) {
        lastActRef.current = nextAct;
        onActChangeRef.current?.(nextAct);
      }
    };

    const trigger = ScrollTrigger.create({
      trigger: document.documentElement,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => {
        syncState(self.progress, self.getVelocity());
      },
    });

    const unsubscribeReducedMotion = subscribeReducedMotion((nextReduced) => {
      reduced = nextReduced;
      if (reduced) {
        scrollStore.velocity = 0;
        stopLenis();
      } else {
        startLenis();
      }
      ScrollTrigger.refresh();
    });

    syncState(trigger.progress, 0);

    return () => {
      unsubscribeReducedMotion();
      gsap.ticker.remove(decayVelocity);
      stopLenis();
      trigger.kill();
      scrollStore.velocity = 0;
    };
  }, []);

  return null;
}
