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

const RADIAL_SEGMENTS = 96;

/**
 * Averages and normalizes vertex normals across the duplicate seam columns
 * (col = 0 and col = radialSegments) of a closed LatheGeometry so shading
 * remains continuous around 360 degrees.
 */
export function weldLatheSeamNormals(
  geometry: THREE.BufferGeometry,
  profilePointCount: number,
  radialSegments: number,
): void {
  const normalAttr = geometry.getAttribute('normal');
  if (!normalAttr || profilePointCount <= 0 || radialSegments <= 0) {
    return;
  }

  const lastColOffset = radialSegments * profilePointCount;
  if (normalAttr.count < lastColOffset + profilePointCount) {
    return;
  }

  for (let row = 0; row < profilePointCount; row += 1) {
    const idxA = row;
    const idxB = lastColOffset + row;

    const nx = normalAttr.getX(idxA) + normalAttr.getX(idxB);
    const ny = normalAttr.getY(idxA) + normalAttr.getY(idxB);
    const nz = normalAttr.getZ(idxA) + normalAttr.getZ(idxB);
    const len = Math.hypot(nx, ny, nz);

    if (len > 1e-8) {
      const ux = nx / len;
      const uy = ny / len;
      const uz = nz / len;
      normalAttr.setXYZ(idxA, ux, uy, uz);
      normalAttr.setXYZ(idxB, ux, uy, uz);
    }
  }

  normalAttr.needsUpdate = true;
}

/**
 * Aligns axial pole vertices (r = 0) to a uniform vertical normal across all
 * radial columns so computeVertexNormals() leaves no center pinwheel artifact.
 */
function alignLathePoleNormal(
  geometry: THREE.BufferGeometry,
  profilePointCount: number,
  radialSegments: number,
  poleRow: number,
  normalY: 1 | -1,
): void {
  const normalAttr = geometry.getAttribute('normal');
  if (!normalAttr || poleRow < 0 || poleRow >= profilePointCount) {
    return;
  }
  for (let col = 0; col <= radialSegments; col += 1) {
    normalAttr.setXYZ(col * profilePointCount + poleRow, 0, normalY, 0);
  }
  normalAttr.needsUpdate = true;
}

/**
 * Writes per-ring ambient occlusion scalars into the linear `color` vertex
 * attribute across every column of a LatheGeometry.
 */
function applyLatheVertexAO(
  geometry: THREE.BufferGeometry,
  aoPerProfilePoint: readonly number[],
  radialSegments: number,
): void {
  const posCount = geometry.getAttribute('position').count;
  const profileCount = aoPerProfilePoint.length;
  if (posCount < (radialSegments + 1) * profileCount) {
    return;
  }

  const colors = new Float32Array(posCount * 3);
  for (let col = 0; col <= radialSegments; col += 1) {
    const baseVertex = col * profileCount;
    for (let row = 0; row < profileCount; row += 1) {
      const ao = aoPerProfilePoint[row];
      const offset = (baseVertex + row) * 3;
      colors[offset] = ao;
      colors[offset + 1] = ao;
      colors[offset + 2] = ao;
    }
  }

  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
}

/**
 * Open-ended cylindrical label wall dedicated to the 2048x1024 label canvas.
 * Feathers cleanly at the top and bottom 0.018 units into the aluminum shell
 * with phiStart = -Math.PI / 2 (u = 0.25 at +Z) and welded seam normals.
 */
export function createCanBodyGeometry(): THREE.BufferGeometry {
  const minY = CAN_DIMENSIONS.labelMinY;
  const maxY = CAN_DIMENSIONS.labelMaxY;
  const span = maxY - minY;

  const profile: THREE.Vector2[] = [
    new THREE.Vector2(0.6592, minY),
    new THREE.Vector2(0.6599, minY + 0.006),
    new THREE.Vector2(0.6604, minY + 0.012),
    new THREE.Vector2(0.6606, minY + 0.018),
    new THREE.Vector2(0.6606, -0.33),
    new THREE.Vector2(0.6606, 0.27),
    new THREE.Vector2(0.6606, maxY - 0.018),
    new THREE.Vector2(0.6604, maxY - 0.012),
    new THREE.Vector2(0.6599, maxY - 0.006),
    new THREE.Vector2(0.6592, maxY),
  ];

  const geometry = new THREE.LatheGeometry(
    profile,
    RADIAL_SEGMENTS,
    -Math.PI / 2,
    Math.PI * 2,
  );

  // Remap LatheGeometry uniform point-index V linearly by world Y height
  const posAttr = geometry.getAttribute('position');
  const uvAttr = geometry.getAttribute('uv');
  for (let i = 0; i < posAttr.count; i += 1) {
    const v = THREE.MathUtils.clamp((posAttr.getY(i) - minY) / span, 0, 1);
    uvAttr.setY(i, v);
  }
  uvAttr.needsUpdate = true;

  geometry.computeVertexNormals();
  weldLatheSeamNormals(geometry, profile.length, RADIAL_SEGMENTS);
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
  const rInnerBack = CAN_DIMENSIONS.bodyRadius - 0.004; // 0.656 avoids Z-fighting strictly in interior
  const rNeck = CAN_DIMENSIONS.neckRadius; // 0.53
  const rRimOuter = CAN_DIMENSIONS.rimOuterRadius; // 0.555

  const profileAO: Array<{ r: number; y: number; ao: number }> = [
    // Concave base dome (bottom center outward -> downward normals)
    { r: 0.0, y: -1.075, ao: 0.74 },
    { r: 0.14, y: -1.08, ao: 0.76 },
    { r: 0.27, y: -1.102, ao: 0.8 },
    { r: 0.375, y: -1.142, ao: 0.86 },
    { r: 0.445, y: -1.192, ao: 0.94 },
    // Standing chime ring
    { r: 0.482, y: -halfH, ao: 1.0 },
    { r: 0.512, y: -halfH, ao: 1.0 },
    { r: 0.536, y: -1.206, ao: 1.0 },
    // Lower base taper flowing flush into feathered body wall at labelMinY (-0.96)
    { r: 0.578, y: -1.14, ao: 1.0 },
    { r: 0.622, y: -1.055, ao: 1.0 },
    { r: 0.646, y: -1.0, ao: 1.0 },
    { r: 0.6572, y: -0.976, ao: 1.0 },
    { r: 0.6592, y: CAN_DIMENSIONS.labelMinY, ao: 1.0 },
    // Slightly inset backing strictly across interior [-0.93, +0.87]
    { r: 0.6584, y: -0.948, ao: 1.0 },
    { r: rInnerBack, y: -0.93, ao: 1.0 },
    { r: rInnerBack, y: 0.87, ao: 1.0 },
    { r: 0.6584, y: 0.888, ao: 1.0 },
    // Smooth 211-to-202 die-necked upper shoulder from flush join at labelMaxY (+0.90)
    { r: 0.6592, y: CAN_DIMENSIONS.labelMaxY, ao: 1.0 },
    { r: 0.6578, y: 0.916, ao: 1.0 },
    { r: 0.646, y: 0.954, ao: 1.0 },
    { r: 0.623, y: 0.996, ao: 1.0 },
    { r: 0.592, y: 1.045, ao: 1.0 },
    { r: 0.56, y: 1.095, ao: 1.0 },
    { r: rNeck, y: 1.136, ao: 0.97 },
    // Rolled 202 double-seam top lip
    { r: rNeck + 0.005, y: 1.158, ao: 0.85 },
    { r: rRimOuter - 0.003, y: 1.176, ao: 0.96 },
    { r: rRimOuter, y: 1.198, ao: 1.0 },
    { r: rRimOuter - 0.004, y: 1.214, ao: 1.0 },
    { r: 0.542, y: halfH, ao: 1.0 },
    { r: 0.531, y: 1.216, ao: 0.92 },
    { r: 0.523, y: 1.201, ao: 0.8 },
    // Inner countersink wall down to lid seam
    { r: 0.521, y: CAN_DIMENSIONS.lidY, ao: 0.72 },
  ];

  const profile = profileAO.map((pt) => new THREE.Vector2(pt.r, pt.y));
  const aoValues = profileAO.map((pt) => pt.ao);

  const geometry = new THREE.LatheGeometry(profile, RADIAL_SEGMENTS);
  geometry.computeVertexNormals();
  weldLatheSeamNormals(geometry, profile.length, RADIAL_SEGMENTS);
  alignLathePoleNormal(geometry, profile.length, RADIAL_SEGMENTS, 0, -1);
  applyLatheVertexAO(geometry, aoValues, RADIAL_SEGMENTS);

  // Move UV seam to -Z (back) rather than facing front +Z camera
  geometry.rotateY(Math.PI);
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
  const lidSegments = 72;
  // Ordered outer-to-center (dr < 0) so LatheGeometry produces upward (+Y) normals
  const profileAO: Array<{ r: number; y: number; ao: number }> = [
    { r: 0.523, y: y + 0.006, ao: 0.74 },
    { r: 0.502, y: y - 0.012, ao: 0.72 },
    { r: 0.478, y: y - 0.014, ao: 0.74 },
    { r: 0.456, y: y + 0.002, ao: 0.88 },
    { r: 0.415, y: y + 0.005, ao: 0.96 },
    { r: 0.39, y: y + 0.001, ao: 0.8 },
    { r: 0.365, y: y + 0.006, ao: 0.96 },
    { r: 0.22, y: y + 0.009, ao: 0.98 },
    { r: 0.08, y: y + 0.01, ao: 0.98 },
    { r: 0.0, y: y + 0.01, ao: 0.98 },
  ];

  const profile = profileAO.map((pt) => new THREE.Vector2(pt.r, pt.y));
  const aoValues = profileAO.map((pt) => pt.ao);

  const geometry = new THREE.LatheGeometry(profile, lidSegments);
  geometry.computeVertexNormals();
  weldLatheSeamNormals(geometry, profile.length, lidSegments);
  alignLathePoleNormal(
    geometry,
    profile.length,
    lidSegments,
    profile.length - 1,
    1,
  );
  applyLatheVertexAO(geometry, aoValues, lidSegments);

  geometry.rotateY(Math.PI);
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
 * distributed in three organic size tiers across the cylindrical label wall.
 */
export function generateDropletTransforms(
  count: number,
  seed: number,
): DropletTransform[] {
  const rand = createMulberry32(seed);
  const transforms: DropletTransform[] = [];
  const yMin = CAN_DIMENSIONS.labelMinY + 0.045;
  const yMax = CAN_DIMENSIONS.labelMaxY - 0.045;
  const ySpan = yMax - yMin;
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  const surfaceRadius = CAN_DIMENSIONS.bodyRadius + 0.0006;

  for (let i = 0; i < count; i += 1) {
    const t = (i + 0.5) / Math.max(count, 1);
    const y = THREE.MathUtils.clamp(
      yMin +
        t * ySpan +
        (rand() - 0.5) * (ySpan / Math.sqrt(Math.max(count, 1))) * 1.15,
      CAN_DIMENSIONS.labelMinY + 0.025,
      CAN_DIMENSIONS.labelMaxY - 0.025,
    );

    const rawAngle = (i * goldenAngle + (rand() - 0.5) * 0.6) % (Math.PI * 2);
    // Gentle organic clustering modulation so beads pool naturally around the cylinder
    const angle = rawAngle + 0.24 * Math.sin(rawAngle * 3 + y * 2.2);

    const tierRoll = rand();
    let baseRadius: number;
    let verticalElongation: number;

    if (tierRoll < 0.65) {
      // ~65% fine chilled mist beads
      baseRadius = 0.0032 + rand() * 0.003;
      verticalElongation = 1.0 + rand() * 0.14;
    } else if (tierRoll < 0.92) {
      // ~27% medium surface-tension water domes
      baseRadius = 0.0068 + rand() * 0.0047;
      verticalElongation = 1.06 + rand() * 0.18;
    } else {
      // ~8% larger gravity tear droplets (~1.35x vertical stretch)
      baseRadius = 0.012 + rand() * 0.0055;
      verticalElongation = 1.3 + rand() * 0.1;
    }

    const radialOffset = surfaceRadius + baseRadius * 0.14;
    const x = Math.sin(angle) * radialOffset;
    const z = Math.cos(angle) * radialOffset;

    transforms.push({
      position: [x, y, z],
      rotation: [0, angle, 0],
      scale: [
        baseRadius,
        baseRadius * verticalElongation,
        baseRadius * 0.56,
      ],
    });
  }

  return transforms;
}
