# Design Specification: Coca-Cola 3D Levitating Scroll Showcase

**Date:** 2026-11-30  
**Status:** Approved for Planning & Swarm Execution  
**Design Direction:** [DESIGN.md](../../../DESIGN.md)

---

## 1. Overview & Goal

Build a production-grade, fully frontend Coca-Cola 3D scroll-driven landing page deployed on Vercel. A photorealistic procedural 355ml (12 fl oz) Coca-Cola aluminum can levitates in a persistent full-viewport WebGL stage, responding smoothly to scroll position and scroll velocity across five distinct editorial chapters. Visitors can switch live between **Coca-Cola Original Taste** and **Coca-Cola Zero Sugar**, toggle chilled condensation droplets, compare verified 355ml nutrition facts, and inspect the can in an interactive 360-degree studio lab via drag or keyboard controls.

---

## 2. Tech Stack & Dependency Constraints

- **Framework:** Next.js 15+ (App Router, static-export/Vercel-ready React 19, TypeScript strict mode)
- **Styling:** Tailwind CSS v4 + CSS custom properties from `DESIGN.md`
- **3D Engine:** `three` + `@react-three/fiber` + `@react-three/drei`
- **Scroll & Motion:** `gsap` + `@gsap/react` (`useGSAP`) + `lenis`
- **Testing:** `vitest` + `@testing-library/react` + `@testing-library/jest-dom` + `jsdom`
- **No external runtime CDN asset dependencies:** Zero remote HDRI fetches, zero external `.glb` fetches required to render. All lighting environments use procedural `<Lightformer>` panels inside `<Environment resolution={256}>`, and all textures are generated client-side on crisp high-resolution HTML5 Canvas (`2048x1024`) with `THREE.SRGBColorSpace`.
- **Optional Drop-In Asset Hook:** Expose `CanAssetConfig` (`modelUrl?: string`, `labelTextureUrl?: Record<CanVariant, string>`) so an official `.glb` model or master SVG/PNG label texture can be swapped in without touching scene choreography.

---

## 3. Global Constraints

1. **Zero em dashes (`—`)** in all user-visible UI copy and labels (antislop R-02).
2. **Verified data only:** Every historical milestone and 355ml nutrition value must match verified public Coca-Cola specifications (R-17, R-36, R-38). No invented metrics, no fake testimonials, no generic FAQ.
3. **WCAG AA contrast enforced everywhere:** Normal text >= `4.5:1`, large text (>= 18px bold / >= 24px regular) and UI boundaries >= `3.0:1` (R-25). Never place normal-sized white text directly on `#F40009`.
4. **Zero React state updates on scroll tick:** Scroll choreography mutates a plain shared object (`scrollStore`) read inside R3F `useFrame`. React state only changes on discrete user actions (variant switch, frost toggle, camera preset, active act indicator change).
5. **Reduced Motion Support:** When `prefers-reduced-motion: reduce` is active, disable Lenis smooth-scroll hijacking, freeze continuous idle levitation amplitude, and snap cleanly between discrete act camera poses.
6. **Three Complete UI States (R-27):**
   - **Loading state:** Accessible studio preloader overlay with visible progress text while the 3D canvas initializes.
   - **Fallback / Error state:** Graceful WebGL error boundary and non-WebGL fallback presenting a clean high-resolution editorial SVG/canvas render of the selected can variant with full variant toggle and nutrition comparison still functional.
   - **Interactive / Empty-query safety:** Every button and navigation link has a real destination or state transition (R-24, R-26).
7. **Three Responsive Breakpoints:** Desktop (`>= 1024px`), Tablet (`640px` to `1023px`), and Mobile (`< 640px`) with >= `44px x 44px` tap targets, zero horizontal overflow, and dedicated upper visual framing on mobile.

---

## 4. Directory & Module Architecture

```text
coca-cola-experiment/
├── DESIGN.md
├── next.config.ts
├── vitest.config.ts
├── src/
│   ├── app/
│   │   ├── layout.tsx                   # Fonts (Archivo, Plus Jakarta Sans, Newsreader), metadata, skip link
│   │   ├── page.tsx                     # Root client shell composition (Header + 3D Stage + 5 Acts + Footer)
│   │   └── globals.css                  # Design tokens, focus rings, reduced-motion, scroll padding
│   ├── lib/
│   │   ├── brandData.ts                 # Verified Coca-Cola 355ml nutrition facts, dimensions, heritage milestones
│   │   ├── choreography.ts              # Pure math: 5-act keyframe pose interpolation & responsive viewport offsets
│   │   ├── canGeometry.ts               # Pure Three.js LatheGeometry 211/202 profile builder + pull-tab geometry
│   │   ├── canTexture.ts                # Procedural 2048x1024 CanvasTexture generator (Original Taste & Zero Sugar)
│   │   ├── scrollStore.ts               # Mutable non-React store bridging Lenis/GSAP ScrollTrigger -> R3F useFrame
│   │   └── reducedMotion.ts             # MatchMedia helper for prefers-reduced-motion
│   ├── components/
│   │   ├── scene/
│   │   │   ├── SceneErrorBoundary.tsx   # React ErrorBoundary + WebGL support detection + accessible fallback
│   │   │   ├── CanStage.tsx             # Fixed full-viewport R3F <Canvas>, <Environment>, studio lights, loader
│   │   │   ├── CocaColaCan.tsx          # Procedural 355ml can mesh (body, neck, rim, lid, pull-tab, frost droplets)
│   │   │   ├── CondensationLayer.tsx    # InstancedMesh chilled water droplets toggled by frost state
│   │   │   ├── StudioLighting.tsx       # Procedural Lightformers + key/rim/fill directional lights adapting to act
│   │   │   └── CanFallbackVisual.tsx    # Crisp SVG fallback when WebGL is unavailable or errors
│   │   ├── layout/
│   │   │   ├── SiteHeader.tsx           # Sticky 56px nav, section anchors, Original/Zero toggle, labeled mobile Menu
│   │   │   └── ScrollController.tsx     # Lenis + GSAP ScrollTrigger unified ticker driving scrollStore
│   │   └── sections/
│   │       ├── HeroAct.tsx              # Act 1: Full-bleed Coca-Cola Red hero + variant switch + scroll cue
│   │       ├── CraftAct.tsx             # Act 2: Warm Paper 211/202 silhouette specs + 1886/1915/1969 lineage
│   │       ├── ZeroSugarAct.tsx         # Act 3: Deep Obsidian Zero Sugar contrast + verified nutrition comparison
│   │       ├── StudioLabAct.tsx         # Act 4: Pure White 360 interactive inspection controls (drag + keyboard)
│   │       └── ClosingAct.tsx           # Act 5: Crimson closing pose + real navigation + concept disclaimer footer
│   └── types/
│       └── showcase.ts                  # Shared TypeScript interfaces for entire app
└── tests/
    ├── choreography.test.ts             # Unit tests for 5-act interpolation, clamping, responsive scaling
    ├── canGeometry.test.ts              # Unit tests for 211/202 lathe profile proportions & vertex integrity
    ├── brandData.test.ts                # Verification of nutrition tables, zero em dashes, required fields
    ├── accessibility.test.tsx           # Component tests: keyboard nav, ARIA states, fallback state, mobile menu
    └── interaction.test.tsx             # Variant switcher, frost toggle, camera presets, scroll store updates
```

---

## 5. Core TypeScript Interfaces (`src/types/showcase.ts`)

```ts
export type CanVariant = 'original' | 'zero';

export type ActId = 'hero' | 'craft' | 'zero-sugar' | 'studio-lab' | 'closing';

export type CameraPresetId = 'front' | 'crown' | 'ribbon' | 'profile';

export type ViewportTier = 'mobile' | 'tablet' | 'desktop';

export interface CanPose {
  position: [number, number, number];
  rotation: [number, number, number];
  scale: number;
  lightMood: 'crimson' | 'paper' | 'obsidian' | 'studio';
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
  progress: number;          // 0.0 to 1.0 overall page scroll
  velocity: number;          // Smoothed scroll velocity for subtle dynamic tilt
  activeAct: ActId;          // Current visible chapter
  labInteractive: boolean;   // True when Act 4 (360 Lab) is in primary view
  manualYawOffset: number;   // Drag or keyboard horizontal rotation offset (radians)
  manualPitchOffset: number; // Drag or keyboard vertical tilt offset (radians, clamped)
  activePreset: CameraPresetId | null;
}

export interface NutritionRow {
  label: string;
  original: string;
  zero: string;
  highlightZero?: boolean;
}
```

---

## 6. 3D Procedural 355ml Aluminum Can Design (`canGeometry.ts` & `canTexture.ts`)

### Physical 211 / 202 Proportions (Normalized to 1 unit = 50 mm)
- **Total Height:** `122 mm` -> `2.44` scene units (`y` from `-1.22` to `+1.22`)
- **Body Radius (211):** `33 mm` -> `0.66` scene units
- **Necked-In Top Rim Radius (202):** `26.5 mm` -> `0.53` scene units
- **Multi-Part Mesh Assembly:**
  1. **Labelled Cylindrical Wall (`LatheGeometry`, 64 radial segments):** Dedicated UV cylinder from `y = -0.96` to `y = +0.92` so the 2048x1024 label canvas maps distortion-free with zero vertical stretching. Material: `MeshPhysicalMaterial` (`metalness: 0.32`, `roughness: 0.24`, `clearcoat: 1.0`, `clearcoatRoughness: 0.12`, `map: labelTexture` in `SRGBColorSpace`).
  2. **Tapered Aluminum Shoulder & Base Dome (`LatheGeometry`, 64 radial segments):** Curved bottom chime + concave base dome + top taper from radius `0.66` down to `0.53`, plus rolled double-seam lip ring. Material: `MeshStandardMaterial` (`color: '#D9DDE2'`, `metalness: 0.92`, `roughness: 0.18`).
  3. **Recessed Lid & Score Seam:** Sunken circular top plate inside the rolled lip with subtle concentric bead ring.
  4. **Pull-Tab & Rivet Assembly:** Extruded/rounded aluminum stay-on tab (`ExtrudeGeometry` with finger loop hole and nose) + center rivet pin positioned authentically off-center toward the score aperture.
  5. **Chilled Condensation Layer (`CondensationLayer.tsx`):** `InstancedMesh` of 180 micro water droplets (`SphereGeometry` flattened along surface normal, `MeshPhysicalMaterial` with `transmission: 0.9`, `roughness: 0.06`, `ior: 1.33`, `clearcoat: 1.0`) distributed along the cylindrical body. Smoothly scales in/out when the user toggles **Chilled Frost** on or off.

### Procedural Label Texture (`2048 x 1024`, `SRGBColorSpace`)
- **Original Taste (`original`):**
  - Rich `#F40009` metallic-lacquer base with subtle brushed aluminum micro-grain underneath.
  - Crisp white sweeping **Dynamic Ribbon** cubic Bezier curve wrapping cleanly around the full 360-degree circumference.
  - Bold white stylized script wordmark on front (`u = 0.25`) and back (`u = 0.75`) faces so the brand reads legibly from both sides during scroll spin.
  - Subtle `ORIGINAL TASTE` and `355 mL (12 FL OZ)` packaging typography at the base band, plus a clean back-side nutrition block.
- **Zero Sugar (`zero`):**
  - Harmonized 2025 masterbrand `#F40009` upper/main body bisected by a bold obsidian `#0B0B0D` **Dynamic Ribbon** and matte obsidian upper collar band.
  - High-contrast white script mark paired with crisp serif `Zero Sugar` lettering directly underneath, matching Coca-Cola's updated global visual identity.

---

## 7. Scroll Choreography & 3D Synchronization (`choreography.ts` & `ScrollController.tsx`)

- **Unified Ticker:** `Lenis` runs inside `gsap.ticker.add((time) => lenis.raf(time * 1000))` with `gsap.ticker.lagSmoothing(0)`. `lenis.on('scroll', ScrollTrigger.update)` keeps ScrollTrigger frame-accurate.
- **Continuous Five-Act Pose Keyframes (Desktop `x`, `y`, `z`, Euler rotations, scale):**
  1. **Act 1 (`0.00` Hero):** `pos [1.35, -0.05, 0]`, `rot [0.08, -0.35, -0.14]`, `scale 1.08`, mood `crimson`.
  2. **Act 2 (`0.28` Craft & Silhouette):** `pos [-1.55, 0.05, 0.15]`, `rot [0.58, 2.35, 0.18]`, `scale 1.12`, mood `paper` (pitches forward to display the 202 necked-in rim and pull-tab).
  3. **Act 3 (`0.55` Zero Sugar Contrast):** `pos [1.55, -0.02, 0.1]`, `rot [-0.12, 4.45, -0.16]`, `scale 1.10`, mood `obsidian` (sweeps across to display the sweeping Dynamic Ribbon).
  4. **Act 4 (`0.80` 360 Studio Lab):** `pos [0.0, 0.08, 0.45]`, `rot [0.05, 6.28, 0.0]`, `scale 1.18`, mood `studio` (centers cleanly and unlocks drag-to-orbit + keyboard rotation + camera presets).
  5. **Act 5 (`1.00` Closing Band):** `pos [1.25, 0.0, 0.0]`, `rot [0.10, 7.55, -0.10]`, `scale 1.04`, mood `crimson`.
- **Responsive Viewport Scaling:** `getResponsivePose(progress, viewportTier)` scales horizontal `x` offsets by `0.72` on `tablet` and centers `x = 0`, `y = 0.52`, `scale *= 0.72` on `mobile` so the can sits cleanly inside each mobile act's dedicated top stage.
- **Velocity & Idle Levitation:** Inside `useFrame`, add a smooth sinusoidal bob (`Math.sin(t * 1.6) * 0.06`) plus damped scroll-velocity banking (`clamp(velocity * 0.004, -0.22, 0.22)`), both zeroed out automatically when `prefers-reduced-motion` is true.

---

## 8. Verified Brand Content (`src/lib/brandData.ts`)

- **355 mL / 12 fl oz Nutrition Comparison:**
  - Calories: `140 kcal` (Original) vs `0 kcal` (Zero Sugar)
  - Total Sugars: `39 g` (Original) vs `0 g` (Zero Sugar)
  - Total Carbohydrates: `39 g` (Original) vs `0 g` (Zero Sugar)
  - Total Fat: `0 g` vs `0 g`
  - Protein: `0 g` vs `0 g`
  - Sodium: `45 mg` vs `30 mg`
  - Caffeine: `34 mg` vs `34 mg`
- **Verified Industrial & Heritage Facts:**
  - `1886`: Invented by pharmacist Dr. John Pemberton in Atlanta, Georgia; script hand-lettered by bookkeeper Frank Mason Robinson.
  - `1915`: Contour bottle silhouette engineered by the Root Glass Company in Terre Haute, Indiana.
  - `1969`: Dynamic Ribbon introduced as a unifying graphic curve inspired by the contour silhouette.
  - `211 / 202 Can Spec`: `66 mm` body diameter, `122 mm` height, `53 mm` necked-in top end.

---

## 9. Interactive Controls & Accessibility

Every single control has a real, verifiable effect (R-24, R-26, R-32):
1. **Header Navigation Links:** `Craft` (`#craft`), `Zero Sugar` (`#zero-sugar`), `360 Lab` (`#studio-lab`). Clicking smoothly scrolls to the target act (via Lenis or native jump under reduced motion).
2. **Header & Hero Variant Switcher:** Segmented `Original Taste` / `Zero Sugar` toggle with `role="radiogroup"` / `aria-pressed`, updating the 3D can texture, studio accent lighting, and highlighted nutrition column instantaneously.
3. **Mobile Menu:** Labeled `Menu` button (`44px x 44px`), opens drawer with focus management and closes on `Escape` or link selection.
4. **Chilled Frost Toggle (Act 3 & Act 4):** Toggles the `InstancedMesh` condensation droplets on the 3D can with live ARIA status announcement.
5. **360 Studio Lab Controls (Act 4):**
   - Pointer drag directly on the canvas stage when in Act 4 (smooth damped yaw/pitch).
   - Four camera preset buttons: `Front Label`, `Pull-Tab Crown`, `Dynamic Ribbon`, `Rim Profile`.
   - Keyboard rotation buttons: `Rotate Left`, `Rotate Right`, `Reset View` (operable with `Enter`/`Space`, `44px` minimum height).
6. **Closing Band CTAs (Act 5):** `Inspect in 360 Lab` (scrolls to `#studio-lab`) and `Back to Top` (scrolls to `#hero`).

---

## 10. Verification & Vercel Readiness

- `npm run test` (Vitest): All unit and component tests green.
- `npm run lint` and `npx tsc --noEmit`: Zero TypeScript or lint errors.
- `npm run build`: Clean Next.js production build ready for zero-config Vercel deployment.
- Live browser verification at `1440px`, `768px`, and `375px` with click-through audit of every control, keyboard Tab/Enter/Escape sweep, zero console errors, and complete Antislop Delivery Gate PASS report.
