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
    title: 'Poured at Jacobs Pharmacy',
    detail:
      'Pharmacist Dr. John Pemberton mixed a bold caramel-spiced syrup for soda fountain guests, while Frank Mason Robinson brushed the flowing script you can spot across any room.',
  },
  {
    year: '1915',
    location: 'Terre Haute, Indiana',
    title: 'A Bottle Known by Touch',
    detail:
      'Root Glass Company sculpted the fluted contour silhouette so anyone reaching into an ice chest could recognize a Coca-Cola before even seeing the label.',
  },
  {
    year: '1969',
    location: 'Global Campaign',
    title: 'The White Wave Arrives',
    detail:
      'A sweeping ribbon drawn straight from the contour curve tied icy bottles, street billboards, and bright red cans together around the world.',
  },
];

export const CAMERA_PRESETS: CameraPreset[] = [
  {
    id: 'front',
    label: 'Front Label',
    description: 'Square-on view of the bright Coca-Cola script and sweeping Dynamic Ribbon.',
    rotation: [0.04, 0, 0],
    elevation: 0.04,
    scale: 0.76,
  },
  {
    id: 'crown',
    label: 'Chilled Top',
    description: 'Right over the brushed silver rim and tab where the ice-cold fizz starts.',
    rotation: [0.95, 0.45, 0],
    elevation: 0.08,
    scale: 0.78,
  },
  {
    id: 'ribbon',
    label: 'Dynamic Ribbon',
    description: 'Three-quarter turn catching studio highlights across the wave and cold droplets.',
    rotation: [-0.08, 1.35, -0.1],
    elevation: 0.0,
    scale: 0.76,
  },
  {
    id: 'profile',
    label: 'Full Silhouette',
    description: 'Full upright view of the classic 355 mL can ready to crack open.',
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
