# Design Specification: Photorealistic 3D Coca-Cola Aluminum Can Upgrade

**Date:** 2026-11-30  
**Status:** Drafted for Spec Review  
**Approach:** Approach 1 — Zero-New-Deps Alpha-Safe WebGL Studio (`three@0.175.0` + React Three Fiber)  
**Parent Showcase Spec:** [2026-11-30-coca-cola-3d-showcase-design.md](./2026-11-30-coca-cola-3d-showcase-design.md)

---

## 1. Overview & Goal

Upgrade the procedural 355 mL (`211 / 202`) Coca-Cola aluminum can inside `coca-cola-experiment` from a clean stylized WebGL mockup to commercial product-photography realism—100% self-contained in TypeScript and GLSL with zero external `.glb`, `.hdr`, or npm dependencies.

The upgraded pipeline replaces:
1. `Georgia` italic + `system-ui` canvas labels with **4K hand-authored Spencerian-style Bezier vector calligraphy**, retail nutrition typography, UPC-A barcode, recycling emblems, and dry-offset halftone micro-detail.
2. Uniform scalar `MeshPhysicalMaterial` values with **pixel-locked multi-channel PBR maps** (`map`, packed `ormMap`, `anisotropyMap`, `normalMap`, `clearcoatRoughnessMap`, `clearcoatNormalMap`) modeling translucent crimson ink over anisotropic brushed aluminum versus opaque dielectric white ink.
3. Flat floating lid score geometry, cookie-cutter pull-tab extrusion, and uniform sphere droplets with **sculpted stamped lid/tab/score-channel geometry**, analytical lathe tangents, and **4 flush-mounted condensation droplet archetypes** distributed across both the label cylinder and tapered aluminum shoulder/rim with GLSL contact-meniscus shading.
4. Low-res 8-bit `256px` procedural scrim lighting and orange-shifting `ACESFilmicToneMapping` with a **true `HalfFloatType` equirectangular HDR studio IBL (`1024×512`)**, `THREE.AgXToneMapping`, and an **alpha-preserving post-processing composer** (`GTAOPass`, `AlphaSafeBloomPass`, preset-gated `AlphaSafeBokehPass`, `OutputPass`) that leaves the transparent canvas background (`alpha: true`) intact over every editorial HTML chapter.

All existing scroll choreography (`ACT_KEYFRAMES`, `scrollStore`), camera presets (`CAMERA_PRESETS`), variant switching (`original` / `zero`), frost toggling, `prefers-reduced-motion` behavior, accessibility controls, and `assetConfig.labelTextureUrl` overrides remain 100% intact.

---

## 2. Tech Stack & Dependency Constraints

- **Runtime Versions (Unchanged):** `three@^0.175.0`, `@react-three/fiber@^9.8.2`, `@react-three/drei@^10.7.9`, React `19.3.1`, Next.js `16.4.6`.
- **Zero New Runtime Packages:** Uses built-in `three` core (`AgXToneMapping`, `HalfFloatType`, `DataUtils.toHalfFloat`, `PMREMGenerator`, `BufferGeometryUtils`) and `three/examples/jsm/postprocessing/` (`EffectComposer`, `RenderPass`, `GTAOPass`, `OutputPass`, `Pass`, `FullScreenQuad`) directly.
- **Zero External Asset Fetches Required:** All geometry, vector calligraphy, PBR textures, and HalfFloat studio IBL maps are generated deterministically client-side.
- **Canvas Transparency Constraint (`alpha: true`):** `<Canvas>` sits at `z-20` over solid editorial HTML backgrounds (`#F40009`, `#FAF7F2`, `#0B0B0D`, `#FFFFFF`, `#C40008`). Every shader and post-processing pass MUST preserve `alpha = 0.0` outside the can silhouette and produce zero opaque halos over bright `#FAF7F2` and `#FFFFFF` surfaces.

---

## 3. Module Architecture & File Boundaries

```text
src/
├── lib/
│   ├── canCalligraphy.ts        # [NEW] Pure Canvas 2D Bezier vector Spencerian wordmark, Dynamic Ribbon, retail barcode, nutrition & recycling emblems
│   ├── canTexture.ts            # [UPGRADED] Pixel-locked 4K/2K PBR texture synthesizer (map, ormMap, anisotropyMap, normalMap, frostClearcoat/Normal, metal maps)
│   ├── canGeometry.ts           # [UPGRADED] Sculpted lid + score channel + folded pull-tab, analytical lathe tangents, 4 droplet archetypes, neck/rim placement
│   ├── studioHdrEnv.ts          # [NEW] 1024x512 HalfFloatType HDR studio equirectangular DataTexture + PMREM prefilter + act mood presets
│   └── dropletShaders.ts        # [NEW] GLSL ES 3.00 onBeforeCompile hooks for meniscus rim darkening & high-IOR grazing specular crown
└── components/scene/
    ├── CanStage.tsx             # [UPGRADED] Switches to AgXToneMapping (exposure 1.02) and mounts StudioComposer
    ├── StudioComposer.tsx       # [NEW] Alpha-safe EffectComposer (MSAA HalfFloat target, GTAO, AlphaSafeBloomPass, macro AlphaSafeBokehPass, OutputPass)
    ├── StudioLighting.tsx       # [UPGRADED] Applies studioHdrEnv PMREM + smooth act-reactive directional/environment intensity lerping
    ├── CocaColaCan.tsx          # [UPGRADED] Consumes layered PBR materials, anisotropy, sculpted lid/tab/score meshes, & clean GPU disposal
    └── CondensationLayer.tsx    # [UPGRADED] 4 instanced droplet archetypes across body + tapered shoulder/rim with meniscus shader
```

---

## 4. Detailed Subsystem Design

### 4.1 Sculpted 211/202 Can Geometry & Droplet Meshes (`src/lib/canGeometry.ts`)

1. **Backward-Compatible Contracts:**
   - Keep `CAN_DIMENSIONS`, `weldLatheSeamNormals`, `createCanBodyGeometry`, `createCanMetalShellGeometry`, `createCanLidGeometry`, `createPullTabGeometry`, and `generateDropletTransforms(count, seed)` with identical dimension tolerances (`bodyRadius: 0.66`, `neckRadius: 0.53`, `totalHeight: 2.44`) so existing assertions in `tests/canGeometry.test.ts` pass without relaxation.
2. **Analytical Circumferential Tangents (`applyLatheCircumferentialTangents`):**
   - Compute exact unit tangent `vec4(tx, 0, tz, 1)` along the circumferential direction (`U` coordinate) for every vertex of `createCanBodyGeometry()`, `createCanMetalShellGeometry()`, and `createCanLidGeometry()`, welding column `0` and column `radialSegments` identically.
   - Setting the `tangent` attribute activates Three.js's `USE_TANGENT` shader path, eliminating `dFdx`/`dFdy` 2×2 pixel block artifacts on anisotropic brushed aluminum reflections.
3. **Recessed Score Channel & Sculpted Lid (`createCanLidGeometry` + `createScoreChannelGeometry`):**
   - Increase `createCanLidGeometry()` to `96` radial segments with refined countersink curvature, sharper double-bead concentric ribs, and baked vertex AO in the outer chime seam.
   - Replace the floating `RingGeometry` (`scoreRing`) in `CocaColaCan.tsx` with `createScoreChannelGeometry()`: an extruded/beveled rounded tear-drop drink-panel groove seated flush into the lid plate (`y = lidY + 0.001`), catching subtle specular bevels along the scored line.
4. **Sculpted Stay-On Pull-Tab & Rivet Well (`createPullTabGeometry`):**
   - Build a multi-part merged `BufferGeometry` (same attributes across parts: `position`, `normal`, `uv`) representing:
     - Main beveled tab body with curved front lever nose tucked toward the score aperture and subtle `1.5°` upward rear lift.
     - Rolled/raised inner finger-lift lip ring around the rear cutout (`fingerHole`) mimicking folded aluminum sheet metal.
     - Depressed central rivet saddle recessed around `(0, 0.028)` so the domed rivet head sits authentically inside a stamped pocket.
5. **Bottom Dome Stamping Detail (`createCanMetalShellGeometry`):**
   - Add a subtle concentric inner dome-ring inflection (`r ≈ 0.24`) on the concave base dome for crisp bottom-view highlights in `Craft` and `360 Interactive`.
6. **Four Flush-Seated Condensation Droplet Archetypes (`createDropletArchetypeGeometries`):**
   - Build 4 custom `BufferGeometry` meshes oriented with local `+Z` pointing outward along the surface normal and a flattened contact base slightly embedded (`zMin ≈ -0.0006`) so droplets never float at silhouette grazing angles:
     - `microCap`: `~75°` contact-angle spherical cap for fine mist beads.
     - `mediumDome`: Slightly asymmetric organic water dome (`~82°` contact angle).
     - `heavyBead`: Plump surface-tension bead with subtle downward (`-Y`) gravity sag.
     - `gravityTear`: Pear-shaped sliding droplet (tapered upper neck, rounded lower belly).
   - Add `generateShoulderDropletTransforms(count, seed)` placing droplets aligned strictly to the exact surface slope normal across the tapered `211-to-202` aluminum shoulder (`y` in `[0.905, 1.132]`) and top rolled rim lip, while keeping `generateDropletTransforms()` intact for the label cylinder.

### 4.2 Vector Calligraphy & Retail Micro-Artwork (`src/lib/canCalligraphy.ts`)

1. **Dual-Target Vector Drawing API:**
   - Every graphic routine accepts a 2D context and optional mask callback/mode (`'color' | 'inkMask'`) so color pixels and metallic/roughness/relief masks align at sub-pixel precision.
2. **Spencerian `"Coca-Cola"` Script (`drawSpencerianWordmark`):**
   - Closed variable-width Bezier vector outlines (not `Georgia` system font) modeling:
     - Initial sweeping `"C"` upper crest arcing across `"oca"`, modulated downstroke shading and hairline connectors (`o-c-a`), dynamic center hyphen loop, second `"C"` lower ribbon flourish curving smoothly beneath `"ola"`, and crisp terminal `"a"` flick.
     - Rendered cleanly onto both front (`u = 0.25`) and back (`u = 0.75`) faces.
3. **Periodic Dynamic Ribbon & Brand Lockups:**
   - Harmonically periodic `2θ` curve across `[0, width]` matching position, thickness, and derivative seamlessly at `u = 0` / `u = 1`.
   - Sub-brand typography (`"ORIGINAL TASTE"` / `"Zero Sugar"`), front-of-pack calorie pill (`"140 CALORIES"` / `"0 CALORIES"`), heritage crown `"SINCE 1886"`, and `"355 mL (12 FL OZ)"` volume strip.
4. **Side Seam Retail Micro-Details (`x = 1024` corridor):**
   - Crisp `"NUTRITION FACTS"` panel with verified 355 mL values matching `brandData.ts`.
   - Deterministic 12-digit **UPC-A barcode** (`0 49000 02890 4` pattern encoded with valid L/G/R bit patterns and guard bars) inside a crisp white quiet-zone box.
   - Vector `"CA CRV"` refund text, `"PLEASE RECYCLE"` chasing-arrows icon, and fine ingredient/bottler micro-typography lines.
5. **Dry-Offset Print Grain:**
   - High-frequency subtle dot/screen grain pass (`alpha ~0.015–0.025`) giving printed regions tactile lithographic texture under macro zoom.

### 4.3 Multi-Channel PBR Texture Synthesizer (`src/lib/canTexture.ts`)

Generate synchronized maps scaled by quality tier (`high` for desktop: `4096×2048` color + `2048×1024` PBR/frost; `standard` for tablet/mobile: `2048×1024` color + `1024×512` PBR/frost):

1. **Label `map` (`SRGBColorSpace`):** AgX-calibrated Coca-Cola red (`#DC0009`–`#EA000A` subtle metallic vertical tonal curve), Zero Sugar obsidian collar (`#09090B`) & ribbon, and crisp white graphics.
2. **Label Packed `ormMap` (`NoColorSpace`: R = AO, G = Roughness, B = Metalness):**
   - Opaque white ink regions (script, white Dynamic Ribbon, nutrition box, barcode white field): `metalness = 0.0`, `roughness = 0.28`, `ao = 1.0`.
   - Translucent crimson ink over bare aluminum: `metalness = 0.56`, `roughness = 0.16–0.21` modulated by circumferential micro-brushing.
   - Zero Sugar obsidian collar & black ribbon: `metalness = 0.08`, `roughness = 0.36–0.42`.
   - Micro-AO crease darkening (`0.84`) along the top/bottom 1.5% edges where the label meets the shoulder/taper.
3. **Label `anisotropyMap` (`NoColorSpace`):**
   - Encodes horizontal tangent direction (`R=255, G=128`) and masks anisotropy strength in `B`: `0.42` (`B ≈ 107`) on metallic red lacquer, `0.0` (`B = 0`) on opaque white/obsidian inks.
4. **Label `normalMap` (`NoColorSpace`):**
   - Sobel tangent-space normals computed from a unified height buffer combining subtle vertical D&I ironing lines, horizontal brushed streaks, and a faint `2–4 µm` embossed edge step where opaque white ink layers sit above base lacquer.
5. **Chilled Frost Layer (`frostClearcoatMap` + `frostNormalMap`, `NoColorSpace`, `2048×1024`):**
   - Multi-octave noise condensation haze (`roughness 0.45–0.76`) + thousands of sub-millimeter normal-mapped micro-mist domes (`clearcoatNormalScale: [0.22, 0.22]`) + glossy (`roughness ~0.04`) meandering meltwater runoff tracks curving vertically through the mist.
6. **Shared Bare Aluminum Maps (`metalRoughnessMap` + `metalNormalMap`, `NoColorSpace`, `1024×1024`):**
   - Concentric/circumferential lathe brushing and fine machining micro-scratches driving `MeshPhysicalMaterial` (`metalness: 0.95`, `anisotropy: 0.74`) across `shell`, `lid`, `tab`, `scoreChannel`, and `rivet`.
7. **VRAM Management:**
   - Build only the active `variant`'s color/ORM/anisotropy/normal label set (or dispose/replace cleanly on switch while sharing metal & frost maps), keeping GPU texture memory around **~55–80 MB** on desktop and **~25–35 MB** on mobile.
   - Preserve `typeof document === 'undefined'` stub guards for SSR/jsdom tests.

### 4.4 HalfFloat HDR Studio Environment (`src/lib/studioHdrEnv.ts` & `StudioLighting.tsx`)

1. **Synthesized `1024×512` `HalfFloatType` Equirectangular Map:**
   - Populates a `Uint16Array` RGBA buffer via `THREE.DataUtils.toHalfFloat()` (`THREE.RGBAFormat`, `THREE.HalfFloatType`, `LinearFilter`, `EquirectangularReflectionMapping`), prefiltered once through `PMREMGenerator.fromEquirectangular()`.
   - Encodes true floating-point HDR radiance (`0.015` to `6.0`):
     - Dark studio cyclorama (`0.025–0.075`) with vertical black negative-fill flags (`0.015`) sculpting cylindrical edge contrast.
     - Primary vertical curved key softbox (`peak ~5.8`, crisp inner core + Gaussian feathered apron).
     - Cool silver back-left & back-right rim kickers (`#EDF4FF`, `peak ~4.0`).
     - Warm front-left wrap fill (`#FFF6EE`, `peak ~1.35`).
     - Overhead ring silk (`peak ~4.8`) tailored for `202` lid beads, score channel, and pull-tab bevels.
     - Warm-neutral floor bounce (`peak ~1.15`) lifting the base dome and standing chime.
2. **Mood-Adaptive Lighting Rig (`StudioLighting.tsx`):**
   - Assigns the prefiltered PMREM texture to `scene.environment` and keeps `MOOD_PRESETS` (`crimson`, `paper`, `obsidian`, `studio`) smoothly lerping `hemisphereLight`, shadow-casting key `directionalLight` (`1024×1024` shadow map), cool/crimson `rimLight`, and `scene.environmentIntensity` (`0.88–1.05`).
   - Preserves `ContactShadows` under the can in `studio-lab`.

### 4.5 Custom Condensation Optics (`src/lib/dropletShaders.ts` & `CondensationLayer.tsx`)

1. **Multi-Archetype Instancing (`CondensationLayer.tsx`):**
   - Renders 4 instanced groups (`microCap`, `mediumDome`, `heavyBead`, `gravityTear`) across both the label cylinder and the aluminum shoulder/rim (`~480` total instances desktop, `~360` tablet, `~260` mobile).
   - Smoothly lerps instance visibility/scale when `frosted` toggles (snapping cleanly when `prefersReducedMotion` is active).
2. **Meniscus & High-IOR Shader Hook (`dropletShaders.ts`):**
   - Uses `onBeforeCompile` on `MeshPhysicalMaterial` (`ior: 1.333`, `roughness: 0.02`, `clearcoat: 1.0`, `transmission: 0.72` / high specular environment reflectivity) with a stable `customProgramCacheKey`:
     - Passes local droplet height (`vDropLocalPos`) to fragment shader.
     - Applies **contact meniscus darkening** (`mix(0.68, 1.0, smoothstep(0.0, 0.28, vDropLocalPos.z))`) near the metal/lacquer contact perimeter and boosts grazing Fresnel specular crown (`pow(1.0 - max(dot(N, V), 0.0), 3.0)`) so droplets read as crisp physical water beads with dark contact rims and sparkling HDR tops rather than milky spheres.

### 4.6 Alpha-Safe Post-Processing Composer (`src/components/scene/StudioComposer.tsx` & `CanStage.tsx`)

1. **Renderer Settings (`CanStage.tsx`):**
   - Keep `dpr={[1, 2]}`, `shadows="percentage"`, `alpha: true`, `antialias: true`, `powerPreference: 'high-performance'`.
   - Switch `toneMapping` to `THREE.AgXToneMapping` and `toneMappingExposure` to `1.02` so Coca-Cola crimson preserves hue fidelity across high-intensity softbox highlights.
2. **Alpha-Safe Pass Chain (`StudioComposer.tsx`, `useFrame(..., 1)`):**
   - **Mobile Bypass (`viewportTier === 'mobile'`):** Calls `gl.render(scene, camera)` directly inside `useFrame(..., 1)` (preserving `alpha: true` + `AgXToneMapping` + native MSAA with zero offscreen pass overhead, locking 60 fps).
   - **Desktop & Tablet Composer:**
     - `WebGLRenderTarget(width, height, { type: THREE.HalfFloatType, samples: tier === 'desktop' ? 4 : 2 })` sized with `composer.setPixelRatio(gl.getPixelRatio())` and `composer.setSize(size.width, size.height)`.
     - **Pass 1 — `RenderPass`:** `clearColor = 0x000000`, `clearAlpha = 0`.
     - **Pass 2 — `GTAOPass`:** Subtle crevice AO (`radius: 0.22`, `blendIntensity: 0.62`, `samples: 12` desktop / `8` tablet). Verified in `three@0.175.0` `GTAOPass.js` to preserve destination `alpha = 0` via `DstAlphaFactor` blending.
     - **Pass 3 — Custom `AlphaSafeBloomPass`:** 5-mip separable Gaussian blur extracting linear luminance `> 1.05` (`strength: 0.16`, `radius: 0.55`). Composites over `readBuffer` using pure additive RGB (`blendSrc: OneFactor`, `blendDst: OneFactor`) and premultiplied luminance alpha (`srcAlpha = clamp(max(bloom.r, max(bloom.g, bloom.b)), 0.0, 1.0)`, `blendSrcAlpha: OneFactor`, `blendDstAlpha: OneMinusSrcAlphaFactor`) so specular highlights add glow without darkening bright metal or blackening transparent pixels.
     - **Pass 4 — Custom `AlphaSafeBokehPass` (Desktop Only, Macro Presets Only):** Active solely when `activeAct === 'studio-lab'` and `activePreset` is `'crown'` or `'ribbon'`. Computes circle-of-confusion from depth and performs premultiplied alpha-weighted disc sampling (`rgb /= max(alphaSum, 1e-4)`), keeping surrounding HTML backdrops crisp and uncorrupted.
     - **Pass 5 — `OutputPass`:** Applies `THREE.AgXToneMapping` + `SRGBColorSpace` once.

---

## 5. Error Handling, Fallbacks & GPU Resource Lifecycle

- **SSR & JSDOM Safety:** All texture, HDR, and canvas helpers check `typeof document === 'undefined'` and return valid lightweight stub textures when executed in Node/Vitest `jsdom`.
- **WebGL Failure Fallback:** `SceneErrorBoundary` and `CanFallbackVisual` continue to catch context loss or initialization failures without affecting editorial page copy or nutrition comparisons.
- **Zero Memory Leaks:** Every dynamically created `BufferGeometry`, `Material`, `CanvasTexture`, `DataTexture`, `PMREMGenerator` target, `EffectComposer`, and internal `WebGLRenderTarget` (including `AlphaSafeBloomPass` mip chain and `AlphaSafeBokehPass` depth target) is explicitly `.dispose()`d on unmount, tier downgrade, resize recreation, or variant change.
- **Asset Config Override:** `assetConfig.labelTextureUrl?.[variant]` continues to override the procedural label `map` seamlessly when provided; when active, the body material falls back cleanly to uniform metallic lacquer scalars (without mismatched procedural ink masks) so external artwork renders accurately.

---

## 6. Verification & Testing Strategy

1. **Unit & Integration Tests (`Vitest`):**
   - Retain all existing assertions across `tests/canGeometry.test.ts`, `tests/interaction.test.tsx`, `tests/accessibility.test.tsx`, `tests/brandData.test.ts`, and `tests/choreography.test.ts`.
   - Add targeted unit tests verifying:
     - Analytical `tangent` attributes on `body`, `shell`, and `lid` (unit length, orthogonal to vertex normals, welded across `0° / 360°` seam).
     - `createScoreChannelGeometry()` non-empty bounds seated at `CAN_DIMENSIONS.lidY`, sculpted pull-tab bounds, and 4 droplet archetype geometries (`microCap`, `mediumDome`, `heavyBead`, `gravityTear`) with outward `+Z` normals and flush embedded base.
     - `generateShoulderDropletTransforms()` radial containment along the tapered neck slope.
     - Deterministic UPC-A barcode encoding (`encodeUpcAPattern`) and vector calligraphy helpers in `src/lib/canCalligraphy.ts`.
     - Texture color space contracts (`SRGBColorSpace` for color `map`, `NoColorSpace` for `ormMap`/`normalMap`/`anisotropyMap`/`clearcoat*`) and `HalfFloatType` studio HDR map finiteness & peak radiance `> 1.0`.
2. **Static & Build Verification:**
   - `npm run lint` (zero ESLint warnings/errors)
   - `npx tsc --noEmit` (strict TypeScript clean)
   - `npm test` (100% Vitest pass)
   - `npm run build` (clean Next.js production bundle)
3. **Live Browser Visual Audit (`npm run dev`):**
   - Verify live rendered WebGL canvas across all 5 scroll acts (`Hero`, `Craft`, `Zero Sugar`, `360 Interactive`, `Closing`), `Original` vs `Zero Sugar` variants, `Frost: On/Off`, all 4 `CAMERA_PRESETS`, desktop (`1440px`) and mobile (`375px`):
     - Zero console or GLSL shader compilation errors.
     - Zero opaque black boxes or dark bloom halos over `#FAF7F2` Paper and `#FFFFFF` Studio Lab.
     - Accurate crimson fidelity under `AgXToneMapping`, sharp softbox highlights, anisotropic metal grain on shoulder/lid, crisp readable 4K Spencerian script & barcode, and flush surface condensation.
