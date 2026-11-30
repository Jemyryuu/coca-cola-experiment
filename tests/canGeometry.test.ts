import { describe, expect, it } from 'vitest';
import {
  CAN_DIMENSIONS,
  createCanBodyGeometry,
  createCanLidGeometry,
  createCanMetalShellGeometry,
  createPullTabGeometry,
  generateDropletTransforms,
} from '@/lib/canGeometry';

describe('canGeometry 211/202 proportions', () => {
  it('maintains 66mm:122mm body diameter to height ratio within 2%', () => {
    const body = createCanBodyGeometry();
    const shell = createCanMetalShellGeometry();
    body.computeBoundingBox();
    shell.computeBoundingBox();

    const shellHeight = shell.boundingBox!.max.y - shell.boundingBox!.min.y;
    const bodyDiameter = body.boundingBox!.max.x - body.boundingBox!.min.x;
    const actualRatio = bodyDiameter / shellHeight;
    const expectedRatio = 66 / 122;

    expect(Math.abs(actualRatio - expectedRatio)).toBeLessThan(0.02);
    expect(CAN_DIMENSIONS.neckRadius).toBeLessThan(CAN_DIMENSIONS.bodyRadius);
    expect(CAN_DIMENSIONS.totalHeight).toBeCloseTo(2.44, 3);

    // Verify outer shoulder normals point radially outward
    const pos = shell.attributes.position;
    const norm = shell.attributes.normal;
    let shoulderDotSum = 0;
    let shoulderCount = 0;
    for (let i = 0; i < pos.count; i += 1) {
      const y = pos.getY(i);
      if (y > 0.92 && y < 1.12) {
        const x = pos.getX(i);
        const z = pos.getZ(i);
        const r = Math.hypot(x, z);
        if (r > 0.1) {
          shoulderDotSum += (x * norm.getX(i) + z * norm.getZ(i)) / r;
          shoulderCount += 1;
        }
      }
    }
    expect(shoulderCount).toBeGreaterThan(20);
    expect(shoulderDotSum / shoulderCount).toBeGreaterThan(0.5);

    body.dispose();
    shell.dispose();
  });

  it('produces valid non-empty lid and pull-tab geometries with normals', () => {
    const lid = createCanLidGeometry();
    const tab = createPullTabGeometry();
    expect(lid.attributes.position.count).toBeGreaterThan(30);
    expect(tab.attributes.position.count).toBeGreaterThan(30);
    expect(lid.attributes.normal).toBeDefined();
    expect(tab.attributes.normal).toBeDefined();

    // Verify lid normals face predominantly upward (+Y)
    const lidNormals = lid.attributes.normal;
    let avgLidNormalY = 0;
    for (let i = 0; i < lidNormals.count; i += 1) {
      avgLidNormalY += lidNormals.getY(i);
    }
    avgLidNormalY /= lidNormals.count;
    expect(avgLidNormalY).toBeGreaterThan(0.5);

    lid.dispose();
    tab.dispose();
  });

  it('generates deterministic condensation droplet matrices hugging the cylinder radius', () => {
    const a = generateDropletTransforms(40, 1886);
    const b = generateDropletTransforms(40, 1886);
    expect(a).toHaveLength(40);
    expect(a[0].position).toEqual(b[0].position);
    expect(a[0].rotation).toEqual(b[0].rotation);
    expect(a[0].scale).toEqual(b[0].scale);

    for (const drop of a) {
      const radialDist = Math.hypot(drop.position[0], drop.position[2]);
      expect(radialDist).toBeGreaterThanOrEqual(CAN_DIMENSIONS.bodyRadius - 0.005);
      expect(radialDist).toBeLessThanOrEqual(CAN_DIMENSIONS.bodyRadius + 0.02);
      expect(drop.position[1]).toBeGreaterThanOrEqual(CAN_DIMENSIONS.labelMinY);
      expect(drop.position[1]).toBeLessThanOrEqual(CAN_DIMENSIONS.labelMaxY);
    }
  });
});
