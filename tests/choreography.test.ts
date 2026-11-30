import { createElement } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import {
  ACT_KEYFRAMES,
  getActiveActForProgress,
  getResponsivePose,
  getViewportTier,
} from '@/lib/choreography';
import {
  nudgeManualYaw,
  registerLenis,
  resetManualOrbit,
  scrollStore,
  scrollToSection,
  setCameraPreset,
} from '@/lib/scrollStore';
import { ScrollController } from '@/components/layout/ScrollController';

afterEach(() => {
  cleanup();
  registerLenis(null);
  resetManualOrbit();
  scrollStore.progress = 0;
  scrollStore.velocity = 0;
  scrollStore.activeAct = 'hero';
  scrollStore.labInteractive = false;
  vi.restoreAllMocks();
});

describe('choreography pose interpolation', () => {
  it('defines the five spec keyframes at exact progress stops', () => {
    expect(ACT_KEYFRAMES.map((k) => [k.progress, k.act, k.lightMood])).toEqual([
      [0.0, 'hero', 'crimson'],
      [0.28, 'craft', 'paper'],
      [0.55, 'zero-sugar', 'obsidian'],
      [0.8, 'studio-lab', 'studio'],
      [1.0, 'closing', 'crimson'],
    ]);
  });

  it('classifies responsive viewport tiers cleanly', () => {
    expect(getViewportTier(375)).toBe('mobile');
    expect(getViewportTier(639)).toBe('mobile');
    expect(getViewportTier(640)).toBe('tablet');
    expect(getViewportTier(768)).toBe('tablet');
    expect(getViewportTier(1023)).toBe('tablet');
    expect(getViewportTier(1024)).toBe('desktop');
    expect(getViewportTier(1440)).toBe('desktop');
  });

  it('clamps out-of-range scroll progress safely', () => {
    const start = getResponsivePose(-0.5, 'desktop');
    const zero = getResponsivePose(0, 'desktop');
    const over = getResponsivePose(1.5, 'desktop');
    const one = getResponsivePose(1, 'desktop');
    expect(start).toEqual(zero);
    expect(over).toEqual(one);
  });

  it('applies piecewise smoothstep cubic easing between keyframes', () => {
    // Quarter of the way from 0.00 to 0.28 is progress = 0.07 (rawT = 0.25).
    // smoothstep(0.25) = 0.0625 * 2.5 = 0.15625
    const pose = getResponsivePose(0.07, 'desktop');
    const expectedX = 1.35 + (-1.55 - 1.35) * 0.15625;
    const expectedScale = 1.08 + (1.12 - 1.08) * 0.15625;
    expect(pose.position[0]).toBeCloseTo(expectedX, 5);
    expect(pose.scale).toBeCloseTo(expectedScale, 5);
    expect(pose.lightMood).toBe('crimson');
  });

  it('keeps can centered horizontally and raised cleanly on mobile across all five acts', () => {
    for (const p of [0, 0.28, 0.55, 0.8, 1]) {
      const pose = getResponsivePose(p, 'mobile');
      expect(pose.position[0]).toBe(0);
      expect(pose.position[1]).toBeCloseTo(0.56, 5);
      expect(pose.scale).toBeLessThan(0.95);
    }
  });

  it('scales horizontal offset by 0.72 and scale by 0.84 on tablet', () => {
    const desktop = getResponsivePose(0.28, 'desktop');
    const tablet = getResponsivePose(0.28, 'tablet');
    expect(tablet.position[0]).toBeCloseTo(desktop.position[0] * 0.72, 5);
    expect(tablet.scale).toBeCloseTo(desktop.scale * 0.84, 5);
  });

  it('alternates horizontal corridors on desktop between Hero, Craft, Zero Sugar, and Lab', () => {
    const hero = getResponsivePose(0, 'desktop');
    const craft = getResponsivePose(0.28, 'desktop');
    const zero = getResponsivePose(0.55, 'desktop');
    const lab = getResponsivePose(0.8, 'desktop');

    expect(hero.position[0]).toBeGreaterThan(0.8);
    expect(craft.position[0]).toBeLessThan(-0.8);
    expect(zero.position[0]).toBeGreaterThan(0.8);
    expect(Math.abs(lab.position[0])).toBeLessThan(0.05);
  });

  it('maps scroll progress cleanly to all five act IDs', () => {
    expect(getActiveActForProgress(-0.1)).toBe('hero');
    expect(getActiveActForProgress(0.02)).toBe('hero');
    expect(getActiveActForProgress(0.3)).toBe('craft');
    expect(getActiveActForProgress(0.56)).toBe('zero-sugar');
    expect(getActiveActForProgress(0.8)).toBe('studio-lab');
    expect(getActiveActForProgress(0.98)).toBe('closing');
    expect(getActiveActForProgress(1.4)).toBe('closing');
  });
});

describe('scrollStore mutators and scrollToSection', () => {
  it('updates manual orbit offsets, presets, and resets cleanly', () => {
    setCameraPreset('crown');
    expect(scrollStore.activePreset).toBe('crown');

    nudgeManualYaw(Math.PI / 4);
    expect(scrollStore.manualYawOffset).toBeCloseTo(Math.PI / 4, 5);
    expect(scrollStore.activePreset).toBe('crown');

    scrollStore.manualPitchOffset = 0.3;
    resetManualOrbit();
    expect(scrollStore.manualYawOffset).toBe(0);
    expect(scrollStore.manualPitchOffset).toBe(0);
    expect(scrollStore.activePreset).toBeNull();
  });

  it('uses Lenis scrollTo when registered and reduced motion is off', () => {
    const scrollTo = vi.fn();
    registerLenis({ scrollTo } as unknown as Parameters<typeof registerLenis>[0]);

    scrollToSection('#hero');
    expect(scrollTo).toHaveBeenCalledWith(0, expect.objectContaining({ duration: expect.any(Number) }));

    const section = document.createElement('section');
    section.id = 'craft';
    document.body.appendChild(section);

    scrollToSection('#craft');
    expect(scrollTo).toHaveBeenCalledWith(section, expect.objectContaining({ offset: -56 }));

    section.remove();
  });

  it('falls back to native scrollIntoView when Lenis is inactive', () => {
    const section = document.createElement('section');
    section.id = 'studio-lab';
    const scrollIntoView = vi.fn();
    section.scrollIntoView = scrollIntoView;
    document.body.appendChild(section);

    scrollToSection('#studio-lab');
    expect(scrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth', block: 'start' });

    section.remove();
  });

  it('uses instant native scroll and bypasses Lenis when prefers-reduced-motion is active', () => {
    vi.spyOn(window, 'matchMedia').mockImplementation((query: string) => ({
      matches: query === '(prefers-reduced-motion: reduce)',
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }));

    const scrollTo = vi.fn();
    registerLenis({ scrollTo } as unknown as Parameters<typeof registerLenis>[0]);

    const section = document.createElement('section');
    section.id = 'zero-sugar';
    const scrollIntoView = vi.fn();
    section.scrollIntoView = scrollIntoView;
    document.body.appendChild(section);

    scrollToSection('#zero-sugar');
    expect(scrollTo).not.toHaveBeenCalled();
    expect(scrollIntoView).toHaveBeenCalledWith({ behavior: 'auto', block: 'start' });

    section.remove();
  });
});

describe('ScrollController lifecycle', () => {
  it('mounts and unmounts cleanly in jsdom without throwing', () => {
    const onActChange = vi.fn();
    const { unmount } = render(createElement(ScrollController, { onActChange }));
    expect(scrollStore.activeAct).toBe('hero');
    expect(scrollStore.labInteractive).toBe(false);
    expect(() => unmount()).not.toThrow();
  });

  it('skips Lenis initialization when prefers-reduced-motion is active', () => {
    vi.spyOn(window, 'matchMedia').mockImplementation((query: string) => ({
      matches: query === '(prefers-reduced-motion: reduce)',
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }));

    const { unmount } = render(createElement(ScrollController, {}));
    expect(scrollStore.velocity).toBe(0);
    expect(() => unmount()).not.toThrow();
  });
});
