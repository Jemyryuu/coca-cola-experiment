import { describe, expect, it } from 'vitest';
import {
  CAMERA_PRESETS,
  CAN_SPECS,
  HERITAGE_MILESTONES,
  NAV_LINKS,
  NUTRITION_ROWS,
} from '@/lib/brandData';

describe('brandData verification', () => {
  it('contains exact verified 355ml nutrition comparison values', () => {
    const calories = NUTRITION_ROWS.find((r) => r.label === 'Calories');
    const sugars = NUTRITION_ROWS.find((r) => r.label === 'Total Sugars');
    expect(calories).toEqual({
      label: 'Calories',
      original: '140 kcal',
      zero: '0 kcal',
      highlightZero: true,
    });
    expect(sugars?.original).toBe('39 g');
    expect(sugars?.zero).toBe('0 g');
  });

  it('matches official 211 body and 202 end aluminum can dimensions', () => {
    expect(CAN_SPECS.volumeMl).toBe(355);
    expect(CAN_SPECS.bodyDiameterMm).toBe(66);
    expect(CAN_SPECS.heightMm).toBe(122);
    expect(CAN_SPECS.endDiameterMm).toBe(53);
  });

  it('contains zero em dashes across all user-facing copy strings (R-02)', () => {
    const serialized = JSON.stringify({
      CAN_SPECS,
      NUTRITION_ROWS,
      HERITAGE_MILESTONES,
      CAMERA_PRESETS,
      NAV_LINKS,
    });
    expect(serialized).not.toContain('\u2014');
    expect(serialized).not.toContain(' -- ');
  });

  it('defines four valid camera presets and real section anchor links', () => {
    expect(CAMERA_PRESETS.map((p) => p.id)).toEqual([
      'front',
      'crown',
      'ribbon',
      'profile',
    ]);
    for (const link of NAV_LINKS) {
      expect(link.href.startsWith('#')).toBe(true);
    }
  });
});
