export type CanVariant = 'original' | 'zero';

export type ActId = 'hero' | 'craft' | 'zero-sugar' | 'studio-lab' | 'closing';

export type CameraPresetId = 'front' | 'crown' | 'ribbon' | 'profile';

export type ViewportTier = 'mobile' | 'tablet' | 'desktop';

export type LightMood = 'crimson' | 'paper' | 'obsidian' | 'studio';

export interface CanPose {
  position: [number, number, number];
  rotation: [number, number, number];
  scale: number;
  lightMood: LightMood;
}

export interface CameraPreset {
  id: CameraPresetId;
  label: string;
  description: string;
  rotation: [number, number, number];
  elevation: number;
  scale: number;
}

export interface CanAssetConfig {
  modelUrl?: string;
  labelTextureUrl?: Partial<Record<CanVariant, string>>;
}

export interface ScrollState {
  progress: number;
  velocity: number;
  activeAct: ActId;
  labInteractive: boolean;
  manualYawOffset: number;
  manualPitchOffset: number;
  activePreset: CameraPresetId | null;
}

export interface NutritionRow {
  label: string;
  original: string;
  zero: string;
  highlightZero?: boolean;
}

export interface HeritageMilestone {
  year: string;
  location: string;
  title: string;
  detail: string;
}
