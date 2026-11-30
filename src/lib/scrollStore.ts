import type Lenis from 'lenis';
import { prefersReducedMotion } from '@/lib/reducedMotion';
import type { CameraPresetId, ScrollState } from '@/types/showcase';

export const scrollStore: ScrollState = {
  progress: 0,
  velocity: 0,
  activeAct: 'hero',
  labInteractive: false,
  manualYawOffset: 0,
  manualPitchOffset: 0,
  activePreset: null,
};

let lenisInstance: Lenis | null = null;

export function nudgeManualYaw(deltaRad: number): void {
  if (!Number.isFinite(deltaRad)) {
    return;
  }
  scrollStore.manualYawOffset += deltaRad;
}

export function setCameraPreset(presetId: CameraPresetId | null): void {
  scrollStore.activePreset = presetId;
  scrollStore.manualYawOffset = 0;
  scrollStore.manualPitchOffset = 0;
}

export function resetManualOrbit(): void {
  scrollStore.manualYawOffset = 0;
  scrollStore.manualPitchOffset = 0;
  scrollStore.activePreset = null;
}

export function registerLenis(instance: Lenis | null): void {
  lenisInstance = instance;
}

export function scrollToSection(selector: string): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return;
  }

  const reduced = prefersReducedMotion();
  const isTop = selector === '#hero' || selector === '#top' || selector === '#';

  if (lenisInstance && !reduced) {
    if (isTop) {
      lenisInstance.scrollTo(0, { duration: 1.1 });
      return;
    }

    const target = document.querySelector(selector);
    if (target instanceof HTMLElement) {
      lenisInstance.scrollTo(target, { offset: -56, duration: 1.1 });
      return;
    }

    lenisInstance.scrollTo(selector, { offset: -56, duration: 1.1 });
    return;
  }

  const behavior: ScrollBehavior = reduced ? 'auto' : 'smooth';

  if (isTop) {
    const heroTarget = document.querySelector('#hero');
    if (heroTarget && typeof heroTarget.scrollIntoView === 'function') {
      heroTarget.scrollIntoView({ behavior, block: 'start' });
    } else if (typeof window.scrollTo === 'function') {
      window.scrollTo({ top: 0, behavior });
    }
    return;
  }

  const target = document.querySelector(selector);
  if (target && typeof target.scrollIntoView === 'function') {
    target.scrollIntoView({ behavior, block: 'start' });
  }
}
