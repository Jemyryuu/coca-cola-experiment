import type { ActId, CanPose, ViewportTier } from '@/types/showcase';

export interface ActKeyframe extends CanPose {
  progress: number;
  act: ActId;
}

export const ACT_KEYFRAMES: readonly ActKeyframe[] = [
  {
    progress: 0.0,
    act: 'hero',
    position: [1.48, -0.04, 0],
    rotation: [0.06, -0.22, -0.11],
    scale: 1.06,
    lightMood: 'crimson',
  },
  {
    progress: 0.28,
    act: 'craft',
    position: [-1.48, 0.04, 0.12],
    rotation: [0.36, 2.92, 0.14],
    scale: 1.08,
    lightMood: 'paper',
  },
  {
    progress: 0.55,
    act: 'zero-sugar',
    position: [1.48, -0.02, 0.08],
    rotation: [-0.1, 4.45, -0.14],
    scale: 1.08,
    lightMood: 'obsidian',
  },
  {
    progress: 0.8,
    act: 'studio-lab',
    position: [0.0, -0.02, 0.0],
    rotation: [0.04, 6.28, 0.0],
    scale: 0.66,
    lightMood: 'studio',
  },
  {
    progress: 1.0,
    act: 'closing',
    position: [1.4, 0.18, 0.0],
    rotation: [0.06, 6.08, -0.08],
    scale: 0.98,
    lightMood: 'crimson',
  },
] as const;

function clampUnit(value: number): number {
  if (!Number.isFinite(value)) {
    return 0;
  }
  return Math.min(1, Math.max(0, value));
}

function lerp(start: number, end: number, t: number): number {
  return start + (end - start) * t;
}

function smoothstep(t: number): number {
  return t * t * (3 - 2 * t);
}

/**
 * Holds the Studio Lab pose dead-center across the landing/inspection plateau
 * [0.76, 0.81] while smoothly bridging from Zero Sugar (0.55) and to Closing (1.0).
 */
function mapProgressWithStudioPlateau(clamped: number): number {
  if (clamped <= 0.55) {
    return clamped;
  }
  if (clamped < 0.76) {
    return 0.55 + ((clamped - 0.55) / (0.76 - 0.55)) * (0.8 - 0.55);
  }
  if (clamped <= 0.81) {
    return 0.8;
  }
  return 0.8 + ((clamped - 0.81) / (1.0 - 0.81)) * (1.0 - 0.8);
}

export function getViewportTier(width: number): ViewportTier {
  if (width < 640) {
    return 'mobile';
  }
  if (width < 1024) {
    return 'tablet';
  }
  return 'desktop';
}

export function getResponsivePose(progress: number, tier: ViewportTier): CanPose {
  const clamped = mapProgressWithStudioPlateau(clampUnit(progress));

  let prev = ACT_KEYFRAMES[0];
  let next = ACT_KEYFRAMES[ACT_KEYFRAMES.length - 1];

  if (clamped <= ACT_KEYFRAMES[0].progress) {
    prev = ACT_KEYFRAMES[0];
    next = ACT_KEYFRAMES[0];
  } else if (clamped >= ACT_KEYFRAMES[ACT_KEYFRAMES.length - 1].progress) {
    const last = ACT_KEYFRAMES[ACT_KEYFRAMES.length - 1];
    prev = last;
    next = last;
  } else {
    for (let i = 0; i < ACT_KEYFRAMES.length - 1; i += 1) {
      const a = ACT_KEYFRAMES[i];
      const b = ACT_KEYFRAMES[i + 1];
      if (clamped >= a.progress && clamped <= b.progress) {
        prev = a;
        next = b;
        break;
      }
    }
  }

  const span = next.progress - prev.progress;
  const rawT = span > 0 ? (clamped - prev.progress) / span : 0;
  const eased = smoothstep(rawT);

  const rawPosX = lerp(prev.position[0], next.position[0], eased);
  let posX = rawPosX;
  let posY = lerp(prev.position[1], next.position[1], eased);
  let posZ = lerp(prev.position[2], next.position[2], eased);

  const rotX = lerp(prev.rotation[0], next.rotation[0], eased);
  const rotY = lerp(prev.rotation[1], next.rotation[1], eased);
  const rotZ = lerp(prev.rotation[2], next.rotation[2], eased);

  let scale = lerp(prev.scale, next.scale, eased);
  const lightMood = eased < 0.5 ? prev.lightMood : next.lightMood;

  const splitBlend = Math.min(1, Math.abs(rawPosX) / 1.25);

  if (tier === 'tablet') {
    posX *= 0.44;
    posZ *= 0.5;
    scale *= lerp(0.84, 0.58, splitBlend);
  } else if (tier === 'mobile') {
    posX = 0;
    posY = lerp(0.3, 0.84, splitBlend);
    posZ = 0;
    scale *= lerp(0.62, 0.41, splitBlend);
  }

  return {
    position: [posX, posY, posZ],
    rotation: [rotX, rotY, rotZ],
    scale,
    lightMood,
  };
}

export function getActiveActForProgress(progress: number): ActId {
  const clamped = clampUnit(progress);

  if (clamped < 0.14) {
    return 'hero';
  }
  if (clamped < 0.415) {
    return 'craft';
  }
  if (clamped < 0.675) {
    return 'zero-sugar';
  }
  if (clamped < 0.9) {
    return 'studio-lab';
  }
  return 'closing';
}
