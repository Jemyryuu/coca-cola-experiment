import * as THREE from 'three';
import type { CanVariant } from '@/types/showcase';

const LABEL_WIDTH = 2048;
const LABEL_HEIGHT = 1024;
const ROUGHNESS_SIZE = 512;
const FROST_WIDTH = 512;
const FROST_HEIGHT = 256;

function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function drawTrackedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  centerX: number,
  y: number,
  trackingPx: number,
): void {
  const chars = Array.from(text);
  const widths = chars.map((ch) => ctx.measureText(ch).width);
  const totalWidth =
    widths.reduce((acc, w) => acc + w, 0) +
    Math.max(0, chars.length - 1) * trackingPx;

  let cursorX = centerX - totalWidth * 0.5;
  ctx.textAlign = 'left';
  for (let i = 0; i < chars.length; i += 1) {
    ctx.fillText(chars[i], cursorX, y);
    cursorX += widths[i] + trackingPx;
  }
}

/**
 * Draws a mathematically periodic Dynamic Ribbon across [0, LABEL_WIDTH] so
 * height, thickness, and slope match identically at x = 0 and x = 2048.
 */
function drawSeamlessDynamicRibbon(
  ctx: CanvasRenderingContext2D,
  variant: CanVariant,
): void {
  const steps = 256;
  const baseY = variant === 'zero' ? 618 : 602;

  const ribbonCenterY = (u: number): number => {
    const theta = u * Math.PI * 2;
    // Two full harmonic periods align sweeping crests cleanly across front (u=0.25) and back (u=0.75)
    return (
      baseY +
      Math.sin(2 * theta - 0.55) * 62 +
      Math.cos(4 * theta + 0.35) * 14
    );
  };

  const ribbonHalfWidth = (u: number): number => {
    const theta = u * Math.PI * 2;
    const baseThick = variant === 'zero' ? 40 : 28;
    const swell = Math.sin(2 * theta + 0.6) * (variant === 'zero' ? 16 : 13);
    const fine = Math.cos(4 * theta - 0.4) * 5;
    return Math.max(8, baseThick + swell + fine);
  };

  // Secondary woven translucent ribbon behind primary sweep
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i <= steps; i += 1) {
    const u = i / steps;
    const x = u * LABEL_WIDTH;
    const y = ribbonCenterY(u) + 26 + Math.sin(u * Math.PI * 4 + 0.8) * 16;
    const hw = 7 + Math.cos(u * Math.PI * 4 - 0.3) * 4;
    if (i === 0) {
      ctx.moveTo(x, y - hw);
    } else {
      ctx.lineTo(x, y - hw);
    }
  }
  for (let i = steps; i >= 0; i -= 1) {
    const u = i / steps;
    const x = u * LABEL_WIDTH;
    const y = ribbonCenterY(u) + 26 + Math.sin(u * Math.PI * 4 + 0.8) * 16;
    const hw = 7 + Math.cos(u * Math.PI * 4 - 0.3) * 4;
    ctx.lineTo(x, y + hw);
  }
  ctx.closePath();
  ctx.fillStyle =
    variant === 'zero'
      ? 'rgba(255, 255, 255, 0.24)'
      : 'rgba(255, 255, 255, 0.34)';
  ctx.fill();
  ctx.restore();

  // Primary sweeping Dynamic Ribbon body
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i <= steps; i += 1) {
    const u = i / steps;
    const x = u * LABEL_WIDTH;
    const y = ribbonCenterY(u) - ribbonHalfWidth(u);
    if (i === 0) {
      ctx.moveTo(x, y);
    } else {
      ctx.lineTo(x, y);
    }
  }
  for (let i = steps; i >= 0; i -= 1) {
    const u = i / steps;
    const x = u * LABEL_WIDTH;
    const y = ribbonCenterY(u) + ribbonHalfWidth(u);
    ctx.lineTo(x, y);
  }
  ctx.closePath();

  if (variant === 'zero') {
    ctx.fillStyle = '#0B0B0D';
    ctx.fill();

    // Crisp white highlight along the top edge of the obsidian ribbon
    ctx.beginPath();
    for (let i = 0; i <= steps; i += 1) {
      const u = i / steps;
      const x = u * LABEL_WIDTH;
      const y = ribbonCenterY(u) - ribbonHalfWidth(u);
      if (i === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    }
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.lineWidth = 4;
    ctx.stroke();

    // Subtle lower silver trim line
    ctx.beginPath();
    for (let i = 0; i <= steps; i += 1) {
      const u = i / steps;
      const x = u * LABEL_WIDTH;
      const y = ribbonCenterY(u) + ribbonHalfWidth(u);
      if (i === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    }
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.38)';
    ctx.lineWidth = 2;
    ctx.stroke();
  } else {
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();

    // Fine metallic silver inner gleam line
    ctx.beginPath();
    for (let i = 0; i <= steps; i += 1) {
      const u = i / steps;
      const x = u * LABEL_WIDTH;
      const y = ribbonCenterY(u) - ribbonHalfWidth(u) * 0.32;
      if (i === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    }
    ctx.strokeStyle = 'rgba(220, 224, 232, 0.72)';
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Renders the calligraphic white script wordmark and variant typography
 * centered at a given horizontal face coordinate (x = 512 front, x = 1536 back).
 */
function drawBrandFace(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  variant: CanVariant,
): void {
  // Subtle tilted Spencerian-inspired calligraphic wordmark
  ctx.save();
  ctx.translate(centerX, variant === 'zero' ? 404 : 388);
  ctx.rotate(-0.075);

  ctx.shadowColor = 'rgba(85, 0, 4, 0.28)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 4;

  // Flowing upper swash ribbon extending from initial C
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineCap = 'round';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-244, -46);
  ctx.bezierCurveTo(-190, -108, -42, -96, 18, -56);
  ctx.stroke();

  // Flowing lower calligraphic flourish sweeping under second half
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-26, 26);
  ctx.bezierCurveTo(68, 66, 198, 56, 258, 12);
  ctx.stroke();

  // Primary calligraphic script text
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'italic 700 134px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Coca-Cola', 0, 0);

  // Subtle decorative script loop accents
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(-262, 18);
  ctx.bezierCurveTo(-228, 54, -148, 50, -96, 24);
  ctx.stroke();

  ctx.restore();

  // Variant designation typography
  ctx.save();
  ctx.fillStyle = '#FFFFFF';
  ctx.textBaseline = 'middle';

  if (variant === 'zero') {
    // Harmonized 2025 masterbrand obsidian collar label + refined serif Zero Sugar
    ctx.font = '600 22px system-ui, -apple-system, sans-serif';
    ctx.fillStyle = '#D0CEC9';
    drawTrackedText(ctx, 'ZERO SUGAR  |  ZERO CALORIES', centerX, 92, 6);

    // Crisp refined editorial serif Zero Sugar underneath wordmark
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'italic 500 54px Georgia, "Times New Roman", serif';
    ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(11, 11, 13, 0.45)';
    ctx.shadowBlur = 8;
    ctx.fillText('Zero Sugar', centerX, 514);
    ctx.shadowBlur = 0;

    // Bottom volume band on obsidian footer trim
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '600 26px system-ui, -apple-system, sans-serif';
    drawTrackedText(ctx, '355 mL  |  12 FL OZ', centerX, 964, 4);
  } else {
    // Crisp top heritage crown marker
    ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.font = '600 22px system-ui, -apple-system, sans-serif';
    drawTrackedText(ctx, 'SINCE 1886', centerX, 116, 8);

    // Original Taste sub-label
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 32px system-ui, -apple-system, sans-serif';
    drawTrackedText(ctx, 'ORIGINAL TASTE', centerX, 508, 9);

    // Fine accent hairline
    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.fillRect(centerX - 110, 536, 220, 2);

    // Bottom volume band
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '600 26px system-ui, -apple-system, sans-serif';
    drawTrackedText(ctx, '355 mL  |  12 FL OZ', centerX, 924, 4);
  }
  ctx.restore();
}

/**
 * Renders the verified 355 mL nutrition facts block on the side corridor
 * (x = 1024, directly between front and back faces).
 */
function drawSideNutritionPanel(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  variant: CanVariant,
): void {
  const panelW = 244;
  const panelH = 324;
  const padX = 16;
  const left = centerX - panelW * 0.5;
  const top = 312;

  ctx.save();
  // Clean editorial container with verified contrast
  ctx.fillStyle =
    variant === 'zero'
      ? 'rgba(11, 11, 13, 0.92)'
      : 'rgba(176, 0, 7, 0.88)';
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(left, top, panelW, panelH, 10);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = '700 20px system-ui, -apple-system, sans-serif';
  ctx.fillText('NUTRITION FACTS', left + padX, top + 36);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.84)';
  ctx.font = '500 15.5px system-ui, -apple-system, sans-serif';
  ctx.fillText('Serving Size: 355 mL Can', left + padX, top + 64);

  // Rule divider
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(left + padX, top + 84, panelW - padX * 2, 3);

  const rows: Array<[string, string]> =
    variant === 'zero'
      ? [
          ['Calories', '0 kcal'],
          ['Total Sugars', '0 g'],
          ['Carbohydrates', '0 g'],
          ['Sodium', '30 mg'],
          ['Caffeine', '34 mg'],
        ]
      : [
          ['Calories', '140 kcal'],
          ['Total Sugars', '39 g'],
          ['Carbohydrates', '39 g'],
          ['Sodium', '45 mg'],
          ['Caffeine', '34 mg'],
        ];

  rows.forEach(([label, value], index) => {
    const rowY = top + 116 + index * 40;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
    ctx.font = '500 17.5px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(label, left + padX, rowY);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 17.5px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(value, left + panelW - padX, rowY);

    if (index < rows.length - 1) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.24)';
      ctx.fillRect(left + padX, rowY + 20, panelW - padX * 2, 1);
    }
  });

  ctx.restore();
}

/**
 * Generates a seamless 2048x1024 sRGB procedural label texture for the
 * 355 mL Coca-Cola Original Taste or Zero Sugar aluminum can.
 */
export function createCanLabelTexture(variant: CanVariant): THREE.CanvasTexture {
  if (typeof document === 'undefined') {
    const empty = new THREE.CanvasTexture(
      undefined as unknown as HTMLCanvasElement,
    );
    empty.colorSpace = THREE.SRGBColorSpace;
    empty.wrapS = THREE.RepeatWrapping;
    empty.wrapT = THREE.ClampToEdgeWrapping;
    return empty;
  }

  const canvas = document.createElement('canvas');
  canvas.width = LABEL_WIDTH;
  canvas.height = LABEL_HEIGHT;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // 1. Official Coca-Cola Red gloss lacquer base calibrated for ACES Filmic studio exposure
    const baseGradient = ctx.createLinearGradient(0, 0, 0, LABEL_HEIGHT);
    baseGradient.addColorStop(0.0, '#D80008');
    baseGradient.addColorStop(0.12, '#E40009');
    baseGradient.addColorStop(0.5, '#E80009');
    baseGradient.addColorStop(0.88, '#E00008');
    baseGradient.addColorStop(1.0, '#D40008');
    ctx.fillStyle = baseGradient;
    ctx.fillRect(0, 0, LABEL_WIDTH, LABEL_HEIGHT);

    // 2. Ultra-fine brushed satin sheen underneath lacquer without darkening the red
    const rand = createSeededRandom(variant === 'zero' ? 2025 : 1886);
    for (let i = 0; i < 360; i += 1) {
      const y = rand() * LABEL_HEIGHT;
      const isLight = rand() > 0.42;
      const alpha = 0.012 + rand() * 0.022;
      ctx.fillStyle = isLight
        ? `rgba(255, 255, 255, ${alpha.toFixed(3)})`
        : `rgba(185, 0, 7, ${alpha.toFixed(3)})`;
      ctx.fillRect(0, y, LABEL_WIDTH, 1 + rand() * 1.2);
    }

    // 3. Variant-specific architectural collar and footer trim bands
    if (variant === 'zero') {
      // Harmonized 2025 masterbrand obsidian upper collar band
      const collarGrad = ctx.createLinearGradient(0, 0, 0, 176);
      collarGrad.addColorStop(0, '#070709');
      collarGrad.addColorStop(0.7, '#0B0B0D');
      collarGrad.addColorStop(1, '#141418');
      ctx.fillStyle = collarGrad;
      ctx.fillRect(0, 0, LABEL_WIDTH, 176);

      // Crisp metallic hairline separating obsidian collar from red body
      ctx.fillStyle = 'rgba(255, 255, 255, 0.86)';
      ctx.fillRect(0, 176, LABEL_WIDTH, 4);

      // Obsidian base band for balanced studio polarity
      ctx.fillStyle = '#0B0B0D';
      ctx.fillRect(0, 916, LABEL_WIDTH, LABEL_HEIGHT - 916);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.fillRect(0, 914, LABEL_WIDTH, 2);
    } else {
      // Subtle brushed metallic crown/base hairline accents
      ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
      ctx.fillRect(0, 28, LABEL_WIDTH, 2);
      ctx.fillRect(0, LABEL_HEIGHT - 30, LABEL_WIDTH, 2);
    }

    // 4. Seamless 360-degree sweeping Dynamic Ribbon
    drawSeamlessDynamicRibbon(ctx, variant);

    // 5. Front face (x = 512) and back face (x = 1536) brand typography
    drawBrandFace(ctx, 512, variant);
    drawBrandFace(ctx, 1536, variant);

    // 6. Side nutrition facts panel at x = 1024 (between front and back faces)
    drawSideNutritionPanel(ctx, 1024, variant);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Generates a 512x512 linear scalar roughness map (NoColorSpace) with
 * horizontal brushed aluminum hairline streaks (roughness ~0.16 to ~0.27).
 */
export function createBrushedMetalRoughnessMap(): THREE.CanvasTexture {
  if (typeof document === 'undefined') {
    const empty = new THREE.CanvasTexture(
      undefined as unknown as HTMLCanvasElement,
    );
    empty.wrapS = THREE.RepeatWrapping;
    empty.wrapT = THREE.RepeatWrapping;
    return empty;
  }

  const canvas = document.createElement('canvas');
  canvas.width = ROUGHNESS_SIZE;
  canvas.height = ROUGHNESS_SIZE;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Base scalar value ~52/255 (~0.204 roughness)
    ctx.fillStyle = 'rgb(52, 52, 52)';
    ctx.fillRect(0, 0, ROUGHNESS_SIZE, ROUGHNESS_SIZE);

    const rand = createSeededRandom(1969);
    // Horizontal lathe-spun hairline streaks spanning full width for seamless wrap
    for (let i = 0; i < 640; i += 1) {
      const y = rand() * ROUGHNESS_SIZE;
      const value = Math.round(41 + rand() * 27); // 0.161 to 0.267 roughness band
      ctx.fillStyle = `rgb(${value}, ${value}, ${value})`;
      ctx.fillRect(0, y, ROUGHNESS_SIZE, 0.75 + rand() * 1.4);
    }

    // Micro radial machining speckles wrapped across ROUGHNESS_SIZE for seamless tiling
    for (let i = 0; i < 300; i += 1) {
      const x = rand() * ROUGHNESS_SIZE;
      const y = rand() * ROUGHNESS_SIZE;
      const w = 18 + rand() * 64;
      const value = Math.round(44 + rand() * 22);
      ctx.fillStyle = `rgba(${value}, ${value}, ${value}, 0.45)`;
      ctx.fillRect(x, y, w, 1);
      if (x + w > ROUGHNESS_SIZE) {
        ctx.fillRect(x - ROUGHNESS_SIZE, y, w, 1);
      }
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  // Scalar data texture: keep default linear NoColorSpace (NEVER SRGBColorSpace)
  texture.colorSpace = THREE.NoColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Generates a 512x256 seamless linear scalar roughness map (NoColorSpace)
 * simulating chilled condensation haze and wet meltwater trails across the
 * clearcoat lacquer when frosted mode is active.
 */
export function createChilledFrostRoughnessMap(): THREE.CanvasTexture {
  if (typeof document === 'undefined') {
    const empty = new THREE.CanvasTexture(
      undefined as unknown as HTMLCanvasElement,
    );
    empty.wrapS = THREE.RepeatWrapping;
    empty.wrapT = THREE.ClampToEdgeWrapping;
    return empty;
  }

  const canvas = document.createElement('canvas');
  canvas.width = FROST_WIDTH;
  canvas.height = FROST_HEIGHT;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Base misty frost sheen (scalar ~156/255 = ~0.61 of clearcoatRoughness)
    ctx.fillStyle = 'rgb(156, 156, 156)';
    ctx.fillRect(0, 0, FROST_WIDTH, FROST_HEIGHT);

    const rand = createSeededRandom(1915);

    // Soft horizontally wrapped chilled vapor patches
    for (let i = 0; i < 120; i += 1) {
      const cx = rand() * FROST_WIDTH;
      const cy = rand() * FROST_HEIGHT;
      const r = 14 + rand() * 34;
      const tone = rand() > 0.35 ? 195 + Math.round(rand() * 50) : 112 + Math.round(rand() * 32);

      const drawPatch = (px: number): void => {
        const grad = ctx.createRadialGradient(px, cy, 0, px, cy, r);
        grad.addColorStop(0, `rgba(${tone}, ${tone}, ${tone}, 0.28)`);
        grad.addColorStop(0.6, `rgba(${tone}, ${tone}, ${tone}, 0.1)`);
        grad.addColorStop(1, `rgba(${tone}, ${tone}, ${tone}, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, cy, r, 0, Math.PI * 2);
        ctx.fill();
      };

      drawPatch(cx);
      if (cx - r < 0) drawPatch(cx + FROST_WIDTH);
      if (cx + r > FROST_WIDTH) drawPatch(cx - FROST_WIDTH);
    }

    // Subtle glossy vertical dew wipe tracks cutting gently through the chill
    for (let i = 0; i < 36; i += 1) {
      const x = rand() * FROST_WIDTH;
      const y = rand() * (FROST_HEIGHT * 0.75);
      const h = 24 + rand() * 72;
      const w = 1.5 + rand() * 2.5;
      const grad = ctx.createLinearGradient(x, y, x, y + h);
      grad.addColorStop(0, 'rgba(72, 72, 72, 0)');
      grad.addColorStop(0.25, 'rgba(72, 72, 72, 0.32)');
      grad.addColorStop(0.85, 'rgba(64, 64, 64, 0.42)');
      grad.addColorStop(1, 'rgba(64, 64, 64, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(x, y, w, h);
      if (x + w > FROST_WIDTH) {
        ctx.fillRect(x - FROST_WIDTH, y, w, h);
      }
    }

    // Fine micro-chill speckle grain wrapped across FROST_WIDTH
    for (let i = 0; i < 900; i += 1) {
      const x = rand() * FROST_WIDTH;
      const y = rand() * FROST_HEIGHT;
      const v = Math.round(115 + rand() * 125);
      const size = 1 + rand() * 1.4;
      ctx.fillStyle = `rgba(${v}, ${v}, ${v}, 0.24)`;
      ctx.fillRect(x, y, size, size);
      if (x + size > FROST_WIDTH) {
        ctx.fillRect(x - FROST_WIDTH, y, size, size);
      }
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.NoColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}
