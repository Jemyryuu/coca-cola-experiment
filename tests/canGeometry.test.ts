import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import {
  CAN_DIMENSIONS,
  createCanBodyGeometry,
  createCanLidGeometry,
  createCanMetalShellGeometry,
  createPullTabGeometry,
  generateDropletTransforms,
  weldLatheSeamNormals,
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

  it('welds lathe seam normals cleanly across 360 degrees with zero discontinuity', () => {
    const profile = [
      new THREE.Vector2(0.6592, -0.5),
      new THREE.Vector2(0.6606, 0.0),
      new THREE.Vector2(0.53, 0.5),
    ];
    const segments = 48;
    const raw = new THREE.LatheGeometry(profile, segments);
    raw.computeVertexNormals();
    weldLatheSeamNormals(raw, profile.length, segments);

    const norm = raw.attributes.normal;
    const lastColOffset = segments * profile.length;
    for (let row = 0; row < profile.length; row += 1) {
      const dx = Math.abs(norm.getX(row) - norm.getX(lastColOffset + row));
      const dy = Math.abs(norm.getY(row) - norm.getY(lastColOffset + row));
      const dz = Math.abs(norm.getZ(row) - norm.getZ(lastColOffset + row));
      expect(dx).toBeLessThan(1e-6);
      expect(dy).toBeLessThan(1e-6);
      expect(dz).toBeLessThan(1e-6);
      const len = Math.hypot(norm.getX(row), norm.getY(row), norm.getZ(row));
      expect(len).toBeCloseTo(1, 5);
    }
    raw.dispose();

    // Check welded seams and baked AO on shell and lid
    const shell = createCanMetalShellGeometry();
    const lid = createCanLidGeometry();
    const body = createCanBodyGeometry();

    expect(shell.attributes.color).toBeDefined();
    expect(lid.attributes.color).toBeDefined();

    const shellColors = shell.attributes.color;
    let minShellAO = 1;
    let maxShellAO = 0;
    for (let i = 0; i < shellColors.count; i += 1) {
      const r = shellColors.getX(i);
      minShellAO = Math.min(minShellAO, r);
      maxShellAO = Math.max(maxShellAO, r);
    }
    expect(minShellAO).toBeLessThan(0.8);
    expect(maxShellAO).toBeCloseTo(1, 5);

    // Check body geometry flush join radii and linear V UVs
    const bodyPos = body.attributes.position;
    const bodyUv = body.attributes.uv;
    let foundMinYJoin = false;
    let foundMaxYJoin = false;
    for (let i = 0; i < bodyPos.count; i += 1) {
      const y = bodyPos.getY(i);
      const r = Math.hypot(bodyPos.getX(i), bodyPos.getZ(i));
      if (Math.abs(y - CAN_DIMENSIONS.labelMinY) < 1e-5) {
        expect(r).toBeCloseTo(0.6592, 4);
        expect(bodyUv.getY(i)).toBeCloseTo(0, 4);
        foundMinYJoin = true;
      }
      if (Math.abs(y - CAN_DIMENSIONS.labelMaxY) < 1e-5) {
        expect(r).toBeCloseTo(0.6592, 4);
        expect(bodyUv.getY(i)).toBeCloseTo(1, 4);
        foundMaxYJoin = true;
      }
    }
    expect(foundMinYJoin).toBe(true);
    expect(foundMaxYJoin).toBe(true);

    shell.dispose();
    lid.dispose();
    body.dispose();
  });

  it('produces all three organic droplet size tiers including vertically elongated tear droplets', () => {
    const drops = generateDropletTransforms(340, 1886);
    const fineCount = drops.filter((d) => d.scale[0] < 0.0065).length;
    const mediumCount = drops.filter(
      (d) => d.scale[0] >= 0.0065 && d.scale[0] < 0.0118,
    ).length;
    const tearDrops = drops.filter((d) => d.scale[0] >= 0.0118);

    expect(fineCount).toBeGreaterThan(170);
    expect(mediumCount).toBeGreaterThan(50);
    expect(tearDrops.length).toBeGreaterThan(10);
    for (const drop of tearDrops) {
      expect(drop.scale[1] / drop.scale[0]).toBeGreaterThan(1.25);
    }
  });
});
