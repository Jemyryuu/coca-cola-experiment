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
    const expectedX = 1.48 + (-1.48 - 1.48) * 0.15625;
    const expectedScale = 1.06 + (1.08 - 1.06) * 0.15625;
    expect(pose.position[0]).toBeCloseTo(expectedX, 5);
    expect(pose.scale).toBeCloseTo(expectedScale, 5);
    expect(pose.lightMood).toBe('crimson');
  });

  it('keeps can centered horizontally and frustum-safe on mobile across all five acts', () => {
    for (const p of [0, 0.28, 0.55, 1]) {
      const pose = getResponsivePose(p, 'mobile');
      expect(pose.position[0]).toBe(0);
      expect(pose.position[1]).toBeCloseTo(0.84, 5);
      expect(pose.position[2]).toBe(0);
      expect(pose.scale).toBeLessThan(0.5);
    }

    const labPose = getResponsivePose(0.8, 'mobile');
    expect(labPose.position[0]).toBe(0);
    expect(labPose.position[1]).toBeCloseTo(0.3, 5);
    expect(labPose.position[2]).toBe(0);
    expect(labPose.scale).toBeLessThan(0.52);
  });

  it('keeps tablet poses inside portrait frustum bounds across all five acts', () => {
    const desktopCraft = getResponsivePose(0.28, 'desktop');
    const tabletCraft = getResponsivePose(0.28, 'tablet');
    expect(tabletCraft.position[0]).toBeCloseTo(desktopCraft.position[0] * 0.44, 5);
    expect(tabletCraft.scale).toBeCloseTo(desktopCraft.scale * 0.58, 5);

    const desktopLab = getResponsivePose(0.8, 'desktop');
    const tabletLab = getResponsivePose(0.8, 'tablet');
    expect(tabletLab.position[0]).toBe(0);
    expect(tabletLab.scale).toBeCloseTo(desktopLab.scale * 0.84, 5);

    // Portrait 768x1024 half-width at z=0 is ~1.316; outer horizontal extent must stay safely inside
    for (const p of [0, 0.28, 0.55, 0.8, 1]) {
      const pose = getResponsivePose(p, 'tablet');
      const outerX = Math.abs(pose.position[0]) + 0.66 * pose.scale;
      expect(outerX).toBeLessThan(1.25);
    }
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

  it('holds Studio Lab dead-center at scale 0.66 across the 0.76-0.81 landing plateau', () => {
    for (const p of [0.76, 0.77, 0.8, 0.81]) {
      const pose = getResponsivePose(p, 'desktop');
      expect(pose.position[0]).toBeCloseTo(0, 5);
      expect(pose.position[1]).toBeCloseTo(-0.02, 5);
      expect(pose.position[2]).toBeCloseTo(0, 5);
      expect(pose.rotation[0]).toBeCloseTo(0.04, 5);
      expect(pose.rotation[1]).toBeCloseTo(6.28, 5);
      expect(pose.rotation[2]).toBeCloseTo(0, 5);
      expect(pose.scale).toBeCloseTo(0.66, 5);
      expect(pose.lightMood).toBe('studio');
    }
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

  it('uses Lenis scrollTo with exact numeric offset when registered and reduced motion is off', () => {
    const scrollTo = vi.fn();
    registerLenis({ scrollTo } as unknown as Parameters<typeof registerLenis>[0]);

    scrollToSection('#hero');
    expect(scrollTo).toHaveBeenCalledWith(0, expect.objectContaining({ duration: expect.any(Number) }));

    const section = document.createElement('section');
    section.id = 'craft';
    vi.spyOn(section, 'getBoundingClientRect').mockReturnValue({
      top: 968,
      bottom: 1868,
      left: 0,
      right: 1440,
      width: 1440,
      height: 900,
      x: 0,
      y: 968,
      toJSON: () => ({}),
    });
    document.body.appendChild(section);

    scrollToSection('#craft');
    expect(scrollTo).toHaveBeenCalledWith(900, expect.objectContaining({ duration: expect.any(Number) }));

    section.remove();
  });

  it('falls back to native window.scrollTo with exact 68px header offset when Lenis is inactive', () => {
    const windowScrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    const section = document.createElement('section');
    section.id = 'studio-lab';
    vi.spyOn(section, 'getBoundingClientRect').mockReturnValue({
      top: 2468,
      bottom: 3300,
      left: 0,
      right: 1440,
      width: 1440,
      height: 832,
      x: 0,
      y: 2468,
      toJSON: () => ({}),
    });
    document.body.appendChild(section);

    scrollToSection('#studio-lab');
    expect(windowScrollTo).toHaveBeenCalledWith({ top: 2400, behavior: 'smooth' });

    section.remove();
  });

  it('uses instant native window.scrollTo and bypasses Lenis when prefers-reduced-motion is active', () => {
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

    const lenisScrollTo = vi.fn();
    registerLenis({ scrollTo: lenisScrollTo } as unknown as Parameters<typeof registerLenis>[0]);
    const windowScrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});

    const section = document.createElement('section');
    section.id = 'zero-sugar';
    vi.spyOn(section, 'getBoundingClientRect').mockReturnValue({
      top: 1868,
      bottom: 2768,
      left: 0,
      right: 1440,
      width: 1440,
      height: 900,
      x: 0,
      y: 1868,
      toJSON: () => ({}),
    });
    document.body.appendChild(section);

    scrollToSection('#zero-sugar');
    expect(lenisScrollTo).not.toHaveBeenCalled();
    expect(windowScrollTo).toHaveBeenCalledWith({ top: 1800, behavior: 'auto' });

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

  it('resets active camera preset and manual orbit when leaving studio-lab', () => {
    scrollStore.activeAct = 'studio-lab';
    setCameraPreset('crown');
    nudgeManualYaw(0.8);
    scrollStore.manualPitchOffset = 0.25;

    const onActChange = vi.fn();
    const { unmount } = render(createElement(ScrollController, { onActChange }));

    // Initial syncState runs at scroll progress 0 -> 'hero', transitioning away from 'studio-lab'
    expect(scrollStore.activeAct).toBe('hero');
    expect(scrollStore.activePreset).toBeNull();
    expect(scrollStore.manualYawOffset).toBe(0);
    expect(scrollStore.manualPitchOffset).toBe(0);
    expect(onActChange).toHaveBeenCalledWith('hero');

    unmount();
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
