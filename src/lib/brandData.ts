import type {
  CameraPreset,
  CanAssetConfig,
  HeritageMilestone,
  NutritionRow,
} from '@/types/showcase';

export const CAN_SPECS = {
  volumeMl: 355,
  volumeFlOz: 12,
  bodyCode: '211',
  endCode: '202',
  bodyDiameterMm: 66,
  heightMm: 122,
  endDiameterMm: 53,
} as const;

export const NUTRITION_ROWS: NutritionRow[] = [
  { label: 'Serving Size', original: '355 mL (12 fl oz)', zero: '355 mL (12 fl oz)' },
  { label: 'Calories', original: '140 kcal', zero: '0 kcal', highlightZero: true },
  { label: 'Total Carbohydrates', original: '39 g', zero: '0 g', highlightZero: true },
  { label: 'Total Sugars', original: '39 g', zero: '0 g', highlightZero: true },
  { label: 'Total Fat', original: '0 g', zero: '0 g' },
  { label: 'Protein', original: '0 g', zero: '0 g' },
  { label: 'Sodium', original: '45 mg', zero: '30 mg' },
  { label: 'Caffeine', original: '34 mg', zero: '34 mg' },
];

export const HERITAGE_MILESTONES: HeritageMilestone[] = [
  {
    year: '1886',
    location: 'Atlanta, Georgia',
    title: 'Formula and Spencerian Script',
    detail:
      'Pharmacist Dr. John Pemberton created the original syrup at Jacobs Pharmacy while bookkeeper Frank Mason Robinson hand-lettered the flowing script wordmark.',
  },
  {
    year: '1915',
    location: 'Terre Haute, Indiana',
    title: 'The Contour Silhouette',
    detail:
      'Root Glass Company shaped a fluted vessel designed to be recognized by touch in the dark, establishing the curves that still anchor brand packaging.',
  },
  {
    year: '1969',
    location: 'Global Visual System',
    title: 'The Dynamic Ribbon',
    detail:
      'Introduced as a sweeping graphic wave derived from the contour silhouette, uniting cans, bottles, and signage across global markets.',
  },
];

export const CAMERA_PRESETS: CameraPreset[] = [
  {
    id: 'front',
    label: 'Front Label',
    description: 'Centered view of the primary wordmark and Dynamic Ribbon.',
    rotation: [0.04, 0, 0],
    elevation: 0.04,
    scale: 1.18,
  },
  {
    id: 'crown',
    label: 'Pull-Tab Crown',
    description: 'Top-down angle highlighting the 202 necked-in rim and stay-on pull-tab.',
    rotation: [0.95, 0.45, 0],
    elevation: 0.14,
    scale: 1.24,
  },
  {
    id: 'ribbon',
    label: 'Dynamic Ribbon',
    description: 'Three-quarter sweep across the curved band and variant contrast.',
    rotation: [-0.08, 1.35, -0.1],
    elevation: 0.0,
    scale: 1.16,
  },
  {
    id: 'profile',
    label: 'Rim Profile',
    description: 'Full side elevation showing the 211 body to 202 tapered shoulder.',
    rotation: [0.02, Math.PI, 0.08],
    elevation: 0.0,
    scale: 1.14,
  },
];

export const NAV_LINKS = [
  { label: 'Craft', href: '#craft' },
  { label: 'Zero Sugar', href: '#zero-sugar' },
  { label: '360 Lab', href: '#studio-lab' },
] as const;

export const DEFAULT_ASSET_CONFIG: CanAssetConfig = {
  modelUrl: undefined,
  labelTextureUrl: undefined,
};
