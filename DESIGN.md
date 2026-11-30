# DESIGN.md: Coca-Cola 3D Levitating Scroll Showcase

## Design Read

Reading this as: Editorial 3D product showcase for Coca-Cola brand enthusiasts and design-minded visitors, in a Swiss-editorial meets tactile studio-3D visual language, dial **ENERGY 3 / RHYTHM 3 / MOTION 3**.

- **Dial:** `ENERGY 3 / RHYTHM 3 / MOTION 3`
- **Brand Subject:** Coca-Cola 355ml (12 fl oz) Standard Aluminum Can (Original Taste and Zero Sugar live switcher)
- **Editorial Polarity:** Editorial Crimson & Paper (Coca-Cola Red hero and closing band, Warm Paper craft chapter, Deep Obsidian Zero Sugar contrast chapter, Crisp White 360 studio inspection lab)
- **Legal & Asset Framing:** Independent frontend design showcase; not affiliated with The Coca-Cola Company. Procedural script-inspired wordmark and Dynamic Ribbon rendered onto a high-resolution procedural canvas texture, with an explicit config hook (`modelUrl` / `labelTextureUrl`) for swapping in official `.glb` or vector artwork later.

---

## Color Token System & Verified WCAG AA Contrast

Core palette is strictly limited to 3 core brand colors plus 1 editorial neutral surface and ink scale (R-29). Every foreground/background text pairing was mathematically checked against WCAG 2.1 AA (`4.5:1` normal text, `3.0:1` large text 18px+ and non-text UI boundaries).

| Token | Hex | Role |
|---|---|---|
| `--color-coke-red` | `#F40009` | Official Coca-Cola Red: 3D can canvas, Hero & Closing full-bleed backdrop, large display accents |
| `--color-crimson-deep` | `#C40008` | Accessible deep crimson surface for buttons and body copy sitting on red bands |
| `--color-crimson-ink` | `#B80007` | Accessible crimson text and focus borders on Warm Paper and Pure White surfaces |
| `--color-paper` | `#FAF7F2` | Warm archival paper background for Act 2 (Craft & Heritage) |
| `--color-white` | `#FFFFFF` | Pure White for Act 4 (360 Studio Lab), display typography on red/obsidian, and script highlights |
| `--color-obsidian` | `#0B0B0D` | Deep matte obsidian background for Act 3 (Zero Sugar Contrast) and primary ink |
| `--color-ink` | `#111111` | Primary dark typography on paper and white |
| `--color-slate` | `#4E4943` | Secondary body typography on Warm Paper |
| `--color-neutral-600` | `#525252` | Secondary body typography on Pure White |
| `--color-silver-ash` | `#D0CEC9` | Secondary body typography on Deep Obsidian |
| `--color-red-bright` | `#FF545A` | High-contrast crimson accent text and active borders on Deep Obsidian |

### Verified Contrast Matrix (R-25)

| Text / UI Color | Surface Color | Computed Ratio | Normal Text (4.5:1) | Large Text / UI (3.0:1) | Allowed Usage |
|---|---|---|---|---|---|
| `#FFFFFF` | `#F40009` | `4.33:1` | FAIL | PASS | Display headings >= 24px and 18px+ bold only |
| `#FFFFFF` | `#C40008` | `6.27:1` | PASS | PASS | Body copy, controls, and pills on red bands |
| `#111111` | `#FAF7F2` | `17.67:1` | PASS | PASS | Primary headlines and body on Warm Paper |
| `#4E4943` | `#FAF7F2` | `8.33:1` | PASS | PASS | Secondary editorial copy on Warm Paper |
| `#B80007` | `#FAF7F2` | `6.46:1` | PASS | PASS | Red labels, active indicators, links on Warm Paper |
| `#FFFFFF` | `#0B0B0D` | `19.66:1` | PASS | PASS | Primary headlines and body on Obsidian |
| `#D0CEC9` | `#0B0B0D` | `12.50:1` | PASS | PASS | Secondary copy and nutrition values on Obsidian |
| `#FF545A` | `#0B0B0D` | `6.24:1` | PASS | PASS | Active accents and Zero Sugar indicators on Obsidian |
| `#111111` | `#FFFFFF` | `18.88:1` | PASS | PASS | Primary headlines and controls on Pure White |
| `#525252` | `#FFFFFF` | `7.81:1` | PASS | PASS | Secondary captions on Pure White |
| `#B80007` | `#FFFFFF` | `6.91:1` | PASS | PASS | Active camera preset buttons on Pure White |
| `#FFFFFF` | `#111111` | `18.88:1` | PASS | PASS | Primary dark CTA buttons and active variant toggle |

**Important Enforcement Rule:** Never place normal-size (`< 18px` bold / `< 24px` regular) white or black text directly over raw `#F40009`. Inside Act 1 (Hero) and Act 5 (Closing), normal-size body text and controls sit inside `#C40008` or `#111111` surface containers (6.27:1 and 18.88:1) or render at >= 20px bold (`4.33:1` large-text PASS).

---

## Typography System (R-06)

Three purposeful fonts loaded via `next/font/google`, zero generic AI defaults (no Inter, Geist, Space Grotesk, or monospace data labels):

1. **Display (`--font-display`: `Archivo`, weights 600, 700, 800)**
   - **Reason:** Tight, assertive neo-grotesque proportions echo the industrial poster confidence of Coca-Cola's proprietary `TCCC Unity` display cuts.
   - **Scale:** Fluid `clamp()` across all viewports.
     - Hero Display: `clamp(3.25rem, 8.5vw, 7.75rem)`, `line-height: 0.92`, `letter-spacing: -0.035em`
     - Act Heading (H2): `clamp(2.25rem, 5vw, 4.5rem)`, `line-height: 0.98`, `letter-spacing: -0.025em`
2. **Body & Controls (`--font-sans`: `Plus Jakarta Sans`, weights 400, 500, 600)**
   - **Reason:** Warm geometric curves mirror `TCCC Unity Text`, keeping long-form specs, nutrition tables, and UI buttons effortless to read on mobile and desktop.
   - **Scale:** `clamp(1rem, 1.1vw, 1.125rem)`, `line-height: 1.6`, max measure `58ch` to `68ch`.
3. **Editorial Serif Accent (`--font-serif`: `Newsreader`, regular + italic 400, 500)**
   - **Reason:** Directly references Coca-Cola's 2025 Zero Sugar packaging hierarchy, which pairs bold masterbrand typography with a crisp editorial serif for variant distinction and heritage years (`1886`, `1915`, `1969`).

---

## Identity Motif & Visual Levers

- **One Focal Point Per Screen:** The levitating 355ml aluminum can is the singular hero focal point across every act; typography and data tables defer to its spatial corridor.
- **Identity Motif:** The **Dynamic Ribbon** sweeping vector arc (`1969` brand signature) used selectively as a thin structural section transition curve and as the signature graphic band on the 3D can texture.
- **Deliberate Accent:** Official Coca-Cola Red (`#F40009` / `#C40008` / `#B80007`) acts as the unifying visual thread, while `#0B0B0D` obsidian interrupts Act 3 to signal Zero Sugar.
- **Radius Hierarchy (R-11):**
  - Editorial containers & nutrition tables: sharp `4px` to `8px` architectural corners.
  - Primary interactive toggles & camera preset controls: crisp `8px` rounded rectangles with clear 2px high-contrast active borders (not every element forced into pill capsules).
  - Variant segmented control: single deliberate `9999px` capsule container matching the cylindrical form of the can.
- **No Unjustified Effects:** No backdrop-blur glassmorphism stacks (R-10), no background dot/grid patterns (R-07), no glowing card halos (R-13), no generic Lucide sparkle icons (R-04), no fake testimonials or unsourced metrics (R-17, R-18, R-36).

---

## Five-Act Asymmetric Layout & Scroll Choreography (RHYTHM 3, MOTION 3)

### Desktop Wireframe Overview (`>= 1024px`)

```text
+-------------------------------------------------------------------+
| [Coca-Cola Showcase]    Craft  Zero Sugar  360 Lab   [Orig|Zero]  | <- Compact Sticky Header (56px)
+-------------------------------------------------------------------+
| ACT 1: HERO (#F40009 -> #C40008 vignette)                         |
|                                                                   |
|   TASTE THE                 [ 3D LEVITATING CAN ]                 |
|   ORIGINAL                  (Centered-right, 12 deg tilt,         |
|   355 ML                     slow idle levitation bob)            |
|                                                                   |
|   [Switch to Zero Sugar]  [Jump to 360 Lab]   Scroll to inspect   |
+-------------------------------------------------------------------+
| ACT 2: CRAFT & SILHOUETTE (#FAF7F2 Warm Paper)                    |
|                                                                   |
|   [ 3D CAN DRIFTS LEFT ]       Built to be held.                  |
|   (Rotates 180 deg, pitches    211 body (66 mm) / 202 end (53 mm) |
|    to reveal aluminum lid,     1886 Atlanta -> 1915 Contour ->    |
|    pull-tab & rim bevel)       1969 Dynamic Ribbon lineage        |
+-------------------------------------------------------------------+
| ACT 3: ZERO SUGAR CONTRAST (#0B0B0D Deep Obsidian)                |
|                                                                   |
|   Zero Sugar. Same Icon.       [ 3D CAN GLIDES RIGHT ]            |
|   Verified 355ml Nutrition     (Dramatic studio rim light,        |
|   Comparison Table (Orig vs    can sweeps across showcasing       |
|   Zero) + Chilled Frost toggle  black Dynamic Ribbon contrast)    |
+-------------------------------------------------------------------+
| ACT 4: 360 STUDIO INSPECTION LAB (#FFFFFF Pure White)             |
|                                                                   |
|   Inspect Every Curve.                                            |
|   [        3D CAN CENTER STAGE - DRAG OR KEYBOARD ORBIT        ]  |
|   [Front Label] [Pull-Tab Crown] [Dynamic Ribbon] [Rim Profile]   |
|   [Rotate Left] [Rotate Right] [Reset View] [Frost: On/Off]       |
+-------------------------------------------------------------------+
| ACT 5: CLOSING BAND & FOOTER (#C40008 / #F40009)                  |
|                                                                   |
|   An Icon in 355 Milliliters.   [ 3D CAN ELEVATED HERO REST ]     |
|   [Return to Top]  [Inspect in 360 Lab]                           |
|   Independent concept showcase. Not affiliated with TCCC.         |
+-------------------------------------------------------------------+
```

### Three Responsive States (antislop-layoutmobile)

1. **Desktop (`>= 1024px`):** Split-corridor choreography. The fixed full-viewport WebGL `<Canvas>` positions the can dynamically across left (`x = -1.65`), center (`x = 0`), and right (`x = 1.65`) anchors so editorial copy sits in the opposite 50% corridor with generous structural whitespace.
2. **Tablet / Small Laptop (`640px` to `1023px`):** Balanced 2-column hybrid in Act 2 and Act 3 with tighter horizontal camera offsets (`x = +/- 1.15`) and reduced can scale (`0.82x`), preventing text collision across the entire middle viewport range.
3. **Mobile (`< 640px`):** Dedicated reflow layout, not a shrunk desktop. Every act gives the upper `42dvh` visual stage to the centered, scaled (`0.72x`) 3D can while copy, nutrition table, and controls stack cleanly below with solid opaque section surfaces (`#FAF7F2`, `#0B0B0D`, `#FFFFFF`, `#C40008`) so text never overlaps or loses contrast over the 3D can. Header collapses into a compact bar with brand mark + labeled `Menu` toggle (`44px x 44px` minimum tap targets, spaced >= 8px apart).

---

## R-31: One-Line Design Decision Justifications

- **Color (`#F40009`, `#C40008`, `#B80007`, `#FAF7F2`, `#0B0B0D`, `#FFFFFF`):** Anchors the experience in authentic Coca-Cola Red while pairing high-contrast paper, white, and obsidian chapters that guarantee WCAG AA readability for every text size.
- **Typography (`Archivo` + `Plus Jakarta Sans` + `Newsreader`):** Reflects Coca-Cola's proprietary `TCCC Unity` poster confidence and 2025 Zero Sugar serif contrast without licensing constraints or generic AI default fonts.
- **Layout (Five asymmetric editorial acts):** Each chapter changes composition, polarity, and 3D camera corridor to match its narrative job instead of repeating identical card grids.
- **Spacing (Generous structural padding, tightened 50% on mobile):** Preserves a clean spatial corridor around the levitating 3D product on desktop and keeps vertical scroll density comfortable on phones.
- **Motion (Continuous Lenis + GSAP ScrollTrigger pose scrubbing):** Ties the 3D can's levitation, tilt, and 360 rotation directly to scroll intent, honoring `prefers-reduced-motion` with calm static poses.
- **Controls (No dead buttons, keyboard + drag orbit):** Every button scrolls to a real act, toggles a real 3D material/frost/variant state, or drives an accessible camera preset.

---

## Delivery Gate Targets

Before shipping, the build must pass every check in `antislop` Core (R-01 to R-38), `antislop-copywriting`, `antislop-human`, and `antislop-layoutmobile`:
- Zero em dashes (`—`) anywhere in visible UI copy.
- Zero unsourced metrics, fake testimonials, or dead navigation links.
- Verified loading state, WebGL unavailable fallback state, and error boundary state (R-27).
- Full keyboard accessibility (`Tab`, `Enter`, `Space`, `Escape`, visible high-contrast `:focus-visible` rings in every chapter).
- Zero horizontal overflow across `375px`, `768px`, and `1440px`.
- Recorded click-through verification of every interactive control with zero console errors.
