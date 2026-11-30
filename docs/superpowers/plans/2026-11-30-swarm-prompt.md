# Ready-to-Use `/swarm` Execution Prompt

Copy and paste the entire prompt block below into a new message starting with `/swarm` to execute the full Coca-Cola 3D Levitating Scroll Showcase build using coordinated parallel workers.

---

```text
/swarm Execute the complete Coca-Cola 3D Levitating Scroll Showcase implementation plan with high-craft engineering, strict file ownership, and full visual + functional verification.

## Authoritative Project Documents (Every Worker Must Read Relevant Docs First)
- Design Direction & Tokens: `DESIGN.md`
- Architectural Specification: `docs/superpowers/specs/2026-11-30-coca-cola-3d-showcase-design.md`
- Detailed Implementation Plan: `docs/superpowers/plans/2026-11-30-coca-cola-3d-showcase-plan.md`
- Installed Local Skills (read before building your domain):
  - 3D Engine worker: `.agents/skills/threejs-react-three-fiber/SKILL.md`, `.agents/skills/threejs-geometry/SKILL.md`, `.agents/skills/threejs-materials/SKILL.md`, `.agents/skills/threejs-lighting/SKILL.md`, `.agents/skills/threejs-textures/SKILL.md`, `.agents/skills/threejs-performance/SKILL.md`
  - Scroll & Motion worker: `.agents/skills/gsap-scrolltrigger/SKILL.md`, `.agents/skills/gsap-react/SKILL.md`, `.agents/skills/gsap-performance/SKILL.md`
  - Editorial UI worker: `.agents/skills/frontend-design/SKILL.md`, `.agents/skills/vercel-react-best-practices/SKILL.md`, `.agents/skills/web-design-guidelines/SKILL.md`
  - All UI/Copy/Verification work must obey `antislop` during mode (`DESIGN.md` tokens, zero em dashes R-02, verified WCAG AA contrast R-25, verified data only R-17/R-36/R-38, 3 responsive breakpoints R-03, keyboard accessibility R-32, all 3 UI states R-27, zero dead controls R-24/R-26).

## Swarm Execution Topology (4 Waves, Zero File Overlap)

### Wave 1: Foundation (Single Worker, `workspace:"inherit"` or `share` merged first)
- Worker `foundation`: Execute **Task 1** and **Task 2** from the plan.
  - Scaffold Next.js (App Router, React 19, TypeScript strict, Tailwind v4) without overwriting `.agents/`, `DESIGN.md`, `skills-lock.json`, or `docs/`.
  - Install `three`, `@react-three/fiber`, `@react-three/drei`, `gsap`, `@gsap/react`, `lenis`, and Vitest + Testing Library dev dependencies.
  - Create `next.config.ts`, `vitest.config.ts`, `tests/setup.ts`, `src/app/globals.css`, `src/app/layout.tsx`, `src/types/showcase.ts`, `src/lib/brandData.ts`, `src/lib/reducedMotion.ts`, and `tests/brandData.test.ts`.
  - Gate before Wave 2: `npm test -- tests/brandData.test.ts` and `npx tsc --noEmit` must pass, and Wave 1 must be committed cleanly on the working branch so Wave 2 workers branch/share from it.

### Wave 2: Parallel Feature Streams (3 Workers in Parallel, each with `workspace:"share"`)
Launch all three workers simultaneously once Wave 1 is landed:

1. Worker `engine-3d` (Tasks 3, 4, 5):
   - Exclusive files: `src/lib/canGeometry.ts`, `src/lib/canTexture.ts`, `src/components/scene/CondensationLayer.tsx`, `src/components/scene/CocaColaCan.tsx`, `src/components/scene/StudioLighting.tsx`, `src/components/scene/CanFallbackVisual.tsx`, `src/components/scene/SceneErrorBoundary.tsx`, `src/components/scene/CanStage.tsx`, `tests/canGeometry.test.ts`.
   - Build the exact 211/202 355ml aluminum can LatheGeometry + recessed lid + pull-tab, seamless 2048x1024 `SRGBColorSpace` procedural label textures (Original Taste `#F40009` + white Dynamic Ribbon; Zero Sugar `#F40009` + obsidian collar & black Dynamic Ribbon + serif `Zero Sugar`), brushed metal roughness map, procedural `<Lightformer>` studio reflections (zero external HDRI fetches), 180-droplet `InstancedMesh` frost toggle, pointer drag orbit in Act 4, and accessible WebGL error/fallback boundary.
   - Note: While `src/lib/scrollStore.ts` and `src/lib/choreography.ts` are owned by `motion`, import their exact agreed signatures from the spec/plan (`scrollStore`, `getResponsivePose`, `getViewportTier`).
   - Gate: `npm test -- tests/canGeometry.test.ts` passes cleanly.

2. Worker `motion` (Task 6):
   - Exclusive files: `src/lib/choreography.ts`, `src/lib/scrollStore.ts`, `src/components/layout/ScrollController.tsx`, `tests/choreography.test.ts`.
   - Implement the 5-act piecewise cubic-eased pose choreography (`hero`, `craft`, `zero-sugar`, `studio-lab`, `closing`) with Desktop, Tablet, and Mobile viewport transforms, the zero-re-render mutable `scrollStore` (`nudgeManualYaw`, `setCameraPreset`, `resetManualOrbit`, `scrollToSection`), and the unified Lenis + GSAP ScrollTrigger `useGSAP` controller respecting `prefers-reduced-motion`.
   - Gate: `npm test -- tests/choreography.test.ts` passes cleanly.

3. Worker `ui-editorial` (Tasks 7, 8):
   - Exclusive files: `src/components/layout/SiteHeader.tsx`, `src/components/sections/HeroAct.tsx`, `src/components/sections/CraftAct.tsx`, `src/components/sections/ZeroSugarAct.tsx`, `src/components/sections/StudioLabAct.tsx`, `src/components/sections/ClosingAct.tsx`.
   - Build the compact 56px sticky header with labeled mobile `Menu` drawer (`Escape` to close, >= `44px x 44px` tap targets) and all five asymmetric editorial acts strictly matching `DESIGN.md` contrast ratios (never normal-size text directly on raw `#F40009`), typography (`Archivo`, `Plus Jakarta Sans`, `Newsreader`), verified nutrition comparison table, accessible 360 Lab camera/rotation controls, zero em dashes, and dedicated mobile top stage clearance (`pt-[44dvh] md:pt-0`) so text never collides with the 3D can.

Coordinator lands all three Wave 2 branches cleanly into the main workspace and resolves any TypeScript interface mismatches before Wave 3.

### Wave 3: Integration & Automated Test Suite (Single Worker, `workspace:"share"`)
- Worker `integrator` (Task 9):
  - Exclusive files: `src/app/page.tsx`, `tests/interaction.test.tsx`, `tests/accessibility.test.tsx`.
  - Wire the complete single-page showcase in `src/app/page.tsx` connecting `ScrollController`, `SiteHeader`, `CanStage` (dynamic client import / SSR-safe), and all 5 acts.
  - Write and pass `tests/interaction.test.tsx` (variant toggle, frost toggle, camera presets, yaw rotation/reset) and `tests/accessibility.test.tsx` (WebGL fallback R-27, mobile menu Escape R-32, real navbar anchor targets R-24, zero em dashes R-02).
  - Gate: `npm test`, `npx tsc --noEmit`, `npm run lint`, and `npm run build` all pass with zero errors.

### Wave 4: Independent Verification & Antislop Delivery Gate (Single Verifier, `workspace:"inherit"`)
- Worker `verifier` (Task 10):
  - Run `npm test`, `npx tsc --noEmit`, `npm run lint`, and `npm run build`.
  - Launch the built app locally and inspect it in the live browser at `1440x900` (Desktop), `768x1024` (Tablet), and `375x812` (Mobile):
    - Capture visual verification screenshots across all 5 acts and verify the 3D levitating Coca-Cola can renders crisply, responds smoothly to scroll, switches live between Original Taste and Zero Sugar, and toggles chilled frost droplets with zero console errors.
    - Click through EVERY interactive control (nav links, variant toggles, mobile Menu + Escape, frost toggles, all 4 camera presets, Rotate Left/Right/Reset, closing CTAs) and record element-by-element evidence.
    - Verify zero horizontal overflow (`scrollWidth <= innerWidth`) at all three breakpoints and visible `:focus-visible` keyboard focus indicators.
    - Run the complete **Antislop Delivery Gate** (Blocks 1 to 4 + copywriting, human, and layoutmobile checklists).
  - If ANY visual, functional, accessibility, or Delivery Gate defect is found, send concrete reproduction details back to the coordinator for immediate fixing and re-verification. Do NOT declare completion until every gate item is PASS.

## Final Deliverable Expected From Coordinator
1. Clean git history with all waves merged and zero untracked temporary files.
2. Passing summary of `npm test`, `npx tsc --noEmit`, `npm run lint`, and `npm run build` (ready for `vercel --prod`).
3. Element-by-element click-through verification log (R-35) across `1440px`, `768px`, and `375px`.
4. Full Antislop Delivery Gate PASS report (all four blocks).
```
