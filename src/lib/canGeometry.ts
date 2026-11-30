import * as THREE from 'three';

/**
 * Normalized 211 / 202 355 mL standard aluminum beverage can dimensions.
 * Scale: 1 scene unit = 50 mm.
 * - Body diameter: 66 mm -> radius 0.66
 * - Total height: 122 mm -> 2.44 (-1.22 to +1.22)
 * - Necked-in 202 end diameter: 53 mm -> radius 0.53
 */
export const CAN_DIMENSIONS = {
  totalHeight: 2.44,
  bodyRadius: 0.66,
  neckRadius: 0.53,
  rimOuterRadius: 0.555,
  labelMinY: -0.96,
  labelMaxY: 0.9,
  lidY: 1.155,
} as const;

export interface DropletTransform {
  position: [number, number, number];
  rotation: [number, number, number];
  scale: [number, number, number];
}

/**
 * Open-ended cylindrical wall dedicated to the 2048x1024 label canvas.
 * thetaStart = -Math.PI / 2 aligns u = 0.25 (x = 512 on the canvas) directly
 * toward +Z (front camera) and u = 0.75 (x = 1536) toward -Z (back).
 */
export function createCanBodyGeometry(): THREE.BufferGeometry {
  const labelHeight = CAN_DIMENSIONS.labelMaxY - CAN_DIMENSIONS.labelMinY;
  const centerY = (CAN_DIMENSIONS.labelMinY + CAN_DIMENSIONS.labelMaxY) * 0.5;
  const geometry = new THREE.CylinderGeometry(
    CAN_DIMENSIONS.bodyRadius,
    CAN_DIMENSIONS.bodyRadius,
    labelHeight,
    72,
    1,
    true,
    -Math.PI / 2,
    Math.PI * 2,
  );
  geometry.translate(0, centerY, 0);
  geometry.computeVertexNormals();
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
  return geometry;
}

/**
 * Full-height 211/202 aluminum shell: concave base dome, standing chime,
 * bottom taper, recessed inner backing behind the label wall, die-necked
 * 211-to-202 shoulder, and rolled double-seam lip ring.
 */
export function createCanMetalShellGeometry(): THREE.BufferGeometry {
  const halfH = CAN_DIMENSIONS.totalHeight * 0.5; // 1.22
  const rBody = CAN_DIMENSIONS.bodyRadius; // 0.66
  const rInnerBack = rBody - 0.004; // Avoid Z-fighting behind label cylinder
  const rNeck = CAN_DIMENSIONS.neckRadius; // 0.53
  const rRimOuter = CAN_DIMENSIONS.rimOuterRadius; // 0.555

  const profile: THREE.Vector2[] = [
    // Concave base dome (bottom center outward -> downward normals)
    new THREE.Vector2(0.0, -1.075),
    new THREE.Vector2(0.14, -1.08),
    new THREE.Vector2(0.27, -1.102),
    new THREE.Vector2(0.375, -1.142),
    new THREE.Vector2(0.445, -1.192),
    // Standing chime ring
    new THREE.Vector2(0.482, -halfH),
    new THREE.Vector2(0.512, -halfH),
    new THREE.Vector2(0.536, -1.206),
    // Lower base taper into 211 body
    new THREE.Vector2(0.578, -1.14),
    new THREE.Vector2(0.622, -1.055),
    new THREE.Vector2(0.648, -0.995),
    new THREE.Vector2(rBody - 0.001, CAN_DIMENSIONS.labelMinY),
    // Slightly inset backing behind the label cylinder
    new THREE.Vector2(rInnerBack, CAN_DIMENSIONS.labelMinY + 0.015),
    new THREE.Vector2(rInnerBack, CAN_DIMENSIONS.labelMaxY - 0.015),
    // Smooth 211-to-202 die-necked upper shoulder
    new THREE.Vector2(rBody - 0.001, CAN_DIMENSIONS.labelMaxY),
    new THREE.Vector2(0.654, 0.938),
    new THREE.Vector2(0.635, 0.985),
    new THREE.Vector2(0.6, 1.042),
    new THREE.Vector2(0.562, 1.095),
    new THREE.Vector2(rNeck, 1.136),
    // Rolled 202 double-seam top lip
    new THREE.Vector2(rNeck + 0.005, 1.158),
    new THREE.Vector2(rRimOuter - 0.003, 1.176),
    new THREE.Vector2(rRimOuter, 1.198),
    new THREE.Vector2(rRimOuter - 0.004, 1.214),
    new THREE.Vector2(0.542, halfH),
    new THREE.Vector2(0.531, 1.216),
    new THREE.Vector2(0.523, 1.201),
    // Inner countersink wall down to lid seam
    new THREE.Vector2(0.521, CAN_DIMENSIONS.lidY),
  ];

  const geometry = new THREE.LatheGeometry(profile, 72);
  geometry.computeVertexNormals();
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
  return geometry;
}

/**
 * Recessed 202 aluminum top end plate with concentric bead grooves
 * sitting inside the rolled rim at y = CAN_DIMENSIONS.lidY.
 */
export function createCanLidGeometry(): THREE.BufferGeometry {
  const y = CAN_DIMENSIONS.lidY;
  // Ordered outer-to-center (dr < 0) so LatheGeometry produces upward (+Y) normals
  const profile: THREE.Vector2[] = [
    new THREE.Vector2(0.523, y + 0.006),
    new THREE.Vector2(0.502, y - 0.012),
    new THREE.Vector2(0.478, y - 0.014),
    new THREE.Vector2(0.456, y + 0.002),
    new THREE.Vector2(0.415, y + 0.005),
    new THREE.Vector2(0.39, y + 0.001),
    new THREE.Vector2(0.365, y + 0.006),
    new THREE.Vector2(0.22, y + 0.009),
    new THREE.Vector2(0.08, y + 0.01),
    new THREE.Vector2(0.0, y + 0.01),
  ];

  const geometry = new THREE.LatheGeometry(profile, 64);
  geometry.computeVertexNormals();
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
  return geometry;
}

/**
 * Rounded aluminum stay-on pull-tab with finger-ring aperture and
 * front rivet slot, extruded with beveled edges and rotated flat into XZ.
 */
export function createPullTabGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  const halfW = 0.135;
  const backY = -0.22;
  const frontY = 0.18;
  const rBack = 0.125;
  const rFront = 0.095;

  shape.moveTo(-halfW + rBack, backY);
  shape.lineTo(halfW - rBack, backY);
  shape.quadraticCurveTo(halfW, backY, halfW, backY + rBack);
  shape.lineTo(halfW * 0.86, frontY - rFront);
  shape.quadraticCurveTo(halfW * 0.86, frontY, 0, frontY + 0.015);
  shape.quadraticCurveTo(-halfW * 0.86, frontY, -halfW * 0.86, frontY - rFront);
  shape.lineTo(-halfW, backY + rBack);
  shape.quadraticCurveTo(-halfW, backY, -halfW + rBack, backY);

  // Rear finger-lift oval cutout
  const fingerHole = new THREE.Path();
  fingerHole.absellipse(0, -0.105, 0.072, 0.062, 0, Math.PI * 2, true, 0);
  shape.holes.push(fingerHole);

  // Front lever aperture cutout
  const frontHole = new THREE.Path();
  frontHole.absellipse(0, 0.082, 0.048, 0.036, 0, Math.PI * 2, true, 0);
  shape.holes.push(frontHole);

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.022,
    bevelEnabled: true,
    bevelThickness: 0.007,
    bevelSize: 0.007,
    bevelSegments: 3,
    curveSegments: 24,
  });

  // Lay flat in XZ plane with extrusion upward in +Y
  geometry.rotateX(-Math.PI / 2);
  geometry.computeVertexNormals();
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
  return geometry;
}

/**
 * Deterministic Mulberry32 PRNG for reproducible condensation layouts.
 */
function createMulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Generates deterministic surface-hugging condensation droplet transforms
 * distributed across the cylindrical label wall.
 */
export function generateDropletTransforms(
  count: number,
  seed: number,
): DropletTransform[] {
  const rand = createMulberry32(seed);
  const transforms: DropletTransform[] = [];
  const yMin = CAN_DIMENSIONS.labelMinY + 0.05;
  const yMax = CAN_DIMENSIONS.labelMaxY - 0.05;
  const ySpan = yMax - yMin;
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  for (let i = 0; i < count; i += 1) {
    // Stratified golden-angle placement with organic jitter
    const t = (i + 0.5) / Math.max(count, 1);
    const angle = (i * goldenAngle + (rand() - 0.5) * 0.45) % (Math.PI * 2);
    const y = THREE.MathUtils.clamp(
      yMin + t * ySpan + (rand() - 0.5) * (ySpan / Math.sqrt(Math.max(count, 1))) * 0.85,
      CAN_DIMENSIONS.labelMinY + 0.02,
      CAN_DIMENSIONS.labelMaxY - 0.02,
    );

    // Biased mix of fine chilled mist beads and larger glossy droplets
    const sizeRoll = rand();
    const baseRadius =
      sizeRoll > 0.82
        ? 0.015 + rand() * 0.007
        : 0.007 + rand() * 0.008;

    const radialOffset = CAN_DIMENSIONS.bodyRadius + baseRadius * 0.28;
    const x = Math.sin(angle) * radialOffset;
    const z = Math.cos(angle) * radialOffset;

    transforms.push({
      position: [x, y, z],
      rotation: [0, angle, 0],
      // Slightly elongated vertically, flattened against cylinder normal (local Z)
      scale: [baseRadius, baseRadius * (1.08 + rand() * 0.25), baseRadius * 0.55],
    });
  }

  return transforms;
}
