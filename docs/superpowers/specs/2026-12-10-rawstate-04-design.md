# Design Specification — RAWSTATE // 04

**Date:** 2026-12-10  
**Workspace:** `c:\Users\cwan1\Desktop\project 2`  
**Status:** Ready for User Approval (Builder Check Completed)

---

## 1. Intent & Why

Build a viral, Awwwards-tier interactive 3D streetwear drop website for **RAWSTATE // 04** ("Capsule Drop 04 — Concrete & Chrome Architecture").

The experience merges **2025–2026 viral streetwear digital design** (nocturnal neo-brutalist editorial layout, drop countdown, live material/colorway configurator, 4-piece capsule storefront with slide-over bag, and Vault early-access gate) with the **interactive 3D web engineering practices** in *The Field Guide to Interactive 3D on the Web* (fixed full-viewport WebGL `<canvas>` behind crisp semantic HTML sections, studio HDRI reflections + `AgXToneMapping`, `GSAP ScrollTrigger` + `Lenis` scroll choreography, frame-rate-independent cursor parallax, raycasted 3D hotspots, mobile-safe touch scrolling, and 60fps performance budgets).

---

## 2. Goals, Non-Goals & Anti-Goals

### Goals
- **Fast, intentional first second:** Branded loading bar + immediate poster visual (`LCP < 1s`), smoothly fading in the live WebGL scene once ready.
- **One cohesive fixed-canvas 3D narrative:** A single WebGL scene (`#webgl`) persists behind 5 semantic HTML scroll acts (`01 Hero` → `02 Deconstruct & Specs` → `03 Live Colorway Lab` → `04 Capsule 04 Store` → `05 Vault 04 & Lookbook Footer`).
- **Studio-lit, bespoke 3D centerpiece:** An articulated, multi-part procedural 3D sculptural artifact (**TYPE-04 Modular Hardware & Kinetic Halo**) built with `MeshPhysicalMaterial` presets (obsidian matte, brushed titanium/chrome, signal vermilion anodized aluminum, iridescent smoked glass), plus a config-flagged `GLTFLoader` + `DRACOLoader` auto-fit loader so real `.glb` garment scans can be dropped into `/public/models/` later.
- **Exploded-view scroll story & clickable hotspots:** Scrolling glides the camera and separates the artifact's sub-assemblies, activating 3 clickable/tappable 3D inspection hotspots that surface fabrication specs in crisp HTML.
- **Interactive Drop 04 Commerce (Demo Run Flow):** 4 signature streetwear garments featuring custom studio-generated product photography, fixed signature capsule colorways, size selection (`S / M / L / XL`), and an immediately shoppable slide-over Bag Drawer (`localStorage` persisted `{ id, size, qty }`, quantity controls, subtotal, simulated reservation checkout) that never unmounts or interrupts the background 3D scene. Act 03's Live Material Lab customizes the 3D `TYPE-04` centerpiece finishes in real time alongside an active finish telemetry badge. Vault 04 (`RAW04` demo code or email) unlocks an optional *Priority Dispatch* status badge and receipt perk without blocking demo shopping.
- **Mobile & accessibility reliability:** Capped pixel ratio, off-screen/hidden-tab loop pause, `prefers-reduced-motion` support, `hasWebGL()` static poster fallback, and zero full-screen touch-scroll trapping.

### Non-Goals
- Real backend checkout, payment gateway (Stripe/Shopify), user authentication, or server-side database.
- Multi-page server routing or CMS integration.
- Auto-playing background music or unprompted audio effects.

### Anti-Goals
- Generic SaaS dark-mode templates or glowing 2009-style neon wireframe spheres.
- Trapping mobile touch scroll with full-screen `OrbitControls`.
- Rendering headlines, buttons, or product prices as 3D canvas textures instead of accessible, selectable HTML.
- Leaving the first viewport blank while scripts or textures load, or shipping console 404 errors for missing `.glb`/`.hdr` files.

---

## 3. Architectural Approach

### Approaches Considered
1. **Option A — Vite + Vanilla Three.js + GSAP (`ScrollTrigger`) + Lenis *(Selected)***
   - Mirrors Chapters 3–14 of the attached *Field Guide*.
   - Lean ES modules cleanly separating `scene/`, `ui/`, and `data/`.
   - **Why selected:** Zero React/R3F peer-dependency conflicts on the machine's Node `v26.14.0` / npm `12.2.3` runtime, smallest bundle footprint, and deterministic 60fps control over `renderer.setAnimationLoop` without framework re-render overhead.
2. **Option B — Vite + React + React Three Fiber + Drei + GSAP + Lenis *(Rejected)***
   - Better suited when extending directly into a multi-route Next.js or Shopify Hydrogen app, at the cost of a heavier runtime and tight React/R3F version coupling.
3. **Option C — Static HTML/CSS/GSAP + `<model-viewer>` *(Rejected)***
   - Cannot deliver a unified scroll-scrubbed exploded-view 3D narrative or custom live multi-material swaps.

---

## 4. Visual System & Layout Flow

### Color & Material Tokens
- **Canvas Background:** `#09090b` (Obsidian)
- **Elevated Surface:** `#121216` with `1px solid rgba(244, 242, 238, 0.10)` hairline structural grid borders
- **Primary Text:** `#f4f2ee` (Bone White)
- **Secondary / Technical Text:** `#8e8d93` (Concrete Grey)
- **Brand Accent:** `#ff5a36` (Signal Vermilion — active badges, hotspot pins, primary CTAs, countdown pulse)

### Typography (Google Fonts with `display=swap`)
- **Display Grotesk:** `Syne` (tight negative tracking `-0.03em`, monumental brutalist headings)
- **Editorial Serif Accent:** `Instrument Serif` (italic emphasis contrast inside headlines)
- **Technical Monospace:** `JetBrains Mono` (drop numbering `01 // 04`, GSM specs, coordinates, pricing, timer)

### Page Structure (5 Acts + Global Overlays)
- **Fixed Top Navigation Bar:** `RAWSTATE // 04` wordmark · Live Drop Countdown (`DD:HH:MM:SS`) · Section anchors (`DECONSTRUCT`, `LAB`, `DROP 04`) · `VAULT` trigger · `BAG (N)` button.
- **Act 01 — Hero (`100vh`):** Monumental editorial headline (`RAWSTATE` / *engineered for concrete*), Capsule 04 metadata strip, `[ EXPLORE DROP 04 ]` CTA, subtle `"MOVE CURSOR TO INSPECT"` hint over the centered-right 3D centerpiece.
- **Act 02 — Deconstruct & Fabrication (`~130vh`):** Left-anchored editorial narrative (`580GSM / CNC TITANIUM / RIPSTOP MEMBRANE`). As the user scrolls, the 3D artifact glides right, rotates ~115°, and explodes into 4 layered sub-assemblies. Three interactive HTML hotspot pins (`01 CORE`, `02 RING`, `03 SEAL`) project onto the 3D anchors and reveal spec cards on hover/tap.
- **Act 03 — Live Material Lab (`100vh`):** Interactive 3D configurator with 4 live colorway/material buttons (`OBSIDIAN MATTE`, `RAW CHROME`, `SIGNAL VERMILION`, `HOLOGRAPHIC VOID`) that restyle the 3D `TYPE-04` sculpture and Lab finish telemetry HUD in real time, plus a dedicated horizontal drag-to-rotate touch/mouse zone (`touch-action: pan-y`) so users can spin the artifact 360° horizontally without hijacking vertical page scroll.
- **Act 04 — Capsule Drop 04 Storefront:** Immediately open 4-piece responsive 2x2 / 4-column brutalist hairline grid showcasing bespoke studio product imagery in fixed signature capsule colorways, fabric GSM specs, size selector (`S / M / L / XL`), colorway tag, and `ADD TO BAG` button (opens slide-over Bag Drawer immediately with no gate blocking).
- **Act 05 — Vault 04 & Editorial Footer:** Optional VIP early-access "Vault 04" trigger (supports demo access code `RAW04` or email registration to unlock a `PRIORITY DISPATCH` badge in the top bar and checkout receipt), dedicated 2-frame editorial lookbook strip, brand manifesto, and footer specs.

---

## 5. 3D Scene, Asset & Performance Architecture

### WebGL Pipeline (`src/scene/`)
- **Renderer:** `THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })` — no heavy post-processing passes (`EffectComposer` / Bloom) so mobile devices sustain 60fps cleanly.
- **Camera & Portrait Framing:** `THREE.PerspectiveCamera(35, window.innerWidth / window.innerHeight, 0.1, 100)` (`near >= 0.1` prevents Z-fighting/flickering). On portrait viewports (`aspect < 1`), camera base `z` dynamically pulls back (`~7.8` vs `6.0` on desktop) and horizontal scroll offsets tighten so the 3D centerpiece never clips off-screen on phones.
- **Tone Mapping:** `THREE.AgXToneMapping` (`toneMappingExposure = 1.15`) for true `#ff5a36` and `#f4f2ee` color fidelity.
- **DPR Cap:** `Math.min(window.devicePixelRatio, window.innerWidth < 768 ? 1.5 : 2)`.
- **Lighting & Grounding:**
  - `PMREMGenerator` + `RoomEnvironment` (`scene.environmentIntensity = 0.95`) — completely procedural/local studio HDRI reflections with zero external `.hdr` network dependency.
  - One key `DirectionalLight('#ffffff', 2.4)` at `(4, 5, 4)` + one subtle cool fill rim light (`#8ea4ff`, intensity `0.6`).
  - **Fake Blob Shadow:** A ground plane with a procedurally drawn 2D canvas radial gradient shadow texture (`depthWrite: false`, `transparent: true`) placed beneath the artifact—0ms shadow-map overhead per frame. Any manually loaded or canvas-drawn color textures explicitly set `tex.colorSpace = THREE.SRGBColorSpace`.
- **3D Centerpiece (`TYPE-04` Assembly):**
  - `rig` (`THREE.Group`) → frame-rate-independent cursor parallax (`THREE.MathUtils.damp` using clamped `dt = Math.min((time - last) / 1000, 0.1)`).
  - `artifactGroup` (`THREE.Group`) → GSAP `ScrollTrigger` (`scrub: 1`, `defaults: { ease: 'none' }`, synced with `Lenis`) transforms + Lab horizontal drag spin. To prevent animation fighting, the render loop never overwrites transforms animated by GSAP.
  - Material discipline: `MeshStandardMaterial` by default; `MeshPhysicalMaterial` only for the `shieldArc` (`iridescence` / `clearcoat`). Every interactive sub-assembly gets its own cloned material instance (`mesh.material = mesh.material.clone()`) so hover highlights never bleed to sibling parts.
  - Sub-assemblies that separate cleanly during Act 02 exploded view (each tagged with `userData.hotspotId`):
    1. `corePlate`: Beveled octagonal/monolithic brutalist slab (`ExtrudeGeometry`) with chamfered `04` precision framing.
    2. `gimbalRing`: Precision CNC collar (`TorusGeometry` + beveled inner flange).
    3. `fastenerArray`: 8 tactical rivets/pins rendered via a single `THREE.InstancedMesh` (1 draw call).
    4. `shieldArc`: Translucent / iridescent curved visor/seal (`MeshPhysicalMaterial` with `iridescence` / `clearcoat`).
  - **Drop-In `.glb` Support:** `src/scene/loadCustomModel.js` provides `LoadingManager`, `GLTFLoader`, and `DRACOLoader` (`https://www.gstatic.com/draco/versioned/decoders/1.5.7/`) with `Box3` auto-center/auto-scale (to ~3 units), gated behind an explicit `USE_EXTERNAL_GLB = false` flag so no console 404 occurs until a user intentionally sets it and places `/public/models/hero.glb`.
- **Raycasting & Click-Through Safety:**
  - `#webgl` uses `pointer-events: none` so HTML controls never get blocked.
  - Window-level `pointermove` and `pointerdown` (for mobile tap inspection) handlers update normalized mouse coordinates, ignoring events whose `target` sits inside interactive HTML elements (`.ui-interactive`, `button`, `a`, `input`, `.drawer`, `.modal`), and raycast against the artifact sub-assemblies—walking up `obj.parent` until finding `userData.hotspotId`—for subtle emissive hover glow and hotspot syncing.
- **3D Hotspot Projection:**
  - Three `THREE.Object3D` anchor nodes parented inside the sub-assemblies project to 2D viewport coordinates each frame (`vector.project(camera)`) to keep HTML hotspot pins locked onto the moving exploded parts during Act 02.

### Generated Visual Assets (`public/images/`)
During build, store 7 cohesive dark-studio assets locally under `public/images/`:
1. `hero-poster.png` — Captured directly from the live rendered Three.js `TYPE-04` Hero camera frame after `createArtifact.js` is built (so the `<1s` LCP poster-to-WebGL fade and `.no-webgl` fallback match the exact 3D silhouette and lighting with zero visual jump).
2. `hoodie-01.png` — `RS-04 HEAVY BOX HOODIE` (580GSM Obsidian Cotton, architectural drape, `#09090b` studio backdrop, generated via `image-generator`).
3. `shell-02.png` — `RS-04 TACTICAL SHELL JACKET` (Matte black 3L ripstop technical outerwear, subtle vermilion hardware, generated via `image-generator`).
4. `tee-03.png` — `RS-04 CHROME DISTRESSED TEE` (Heavyweight washed charcoal boxy tee with sculptural metallic graphic, generated via `image-generator`).
5. `cargo-04.png` — `RS-04 KINETIC CARGO PANT` (Articulated matte nylon technical cargos with fidlock strap, generated via `image-generator`).
6. `lookbook-01.png` — Editorial brutalist concrete street lookbook frame 1 (generated via `image-generator`).
7. `lookbook-02.png` — Editorial dark studio hardware/garment macro lookbook frame 2 (generated via `image-generator`).

### Performance & Accessibility Budgets
- **Targets:** `< 25` draw calls per frame, `< 80k` triangles, `0` real-time shadow-casting lights, textures `<= 2048px`.
- **Lifecycle:** `IntersectionObserver` + `document.visibilitychange` pauses `renderer.setAnimationLoop(null)` when hidden/off-screen; window `unload`/teardown helper calls `.dispose()` on geometries, materials, textures, and renderer.
- **Reduced Motion:** `window.matchMedia('(prefers-reduced-motion: reduce)').matches` disables idle float/spin, skips Lenis inertia smoothing, and reduces parallax amplitude to zero/minimal.
- **WebGL Fallback:** `hasWebGL()` probes `webgl2` (and `webgl`) context creation; on failure, adds `body.no-webgl`, hides `#webgl`, and displays `.poster-fallback` using `hero-poster.png`.

---

## 6. Interactive Commerce & State (`src/data/` & `src/ui/`)

- **Product Catalog (`src/data/products.js`):** Defines the 4 Drop 04 pieces (id, SKU, title, price, GSM/material specs, description, image path, available sizes `['S', 'M', 'L', 'XL']`, fixed signature colorway tag) plus the 4 Lab material presets (`obsidian`, `chrome`, `vermilion`, `holo`), the 3 hotspot definitions, and the 2 lookbook image entries.
- **Bag Drawer (`src/ui/cartDrawer.js`):**
  - Immediately usable in demo mode with no Vault lock. Persists items (`id`, `size`, `qty`) in `localStorage` under `rawstate_04_bag_v1`.
  - Slide-over drawer with backdrop blur, focus trap/Escape-to-close, `+` / `-` / `REMOVE` actions, live subtotal, `$300` complimentary express shipping progress bar, and simulated `RESERVE DROP` checkout state generating a confirmation receipt code (automatically tagged `PRIORITY DISPATCH` when Vault 04 has been unlocked).
- **Vault 04 Modal (`src/ui/vault.js`):**
  - Live drop countdown initialized to a rolling 72-hour drop window representing time remaining in Drop 04 (anchored smoothly so it ticks live every second).
  - Optional VIP perk modal accepting either an email address or early-access code `RAW04`, persisting unlocked state in `localStorage` and showing an `ACCESS GRANTED // PRIORITY DISPATCH` badge in the top bar.

---

## 7. File Map (`c:\Users\cwan1\Desktop\project 2`)

```text
project 2/
├── index.html
├── package.json
├── vite.config.js
├── public/
│   ├── images/
│   │   ├── hero-poster.png
│   │   ├── hoodie-01.png
│   │   ├── shell-02.png
│   │   ├── tee-03.png
│   │   ├── cargo-04.png
│   │   ├── lookbook-01.png
│   │   └── lookbook-02.png
│   └── models/                  # Empty placeholder dir for optional custom .glb files
└── src/
    ├── style.css
    ├── main.js
    ├── data/
    │   └── products.js
    ├── scene/
    │   ├── createScene.js
    │   ├── createArtifact.js
    │   ├── interactions.js
    │   ├── scrollTimeline.js
    │   └── loadCustomModel.js
    └── ui/
        ├── catalog.js
        ├── cartDrawer.js
        └── vault.js
```

---

## 8. Left to the Builder

- Exact geometric dimensions, bevel curves, and segment counts inside `createArtifact.js` (staying strictly under `< 80k` triangles and `< 25` draw calls).
- Exact CSS grid responsive breakpoints, typography clamp values, and scroll section heights (`min-height`) tuned during live visual inspection.
- Exact GSAP timeline keyframe positions and camera framing offsets per section, verified in a headless browser across desktop (`1440×900`) and mobile (`390×844`) viewports.
