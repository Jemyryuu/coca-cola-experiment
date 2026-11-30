# Coca-Cola 3D Levitating Scroll Showcase Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended), `/swarm` parallel worker orchestration, or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a production-grade, fully frontend Coca-Cola 355ml aluminum can 3D levitating scroll showcase in Next.js, React Three Fiber, GSAP ScrollTrigger, and Lenis, ready for zero-config Vercel deployment.

**Architecture:** A persistent full-viewport React Three Fiber `<Canvas>` renders a procedural 211/202 Coca-Cola 355ml aluminum can with clearcoat metallic lacquer, procedural 2048x1024 sRGB label textures (Original Taste and Zero Sugar), studio `<Lightformer>` reflections, and toggleable `InstancedMesh` chilled condensation droplets. Lenis smooth scroll and GSAP ScrollTrigger run on a unified `gsap.ticker` heartbeat that mutates a plain `scrollStore` object read directly inside `useFrame` (zero React re-renders during scroll), choreographing the levitating can across five asymmetric editorial chapters with full keyboard accessibility, mobile reflow, reduced-motion support, and an error-boundary SVG fallback.

**Tech Stack:** Next.js 15+ (App Router, React 19, TypeScript strict), Tailwind CSS v4, `three`, `@react-three/fiber`, `@react-three/drei`, `gsap`, `@gsap/react`, `lenis`, `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `jsdom`.

**Spec:** [docs/superpowers/specs/2026-11-30-coca-cola-3d-showcase-design.md](../specs/2026-11-30-coca-cola-3d-showcase-design.md)  
**Design Direction:** [DESIGN.md](../../../DESIGN.md)

## Global Constraints

- Zero em dashes (`—` or ` -- `) in any user-visible UI text, headings, labels, alt text, or ARIA strings (antislop R-02).
- Verified Coca-Cola data only (1886 Atlanta / Dr. John Pemberton / Frank Mason Robinson, 1915 Root Glass Company contour bottle, 1969 Dynamic Ribbon, 211/202 355ml can: 66 mm x 122 mm x 53 mm end, 140 kcal / 39 g sugar Original vs 0 kcal / 0 g sugar Zero Sugar); zero fabricated metrics, testimonials, or generic FAQ (R-17, R-18, R-28, R-36, R-38).
- WCAG AA contrast strictly enforced: normal text >= `4.5:1`, large text (>= 18px bold / >= 24px regular) and UI boundaries >= `3.0:1` (R-25). Never place normal-sized white or black text directly on raw `#F40009`; place normal-size text on `#C40008` (`6.27:1`), `#111111` (`18.88:1`), `#FAF7F2`, `#FFFFFF`, or `#0B0B0D`.
- Three deliberate fonts via `next/font/google`: `Archivo` (`--font-display`), `Plus Jakarta Sans` (`--font-sans`), `Newsreader` (`--font-serif`). No Inter, Geist, Space Grotesk, or monospace data labels (R-06).
- Zero external runtime HDRI or `.glb` network dependencies; procedural `<Lightformer>` environment and Canvas 2D `SRGBColorSpace` label textures by default, plus optional `CanAssetConfig` drop-in hooks.
- Zero React state updates inside scroll tick or `useFrame`; all continuous animation reads/writes `scrollStore`.
- All three UI states implemented and testable: loading overlay, interactive 3D view, and WebGL error/unavailable fallback (R-27).
- Full keyboard accessibility (`Tab`, `Shift+Tab`, `Enter`, `Space`, `Escape`, high-contrast `:focus-visible` outlines >= `3:1`) and `prefers-reduced-motion` support (R-32).
- Three designed responsive states: Desktop (`>= 1024px`), Tablet (`640px` to `1023px`), Mobile (`< 640px`), >= `44px x 44px` tap targets, zero horizontal overflow (R-03).
- No dead buttons, no dead navbar links, no external CSS patch scripts (R-24, R-26, R-33).

---

## Execution Wave Map & Parallel Ownership (For `/swarm`)

To enable conflict-free parallel execution, tasks are grouped into four dependency waves with strict file ownership:

| Wave | Task(s) | Recommended Worker | Exclusive Owned Paths |
|---|---|---|---|
| **Wave 1 (Foundation)** | Task 1, Task 2 | `foundation` | `package.json`, `next.config.ts`, `tsconfig.json`, `vitest.config.ts`, `tests/setup.ts`, `src/types/showcase.ts`, `src/lib/brandData.ts`, `src/lib/reducedMotion.ts`, `src/app/globals.css`, `src/app/layout.tsx`, `tests/brandData.test.ts` |
| **Wave 2A (3D Engine)** | Task 3, Task 4, Task 5 | `engine-3d` | `src/lib/canGeometry.ts`, `src/lib/canTexture.ts`, `src/components/scene/*`, `tests/canGeometry.test.ts` |
| **Wave 2B (Scroll & Motion)** | Task 6 | `motion` | `src/lib/choreography.ts`, `src/lib/scrollStore.ts`, `src/components/layout/ScrollController.tsx`, `tests/choreography.test.ts` |
| **Wave 2C (Editorial UI)** | Task 7, Task 8 | `ui-editorial` | `src/components/layout/SiteHeader.tsx`, `src/components/sections/*` |
| **Wave 3 (Integration & Tests)** | Task 9 | `integrator` | `src/app/page.tsx`, `tests/accessibility.test.tsx`, `tests/interaction.test.tsx` |
| **Wave 4 (QA & Delivery Gate)** | Task 10 | `verifier` | Read-only audit: `npm test`, `tsc`, `lint`, `build`, live browser click-through at `1440px`/`768px`/`375px`, Antislop Delivery Gate PASS report |

---

### Task 1: Project Scaffold, Dependencies, Fonts, Tokens, and Test Harness

**Files:**
- Create: `package.json`, `next.config.ts`, `tsconfig.json`, `postcss.config.mjs`, `vitest.config.ts`, `tests/setup.ts`
- Create: `src/app/globals.css`, `src/app/layout.tsx`
- Create: `src/types/showcase.ts`

**Interfaces:**
- Consumes: `DESIGN.md` color tokens and typography definitions.
- Produces: Next.js App Router scaffold, Vitest + Testing Library setup, `src/types/showcase.ts` exported types (`CanVariant`, `ActId`, `CameraPresetId`, `ViewportTier`, `CanPose`, `CameraPreset`, `CanAssetConfig`, `ScrollState`, `NutritionRow`, `HeritageMilestone`).

- [ ] **Step 1: Initialize Next.js TypeScript + Tailwind v4 project and install runtime/dev dependencies**

Run:
```bash
npx create-next-app@latest . --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm --yes
```
Wait: if `create-next-app` refuses because `.agents/` and `docs/` already exist in the directory, scaffold into a temp subdir or initialize `package.json` cleanly directly in the root so `.agents/`, `DESIGN.md`, `skills-lock.json`, and `docs/` are preserved untouched.

Install exact dependencies:
```bash
npm install three @react-three/fiber @react-three/drei gsap @gsap/react lenis
npm install -D @types/three vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event
```

Add scripts to `package.json`:
```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    "test": "vitest run",
    "test:watch": "vitest"
  }
}
```

- [ ] **Step 2: Configure `next.config.ts` and `vitest.config.ts`**

`next.config.ts`:
```ts
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: ['three'],
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
```

`vitest.config.ts`:
```ts
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'node:path';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./tests/setup.ts'],
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
});
```

`tests/setup.ts`:
```ts
import '@testing-library/jest-dom/vitest';

Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  }),
});
```

- [ ] **Step 3: Create shared TypeScript contracts in `src/types/showcase.ts`**

```ts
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
```

- [ ] **Step 4: Write `src/app/globals.css` with verified DESIGN.md tokens, focus rings, and reduced-motion rules**

```css
@import "tailwindcss";

:root {
  --color-coke-red: #F40009;
  --color-crimson-deep: #C40008;
  --color-crimson-ink: #B80007;
  --color-paper: #FAF7F2;
  --color-white: #FFFFFF;
  --color-obsidian: #0B0B0D;
  --color-ink: #111111;
  --color-slate: #4E4943;
  --color-neutral-600: #525252;
  --color-silver-ash: #D0CEC9;
  --color-red-bright: #FF545A;
}

html {
  scroll-padding-top: 4.5rem;
  background-color: var(--color-coke-red);
  color: var(--color-ink);
  overflow-x: clip;
}

body {
  font-family: var(--font-sans), system-ui, sans-serif;
  overflow-x: clip;
  -webkit-font-smoothing: antialiased;
}

h1, h2, h3, .font-display {
  font-family: var(--font-display), system-ui, sans-serif;
}

.font-editorial {
  font-family: var(--font-serif), Georgia, serif;
}

:focus-visible {
  outline: 3px solid var(--color-ink);
  outline-offset: 3px;
}

[data-surface="dark"] :focus-visible,
[data-surface="crimson"] :focus-visible {
  outline: 3px solid var(--color-white);
  outline-offset: 3px;
}

.skip-link {
  position: fixed;
  top: -100%;
  left: 1rem;
  z-index: 100;
  padding: 0.75rem 1.25rem;
  background: var(--color-ink);
  color: var(--color-white);
  font-weight: 600;
  border-radius: 6px;
}

.skip-link:focus {
  top: 1rem;
}

@media (prefers-reduced-motion: reduce) {
  html {
    scroll-behavior: auto;
  }
}
```

- [ ] **Step 5: Write `src/app/layout.tsx` loading `Archivo`, `Plus Jakarta Sans`, and `Newsreader`**

```tsx
import type { Metadata } from 'next';
import { Archivo, Newsreader, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';

const archivo = Archivo({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  variable: '--font-display',
  display: 'swap',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

const newsreader = Newsreader({
  subsets: ['latin'],
  weight: ['400', '500'],
  style: ['normal', 'italic'],
  variable: '--font-serif',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Coca-Cola 355 mL | 3D Editorial Product Showcase',
  description:
    'Interactive 3D scroll showcase exploring the 355 mL Coca-Cola Original Taste and Zero Sugar aluminum can.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${archivo.variable} ${plusJakarta.variable} ${newsreader.variable}`}
    >
      <body>
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}
```

- [ ] **Step 6: Verify TypeScript compiles cleanly and commit**

Run: `npx tsc --noEmit`  
Expected: PASS (0 errors).

```bash
git add package.json package-lock.json next.config.ts tsconfig.json postcss.config.mjs vitest.config.ts tests/setup.ts src/app/globals.css src/app/layout.tsx src/types/showcase.ts
git commit -m "chore: scaffold Next.js 3D showcase foundation, tokens, and Vitest"
```

---

### Task 2: Verified Coca-Cola Brand Data & Reduced Motion Helper (TDD)

**Files:**
- Create: `src/lib/brandData.ts`
- Create: `src/lib/reducedMotion.ts`
- Test: `tests/brandData.test.ts`

**Interfaces:**
- Consumes: `src/types/showcase.ts` (`CameraPreset`, `NutritionRow`, `HeritageMilestone`, `CanAssetConfig`).
- Produces: `CAN_SPECS`, `NUTRITION_ROWS`, `HERITAGE_MILESTONES`, `CAMERA_PRESETS`, `NAV_LINKS`, `DEFAULT_ASSET_CONFIG`, `prefersReducedMotion()`, `subscribeReducedMotion()`.

- [ ] **Step 1: Write the failing test in `tests/brandData.test.ts`**

```ts
import { describe, expect, it } from 'vitest';
import {
  CAMERA_PRESETS,
  CAN_SPECS,
  HERITAGE_MILESTONES,
  NAV_LINKS,
  NUTRITION_ROWS,
} from '@/lib/brandData';

describe('brandData verification', () => {
  it('contains exact verified 355ml nutrition comparison values', () => {
    const calories = NUTRITION_ROWS.find((r) => r.label === 'Calories');
    const sugars = NUTRITION_ROWS.find((r) => r.label === 'Total Sugars');
    expect(calories).toEqual({
      label: 'Calories',
      original: '140 kcal',
      zero: '0 kcal',
      highlightZero: true,
    });
    expect(sugars?.original).toBe('39 g');
    expect(sugars?.zero).toBe('0 g');
  });

  it('matches official 211 body and 202 end aluminum can dimensions', () => {
    expect(CAN_SPECS.volumeMl).toBe(355);
    expect(CAN_SPECS.bodyDiameterMm).toBe(66);
    expect(CAN_SPECS.heightMm).toBe(122);
    expect(CAN_SPECS.endDiameterMm).toBe(53);
  });

  it('contains zero em dashes across all user-facing copy strings (R-02)', () => {
    const serialized = JSON.stringify({
      CAN_SPECS,
      NUTRITION_ROWS,
      HERITAGE_MILESTONES,
      CAMERA_PRESETS,
      NAV_LINKS,
    });
    expect(serialized).not.toContain('\u2014');
    expect(serialized).not.toContain(' -- ');
  });

  it('defines four valid camera presets and real section anchor links', () => {
    expect(CAMERA_PRESETS.map((p) => p.id)).toEqual([
      'front',
      'crown',
      'ribbon',
      'profile',
    ]);
    for (const link of NAV_LINKS) {
      expect(link.href.startsWith('#')).toBe(true);
    }
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- tests/brandData.test.ts`  
Expected: FAIL because `@/lib/brandData` does not exist yet.

- [ ] **Step 3: Implement `src/lib/brandData.ts` and `src/lib/reducedMotion.ts`**

`src/lib/brandData.ts`:
```ts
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
```

`src/lib/reducedMotion.ts`:
```ts
export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function subscribeReducedMotion(onChange: (reduced: boolean) => void): () => void {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return () => {};
  }
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  const listener = (event: MediaQueryListEvent) => onChange(event.matches);
  mq.addEventListener('change', listener);
  return () => mq.removeEventListener('change', listener);
}
```

- [ ] **Step 4: Run test to verify it passes and commit**

Run: `npm test -- tests/brandData.test.ts`  
Expected: PASS.

```bash
git add src/lib/brandData.ts src/lib/reducedMotion.ts tests/brandData.test.ts
git commit -m "feat: add verified Coca-Cola brand data and reduced motion helpers"
```

---

### Task 3: Procedural 211/202 Aluminum Can Geometry Builder (TDD)

**Files:**
- Create: `src/lib/canGeometry.ts`
- Test: `tests/canGeometry.test.ts`

**Interfaces:**
- Consumes: `three`.
- Produces: `CAN_DIMENSIONS`, `createCanBodyGeometry()`, `createCanMetalShellGeometry()`, `createCanLidGeometry()`, `createPullTabGeometry()`, `generateDropletTransforms(count, seed)`.

- [ ] **Step 1: Write the failing test in `tests/canGeometry.test.ts`**

```ts
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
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

    body.dispose();
    shell.dispose();
  });

  it('produces valid non-empty lid and pull-tab geometries with normals', () => {
    const lid = createCanLidGeometry();
    const tab = createPullTabGeometry();
    expect(lid.attributes.position.count).toBeGreaterThan(30);
    expect(tab.attributes.position.count).toBeGreaterThan(30);
    expect(tab.attributes.normal).toBeDefined();
    lid.dispose();
    tab.dispose();
  });

  it('generates deterministic condensation droplet matrices hugging the cylinder radius', () => {
    const a = generateDropletTransforms(40, 1886);
    const b = generateDropletTransforms(40, 1886);
    expect(a).toHaveLength(40);
    expect(a[0].position).toEqual(b[0].position);

    for (const drop of a) {
      const radialDist = Math.hypot(drop.position[0], drop.position[2]);
      expect(radialDist).toBeGreaterThanOrEqual(CAN_DIMENSIONS.bodyRadius - 0.005);
      expect(radialDist).toBeLessThanOrEqual(CAN_DIMENSIONS.bodyRadius + 0.02);
      expect(drop.position[1]).toBeGreaterThanOrEqual(CAN_DIMENSIONS.labelMinY);
      expect(drop.position[1]).toBeLessThanOrEqual(CAN_DIMENSIONS.labelMaxY);
    }
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- tests/canGeometry.test.ts`  
Expected: FAIL because `@/lib/canGeometry` does not exist.

- [ ] **Step 3: Implement `src/lib/canGeometry.ts`**

Build exact normalized 211/202 profiles (`1 unit = 50 mm`):
- `CAN_DIMENSIONS`: `totalHeight: 2.44`, `bodyRadius: 0.66`, `neckRadius: 0.53`, `rimOuterRadius: 0.555`, `labelMinY: -0.96`, `labelMaxY: 0.90`.
- `createCanBodyGeometry()`: Open-ended `THREE.CylinderGeometry(0.66, 0.66, 1.86, 72, 1, true)` centered at `y = -0.03`, with clean cylindrical UVs (`u` wrapping 0..1 around circumference, `v` 0..1 bottom to top) so the 2048x1024 label wraps seamlessly.
- `createCanMetalShellGeometry()`: Two smooth `LatheGeometry` (or combined top taper + rolled rim + bottom taper + concave base chime) matching exact 122mm height (`-1.22` to `+1.22`), smooth normals computed via `computeVertexNormals()`.
- `createCanLidGeometry()`: Recessed aluminum top plate with concentric score-bead detail sitting inside the `0.53` necked-in rim at `y = 1.155`.
- `createPullTabGeometry()`: Rounded rectangular `THREE.Shape` with oval finger-ring cutout hole extruded to `depth: 0.024` with subtle bevel (`bevelThickness: 0.008`, `bevelSize: 0.008`, `bevelSegments: 3`), centered and rotated to lie flat on the lid.
- `generateDropletTransforms(count, seed)`: Deterministic Mulberry32 PRNG producing `{ position: [number, number, number]; rotation: [number, number, number]; scale: [number, number, number] }[]` evenly distributed across the label cylinder with slight size variation (`0.007` to `0.022`) flattened outward along the surface normal.

- [ ] **Step 4: Run test to verify it passes and commit**

Run: `npm test -- tests/canGeometry.test.ts`  
Expected: PASS.

```bash
git add src/lib/canGeometry.ts tests/canGeometry.test.ts
git commit -m "feat: add procedural 211/202 Coca-Cola can geometry and droplet generator"
```

---

### Task 4: High-Resolution Procedural Label Texture Generator (`canTexture.ts`)

**Files:**
- Create: `src/lib/canTexture.ts`

**Interfaces:**
- Consumes: `three`, `src/types/showcase.ts` (`CanVariant`).
- Produces: `createCanLabelTexture(variant: CanVariant): THREE.CanvasTexture`, `createBrushedMetalRoughnessMap(): THREE.CanvasTexture`.

- [ ] **Step 1: Implement `src/lib/canTexture.ts`**

Details:
- Canvas dimensions `2048 x 1024` (seamless horizontal wrap).
- Set `texture.colorSpace = THREE.SRGBColorSpace`, `texture.anisotropy = 8`, `texture.wrapS = THREE.RepeatWrapping`, `texture.wrapT = THREE.ClampToEdgeWrapping`.
- Draw subtle metallic brushed grain horizontally across the lacquer base (`#F40009` for both Original Taste and the 2025 harmonized Zero Sugar masterbrand body, with subtle crimson depth gradient near top and bottom seams).
- **Dynamic Ribbon:** Draw a continuous multi-harmonic Bezier wave ribbon wrapping smoothly from `x = 0` to `x = 2048` (matching start/end `y` and slope so there is zero visible seam!):
  - `original`: crisp white (`#FFFFFF`) sweeping Dynamic Ribbon with fine metallic silver accent stroke.
  - `zero`: bold obsidian (`#0B0B0D`) upper collar band + prominent sweeping obsidian Dynamic Ribbon with crisp white highlight edge.
- **Wordmark & Variant Typography (rendered twice, at `x = 512` front and `x = 1536` back):**
  - Clean calligraphic script rendering `"Coca-Cola"` (using italic serif/calligraphic styling + flowing underline flourish connecting cleanly toward the ribbon) in crisp white (`#FFFFFF`).
  - `original`: clean tracked `"ORIGINAL TASTE"` underneath + `"355 mL • 12 FL OZ"` (use clean space separator `"355 mL  |  12 FL OZ"` without generic middle-dot slop) at the bottom band.
  - `zero`: prominent refined serif `"Zero Sugar"` in high-contrast white/obsidian contrast matching Coca-Cola's 2025 visual identity + `"355 mL  |  12 FL OZ"`.
- **Side Nutrition Panel (rendered cleanly at `x = 1024` between front and back faces):**
  - Minimalist authentic nutrition callout box matching verified `140 kcal / 39 g sugars` (Original) or `0 kcal / 0 g sugars` (Zero Sugar) so rotating the can in Act 2 or Act 4 reveals authentic wrap-around detail.
- **`createBrushedMetalRoughnessMap()`:** Scalar `512 x 512` linear texture (no sRGB) with horizontal hairline streaks (`roughness` band `0.16` to `0.26`) for realistic brushed aluminum reflections on the neck, rim, and lid.

- [ ] **Step 2: Verify TypeScript compilation and commit**

Run: `npx tsc --noEmit`  
Expected: PASS.

```bash
git add src/lib/canTexture.ts
git commit -m "feat: add procedural 2048x1024 sRGB label textures and brushed metal map"
```

---

### Task 5: 3D Studio Scene, Procedural Can Component, Frost Layer, and WebGL Error Fallback

**Files:**
- Create: `src/components/scene/CondensationLayer.tsx`
- Create: `src/components/scene/CocaColaCan.tsx`
- Create: `src/components/scene/StudioLighting.tsx`
- Create: `src/components/scene/CanFallbackVisual.tsx`
- Create: `src/components/scene/SceneErrorBoundary.tsx`
- Create: `src/components/scene/CanStage.tsx`

**Interfaces:**
- Consumes: `src/lib/canGeometry.ts`, `src/lib/canTexture.ts`, `src/lib/choreography.ts`, `src/lib/scrollStore.ts`, `src/lib/reducedMotion.ts`, `src/types/showcase.ts`.
- Produces: `<CanStage variant={CanVariant} frosted={boolean} assetConfig?={CanAssetConfig} />`, `<SceneErrorBoundary>`, `<CanFallbackVisual>`.

- [ ] **Step 1: Build `CondensationLayer.tsx`**
  - Renders an `<instancedMesh args={[sphereGeo, dropletMat, 180]}>` using `generateDropletTransforms(180, 1886)`.
  - Smoothly lerps droplet scale multiplier between `1.0` (when `frosted === true`) and `0.0001` (when `frosted === false`, hiding cleanly without remounting geometry).
  - Properly disposes `sphereGeo` and `dropletMat` on unmount.

- [ ] **Step 2: Build `CocaColaCan.tsx`**
  - Memoizes geometries (`createCanBodyGeometry`, `createCanMetalShellGeometry`, `createCanLidGeometry`, `createPullTabGeometry`), textures (`original`, `zero`, plus optional `assetConfig?.labelTextureUrl` override via `THREE.TextureLoader`), and brushed metal roughness map; disposes all textures and geometries in cleanup `useEffect`.
  - Reads `scrollStore` inside `useFrame((state, delta) => { ... })`:
    - Computes target pose via `getResponsivePose(scrollStore.progress, viewportTier)` or active `CAMERA_PRESETS` override when `scrollStore.activePreset !== null`.
    - Adds `scrollStore.manualYawOffset` and `scrollStore.manualPitchOffset`.
    - Adds sinusoidal idle levitation (`Math.sin(t * 1.55) * 0.055`) and subtle scroll-velocity banking (`THREE.MathUtils.clamp(scrollStore.velocity * 0.0035, -0.2, 0.2)`), both bypassed when `reducedMotion` is true.
    - Frame-rate-independent damping (`1 - Math.exp(-8 * Math.min(delta, 0.05))`) so motion feels weighted and silky at 60Hz, 120Hz, and 144Hz.
  - Supports pointer drag directly on the canvas group when `scrollStore.labInteractive === true` (Act 4), updating `manualYawOffset` and clamped `manualPitchOffset` (`-0.85` to `+0.95` rad).

- [ ] **Step 3: Build `StudioLighting.tsx`**
  - Uses `@react-three/drei` `<Environment resolution={256} frames={1}>` containing 4 softbox `<Lightformer>` studio strips (vertical key softbox, rim highlight strip, top crown ring, warm paper bounce) so metallic aluminum and clearcoat red look photographically real with zero external HDRI fetches.
  - Directional key light (`intensity={2.4}`) + rim light (`intensity={1.6}`) that smoothly tint/shift intensity inside `useFrame` based on the current pose's `lightMood` (`crimson`, `paper`, `obsidian`, `studio`).
  - Soft `<ContactShadows>` floating subtly beneath the can for spatial grounding when in Act 4 (Studio Lab).

- [ ] **Step 4: Build `CanFallbackVisual.tsx` and `SceneErrorBoundary.tsx` (R-27)**
  - `CanFallbackVisual`: High-craft editorial SVG illustration of the 355ml Coca-Cola aluminum can that dynamically reflects `variant` (`original` vs `zero`) and `frosted` droplets, with accessible `role="img"` and descriptive `aria-label`.
  - `SceneErrorBoundary`: React class ErrorBoundary catching WebGL context creation errors or runtime Canvas exceptions, plus a pre-mount WebGL capability probe (`canvas.getContext('webgl2') || canvas.getContext('webgl')`), rendering `CanFallbackVisual` with an explicit status message ("Interactive 3D view unavailable on this device. Showing static studio preview.") and a "Retry 3D View" button.

- [ ] **Step 5: Build `CanStage.tsx`**
  - Fixed full-viewport wrapper (`fixed inset-0 pointer-events-none z-20`, switching to `pointer-events-auto cursor-grab active:cursor-grabbing` only over the centered interaction zone when Act 4 is active so page scrolling is never blocked in Acts 1, 2, 3, and 5!).
  - Accessible loading overlay (`role="status" aria-live="polite"`) showing "Preparing 3D studio..." until the first frame renders (`onCreated` + `requestAnimationFrame` callback clears it smoothly).
  - `<Canvas dpr={[1, 2]} shadows="percentage" gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }} camera={{ position: [0, 0, 5.4], fov: 36 }}>`.

- [ ] **Step 6: Verify TypeScript compiles cleanly and commit**

Run: `npx tsc --noEmit`  
Expected: PASS.

```bash
git add src/components/scene/
git commit -m "feat: implement procedural 3D Coca-Cola can stage, studio lighting, frost layer, and fallback"
```

---

### Task 6: Five-Act Pose Choreography Math & Unified Lenis + GSAP ScrollController (TDD)

**Files:**
- Create: `src/lib/choreography.ts`
- Create: `src/lib/scrollStore.ts`
- Create: `src/components/layout/ScrollController.tsx`
- Test: `tests/choreography.test.ts`

**Interfaces:**
- Consumes: `src/types/showcase.ts`, `src/lib/brandData.ts`, `src/lib/reducedMotion.ts`, `gsap`, `gsap/ScrollTrigger`, `lenis`.
- Produces: `ACT_KEYFRAMES`, `getViewportTier(width)`, `getResponsivePose(progress, tier)`, `getActiveActForProgress(progress)`, `scrollStore`, `resetManualOrbit()`, `nudgeManualYaw(deltaRad)`, `setCameraPreset(presetId)`, `scrollToSection(selector)`, `<ScrollController onActChange? />`.

- [ ] **Step 1: Write the failing test in `tests/choreography.test.ts`**

```ts
import { describe, expect, it } from 'vitest';
import {
  getActiveActForProgress,
  getResponsivePose,
  getViewportTier,
} from '@/lib/choreography';

describe('choreography pose interpolation', () => {
  it('classifies responsive viewport tiers cleanly', () => {
    expect(getViewportTier(375)).toBe('mobile');
    expect(getViewportTier(768)).toBe('tablet');
    expect(getViewportTier(1440)).toBe('desktop');
  });

  it('clamps out-of-range scroll progress safely', () => {
    const start = getResponsivePose(-0.5, 'desktop');
    const zero = getResponsivePose(0, 'desktop');
    const over = getResponsivePose(1.5, 'desktop');
    const one = getResponsivePose(1, 'desktop');
    expect(start).toEqual(zero);
    expect(over).toEqual(one);
  });

  it('keeps can centered horizontally on mobile across all five acts', () => {
    for (const p of [0, 0.28, 0.55, 0.8, 1]) {
      const pose = getResponsivePose(p, 'mobile');
      expect(pose.position[0]).toBe(0);
      expect(pose.scale).toBeLessThan(0.95);
    }
  });

  it('alternates horizontal corridors on desktop between Hero, Craft, Zero Sugar, and Lab', () => {
    const hero = getResponsivePose(0, 'desktop');
    const craft = getResponsivePose(0.28, 'desktop');
    const zero = getResponsivePose(0.55, 'desktop');
    const lab = getResponsivePose(0.8, 'desktop');

    expect(hero.position[0]).toBeGreaterThan(0.8);
    expect(craft.position[0]).toBeLessThan(-0.8);
    expect(zero.position[0]).toBeGreaterThan(0.8);
    expect(Math.abs(lab.position[0])).toBeLessThan(0.05);
  });

  it('maps scroll progress cleanly to all five act IDs', () => {
    expect(getActiveActForProgress(0.02)).toBe('hero');
    expect(getActiveActForProgress(0.3)).toBe('craft');
    expect(getActiveActForProgress(0.56)).toBe('zero-sugar');
    expect(getActiveActForProgress(0.8)).toBe('studio-lab');
    expect(getActiveActForProgress(0.98)).toBe('closing');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- tests/choreography.test.ts`  
Expected: FAIL because `@/lib/choreography` does not exist yet.

- [ ] **Step 3: Implement `src/lib/choreography.ts`, `src/lib/scrollStore.ts`, and `src/components/layout/ScrollController.tsx`**

- `choreography.ts`: Pure piecewise cubic-eased (`smoothstep`) interpolation across the 5 keyframes (`0.00`, `0.28`, `0.55`, `0.80`, `1.00`), plus `getViewportTier(width)` (`< 640` mobile, `< 1024` tablet, else desktop) and `getResponsivePose(progress, tier)`.
- `scrollStore.ts`: Plain mutable singleton `scrollStore: ScrollState`, plus helper mutators `nudgeManualYaw(deltaRad)`, `setCameraPreset(presetId)`, `resetManualOrbit()`, and `registerLenis(instance)` / `scrollToSection(href)` (falls back gracefully to `document.querySelector(href)?.scrollIntoView()` when Lenis is inactive or reduced motion is enabled).
- `ScrollController.tsx`: Client component using `@gsap/react` (`useGSAP`) and `gsap.registerPlugin(ScrollTrigger)`. Initializes `Lenis({ lerp: 0.09, smoothWheel: true })` ONLY when `!prefersReducedMotion()`. Binds `lenis.on('scroll', ScrollTrigger.update)` and `gsap.ticker.add(raf)` with `gsap.ticker.lagSmoothing(0)`. Creates a root `ScrollTrigger` over `document.documentElement` (`start: 'top top'`, `end: 'bottom bottom'`, `scrub: true`) that writes `scrollStore.progress`, damped `scrollStore.velocity`, `scrollStore.activeAct`, and `scrollStore.labInteractive = activeAct === 'studio-lab'`, calling `onActChange(nextAct)` ONLY when the discrete act string actually changes. Cleans up Lenis, ticker listener, and GSAP context on unmount.

- [ ] **Step 4: Run test to verify it passes and commit**

Run: `npm test -- tests/choreography.test.ts`  
Expected: PASS.

```bash
git add src/lib/choreography.ts src/lib/scrollStore.ts src/components/layout/ScrollController.tsx tests/choreography.test.ts
git commit -m "feat: add 5-act 3D pose choreography and Lenis+GSAP ScrollTrigger controller"
```

---

### Task 7: Sticky Accessible Site Header & Mobile Drawer (`SiteHeader.tsx`)

**Files:**
- Create: `src/components/layout/SiteHeader.tsx`

**Interfaces:**
- Consumes: `src/lib/brandData.ts` (`NAV_LINKS`), `src/lib/scrollStore.ts` (`scrollToSection`), `src/types/showcase.ts` (`ActId`, `CanVariant`).
- Produces: `<SiteHeader variant={CanVariant} onVariantChange={(v) => void} activeAct={ActId} />`.

- [ ] **Step 1: Implement `src/components/layout/SiteHeader.tsx`**

Requirements:
- Compact `56px` sticky top bar (`fixed top-0 inset-x-0 z-40`), solid high-contrast background adapting cleanly to the current act (`#C40008` on `hero`/`closing`, `#FAF7F2` with `#111111` bottom hairline on `craft`, `#0B0B0D` on `zero-sugar`, `#FFFFFF` on `studio-lab`) with zero gratuitous glassmorphism blur.
- Left: Brand text button (`Coca-Cola 355`) scrolling to `#hero`.
- Center (desktop `>= 768px`): Exact 3 anchor links from `NAV_LINKS` (`Craft`, `Zero Sugar`, `360 Lab`) with active underline indicator matching `activeAct`.
- Right: Segmented variant control (`Original` / `Zero Sugar`, `role="group" aria-label="Select Coca-Cola variant"`, each button >= `44px` height on touch) + on `< 768px`, a clearly labeled `Menu` toggle button (`aria-expanded`, `aria-controls="mobile-nav-drawer"`, `>= 44px x 44px`).
- Mobile drawer: Full-width accessible dropdown listing the 3 section links + variant selector; closes on `Escape`, link click, or close button click, returning focus to the `Menu` button.

- [ ] **Step 2: Verify TypeScript compiles cleanly and commit**

Run: `npx tsc --noEmit`  
Expected: PASS.

```bash
git add src/components/layout/SiteHeader.tsx
git commit -m "feat: build accessible sticky header with variant switcher and mobile drawer"
```

---

### Task 8: Five Asymmetric Editorial Acts (`HeroAct`, `CraftAct`, `ZeroSugarAct`, `StudioLabAct`, `ClosingAct`)

**Files:**
- Create: `src/components/sections/HeroAct.tsx`
- Create: `src/components/sections/CraftAct.tsx`
- Create: `src/components/sections/ZeroSugarAct.tsx`
- Create: `src/components/sections/StudioLabAct.tsx`
- Create: `src/components/sections/ClosingAct.tsx`

**Interfaces:**
- Consumes: `src/lib/brandData.ts`, `src/lib/scrollStore.ts`, `src/types/showcase.ts`.
- Produces: All 5 editorial section components with semantic `<section id="...">`, verified WCAG AA contrast, zero em dashes, and dedicated mobile top stage spacing (`pt-[44dvh] md:pt-0`) so copy never collides with the levitating 3D can.

- [ ] **Step 1: Build `HeroAct.tsx` (`#hero`, Act 1, Coca-Cola Red `#F40009` + `#C40008` lower panel)**
  - Large display headline (`clamp(3.25rem, 8.5vw, 7.75rem)`, white on `#F40009`, `4.33:1` large-text PASS) switching cleanly between `"Original Taste."` and `"Zero Sugar."`.
  - Supporting copy and interactive CTAs sit inside a crisp `#C40008` / `#111111` surface container (`6.27:1` / `18.88:1` normal-text PASS):
    - Specific CTA 1: `"Inspect in 360 Lab"` (scrolls to `#studio-lab`)
    - Specific CTA 2: `"Switch to Zero Sugar"` / `"Switch to Original Taste"` (toggles live 3D can variant immediately)
  - Subtle Dynamic Ribbon vector divider SVG at the bottom edge transitioning cleanly into Warm Paper `#FAF7F2`.

- [ ] **Step 2: Build `CraftAct.tsx` (`#craft`, Act 2, Warm Paper `#FAF7F2`, Right Editorial Corridor on Desktop)**
  - Desktop places editorial content in the right 50% corridor (`lg:ml-auto lg:w-[48%]`) while the 3D can hovers left showing its necked-in 202 rim and pull-tab.
  - Asymmetric composition:
    - Large display heading `"Engineered in 211 / 202 Aluminum."` (`#111111` on `#FAF7F2`, `17.67:1`).
    - Compact architectural spec strip (horizontal ruled specs, NOT identical icon cards): `66 mm body`, `122 mm height`, `53 mm necked-in end`, `355 mL volume`.
    - Vertical heritage ledger (`1886`, `1915`, `1969`) set with `Newsreader` serif years (`#B80007`, `6.46:1`) and concise verified descriptions (`#4E4943`, `8.33:1`).

- [ ] **Step 3: Build `ZeroSugarAct.tsx` (`#zero-sugar`, Act 3, Deep Obsidian `#0B0B0D`, Left Editorial Corridor on Desktop)**
  - Desktop places editorial content in the left 50% corridor (`lg:w-[48%]`) while the 3D can sweeps across the right corridor.
  - Display heading paired with `Newsreader` italic serif: `"Same Icon. Zero Sugar."` (`#FFFFFF` on `#0B0B0D`, `19.66:1`).
  - Interactive controls right above the comparison table:
    - Live variant toggle (`Original Taste` / `Zero Sugar`) highlighting the active column with high-contrast `#FF545A` accent (`6.24:1`) plus text indicator `(Active)` so state is never color-only!
    - Interactive `"Chilled Condensation: On / Off"` toggle (`aria-pressed`) controlling the 3D droplet layer.
  - Semantic `<table>` comparing all 8 verified 355ml nutrition rows (`NUTRITION_ROWS`) cleanly responsive with horizontal safety on narrow phones.

- [ ] **Step 4: Build `StudioLabAct.tsx` (`#studio-lab`, Act 4, Pure White `#FFFFFF`, Centered Interactive Stage)**
  - Clean centered header `"360 Studio Inspection."` (`#111111` on `#FFFFFF`, `18.88:1`) with brief usage instruction (`"Drag the can directly or use the camera controls below."`).
  - Dedicated transparent central 3D viewing window (`min-h-[48dvh] md:min-h-[54dvh]`) so the centered can is completely unobstructed.
  - Accessible control dock underneath (`relative z-30`):
    - Four camera preset buttons (`Front Label`, `Pull-Tab Crown`, `Dynamic Ribbon`, `Rim Profile`) using `CAMERA_PRESETS`, updating `setCameraPreset` and displaying the active preset's one-line description in an `aria-live="polite"` status caption.
    - Keyboard rotation & surface controls: `Rotate Left` (`nudgeManualYaw(-Math.PI / 4)`), `Rotate Right` (`nudgeManualYaw(Math.PI / 4)`), `Reset View` (`resetManualOrbit()`), and `Frost: On / Off`. Every button >= `44px` height, clearly spaced (`gap-2.5`).

- [ ] **Step 5: Build `ClosingAct.tsx` (`#closing`, Act 5, Deep Crimson `#C40008` + Coca-Cola Red `#F40009` band & Honest Footer)**
  - Editorial closing statement `"355 Milliliters of Industrial Craft."` with two real action buttons: `"Inspect in 360 Lab"` (`#studio-lab`) and `"Return to Top"` (`#hero`).
  - Clean two-part editorial footer (no generic 4-column SaaS template footer, R-05):
    - Real page anchors (`Hero`, `Craft`, `Zero Sugar`, `360 Lab`) + current variant indicator.
    - Explicit independent showcase notice: `"Independent frontend 3D design showcase. Not affiliated with, endorsed by, or sponsored by The Coca-Cola Company."`

- [ ] **Step 6: Verify TypeScript compiles cleanly and commit**

Run: `npx tsc --noEmit`  
Expected: PASS.

```bash
git add src/components/sections/
git commit -m "feat: implement five asymmetric editorial acts with verified specs and controls"
```

---

### Task 9: Root Page Composition & Comprehensive Interaction + Accessibility Test Suite (TDD)

**Files:**
- Create: `src/app/page.tsx`
- Create: `tests/interaction.test.tsx`
- Create: `tests/accessibility.test.tsx`

**Interfaces:**
- Consumes: `SiteHeader`, `ScrollController`, `CanStage`, `HeroAct`, `CraftAct`, `ZeroSugarAct`, `StudioLabAct`, `ClosingAct`, `scrollStore`.
- Produces: Complete integrated single-page application in `src/app/page.tsx` and automated test suite covering state switches, keyboard controls, WebGL fallback, and antislop hard gates.

- [ ] **Step 1: Write `src/app/page.tsx`**

Composes:
- Client root shell holding `variant: CanVariant` (default `'original'`), `frosted: boolean` (default `true`), `activeAct: ActId` (default `'hero'`), and `activePreset: CameraPresetId | null` (default `null`).
- Renders `<ScrollController onActChange={setActiveAct} />`, `<SiteHeader />`, dynamic/client `<CanStage />` (wrapped in `<SceneErrorBoundary>`), and `<main id="main-content">` containing all 5 acts in order (`HeroAct`, `CraftAct`, `ZeroSugarAct`, `StudioLabAct`, `ClosingAct`).

- [ ] **Step 2: Write `tests/interaction.test.tsx`**

Tests:
1. Clicking `"Zero Sugar"` in the header or Hero switches the active variant state across Hero, ZeroSugarAct active column indicator, and ClosingAct.
2. Clicking `"Chilled Condensation"` toggles `aria-pressed` cleanly in both Act 3 and Act 4.
3. Clicking camera preset `"Pull-Tab Crown"` updates `scrollStore.activePreset` to `'crown'` and renders the preset description in the live status caption.
4. Clicking `"Rotate Right"` increases `scrollStore.manualYawOffset`, and clicking `"Reset View"` resets `manualYawOffset`, `manualPitchOffset`, and `activePreset`.

- [ ] **Step 3: Write `tests/accessibility.test.tsx`**

Tests:
1. `<CanStage>` gracefully renders `<CanFallbackVisual>` with visible fallback notice when WebGL context is unavailable (`jsdom` returns `null` from `getContext('webgl2')` by default, verifying R-27!).
2. Mobile menu button opens the drawer on click, sets `aria-expanded="true"`, and closes cleanly when `Escape` is pressed (R-32).
3. Every navbar link `href` matches an actual element ID present in the rendered DOM (R-24).
4. Zero em dashes (`\u2014`) exist anywhere in the rendered page's `textContent` (R-02).

- [ ] **Step 4: Run full Vitest suite, type check, lint, and production build**

Run:
```bash
npm test
npx tsc --noEmit
npm run lint
npm run build
```
Expected: All tests PASS, zero TypeScript errors, zero lint errors, clean production Next.js build.

- [ ] **Step 5: Commit integrated app and tests**

```bash
git add src/app/page.tsx tests/interaction.test.tsx tests/accessibility.test.tsx
git commit -m "feat: integrate Coca-Cola 3D scroll showcase and add interaction and accessibility tests"
```

---

### Task 10: Live Browser Verification & Mandatory Antislop Delivery Gate Audit

**Files:**
- Verify only (fix any defects discovered in source; zero external CSS patch scripts per R-33).

- [ ] **Step 1: Start production preview server locally**

Run: `npm run start` (or `npm run dev` on port `3000`).

- [ ] **Step 2: Verify visually and interactively across all 3 breakpoints (`1440x900`, `768x1024`, `375x812`)**
  - Confirm 3D Coca-Cola aluminum can renders crisp `#F40009` clearcoat lacquer, sweeping Dynamic Ribbon, necked-in 202 rim, pull-tab, and condensation droplets with zero console errors.
  - Scroll slowly through all 5 acts (`Hero` -> `Craft` -> `Zero Sugar` -> `360 Lab` -> `Closing`) and verify smooth levitation, tilt, corridor shifts, and zero text overlap or clipping.
  - Click through every single interactive control and record concrete evidence:
    - Header links (`Craft`, `Zero Sugar`, `360 Lab`) -> scroll to target section
    - Variant switcher (`Original Taste` / `Zero Sugar`) -> live 3D texture + nutrition table highlight update
    - Chilled Frost toggle -> live 3D droplets appear/disappear
    - 360 Studio Lab presets (`Front Label`, `Pull-Tab Crown`, `Dynamic Ribbon`, `Rim Profile`) -> camera pose shifts smoothly
    - Keyboard rotation buttons (`Rotate Left`, `Rotate Right`, `Reset View`) + drag-to-orbit -> can rotates cleanly
    - Mobile `Menu` button -> opens drawer, `Escape` closes it
    - Closing CTAs (`Inspect in 360 Lab`, `Return to Top`) -> scroll accurately
  - Check horizontal overflow (`document.documentElement.scrollWidth <= window.innerWidth`) at `1440px`, `768px`, and `375px`.
  - Sweep keyboard `Tab` / `Shift+Tab` to confirm visible `:focus-visible` outlines on every surface.

- [ ] **Step 3: Output the Mandatory Antislop Delivery Gate PASS/FAIL Report**
  - Block 1: Hard Gate (R-02, R-03, R-17, R-18, R-23 to R-28, R-32 to R-38)
  - Block 2: Purpose-Gate (R-01, R-04, R-06 to R-10, R-12 to R-14, R-19, R-22)
  - Block 3: Liveliness (ENERGY 3 / RHYTHM 3 / MOTION 3, Design Read, focal point, structural whitespace, deliberate accent, Dynamic Ribbon identity motif)
  - Block 4: Craftsmanship & Quality Locks (C-1 to C-5, R-05, R-11, R-15, R-16, R-20, R-21, R-29, R-30, R-31)
  - Plus `antislop-copywriting`, `antislop-human`, and `antislop-layoutmobile` checklists.
  - Zero FAIL items permitted before handoff.
