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
    title: 'The First Glass',
    detail:
      'Dr. John Pemberton crafted the original caramel-spiced syrup at Jacobs Pharmacy, while Frank Mason Robinson hand-lettered the flowing script that became a global icon.',
  },
  {
    year: '1915',
    location: 'Terre Haute, Indiana',
    title: 'The Unmistakable Curve',
    detail:
      'Root Glass Company shaped the contour bottle to be recognized by touch in the dark, inspiring the curves that still define every bottle and can.',
  },
  {
    year: '1969',
    location: 'Worldwide',
    title: 'The Dynamic Ribbon',
    detail:
      'A sweeping graphic wave drawn straight from the contour silhouette, uniting ice-cold Coca-Cola cans, glassware, and signage across the world.',
  },
];

export const CAMERA_PRESETS: CameraPreset[] = [
  {
    id: 'front',
    label: 'Front Label',
    description: 'Classic front view featuring the signature script and Dynamic Ribbon.',
    rotation: [0.04, 0, 0],
    elevation: 0.04,
    scale: 0.76,
  },
  {
    id: 'crown',
    label: 'Chilled Top',
    description: 'Overhead angle highlighting the crisp stay-on tab and brushed rim.',
    rotation: [0.95, 0.45, 0],
    elevation: 0.08,
    scale: 0.78,
  },
  {
    id: 'ribbon',
    label: 'Dynamic Ribbon',
    description: 'Three-quarter sweep across the iconic wave and chilled condensation.',
    rotation: [-0.08, 1.35, -0.1],
    elevation: 0.0,
    scale: 0.76,
  },
  {
    id: 'profile',
    label: 'Full Silhouette',
    description: 'Clean side angle showcasing the full 355 mL profile.',
    rotation: [0.02, Math.PI, 0.08],
    elevation: 0.0,
    scale: 0.74,
  },
];

export const NAV_LINKS = [
  { label: 'The Taste', href: '#craft' },
  { label: 'Zero Sugar', href: '#zero-sugar' },
  { label: '360 View', href: '#studio-lab' },
] as const;

export const DEFAULT_ASSET_CONFIG: CanAssetConfig = {
  modelUrl: undefined,
  labelTextureUrl: undefined,
};
