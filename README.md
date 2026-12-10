# RAWSTATE // 04

Interactive 3D WebGL streetwear capsule drop website (**Capsule Drop 04 — Concrete & Chrome Architecture**), built with Vite, Three.js, GSAP ScrollTrigger, and Lenis.

---

## Features

- **5-Act Scroll-Driven 3D Experience:** A fixed full-viewport WebGL `<canvas>` layered behind semantic HTML sections, choreographed with `GSAP ScrollTrigger` and `Lenis` momentum scrolling.
- **Procedural `TYPE-04` Cyber-Crest Centerpiece:** Multi-part sculptural hardware rig (`corePlate`, `innerSigil`, `gimbalRing`, 8-pin `InstancedMesh` fasteners, and translucent `shieldArc`) lit with `RoomEnvironment` studio reflections, `AgXToneMapping`, and a zero-overhead 2D canvas radial contact shadow.
- **Hardware Deconstruction & Projected Hotspots (`02 SPECS`):** Exploded sub-assembly scroll transition with 3D-to-2D projected hotspot pins (`01 CORE`, `02 RING`, `03 SEAL`) and tap/hover inspection.
- **Live Material Lab (`03 LAB`):** Switch real-time PBR surface presets (`Obsidian Matte`, `Raw Chrome`, `Signal Vermilion`, `Holographic Void`) and spin the sculpture horizontally (`touch-action: pan-y` mobile scroll safe) with live draw-call and triangle telemetry.
- **Concrete-Bone Gallery Storefront (`04 DROP`):** 4 capsule pieces (`RS-04 Heavy Box Hoodie`, `RS-04 Tactical Shell Jacket`, `RS-04 Chrome Distressed Tee`, `RS-04 Kinetic Cargo Pant`) with size matrix (`S–XL`), corner `+` quick-add, persistent Saved bookmarks, `SPEC` construction overlay, category filters, and live `USD / EUR / JPY` currency switching.
- **Fit Matrix, Serial Verifier & Vault 04:** Interactive Fit Architecture guide (`CM / IN`), `RS-04` garment serial tag verification (try `RS04-042` or `RS04-881`), slide-over Bag Drawer with simulated `RESERVE DROP` checkout, and Vault 04 Priority Dispatch unlock (code `RAW04` or email).
- **Performance & Accessibility Safeguards:** Capped DPR (`1.5` mobile / `2.0` desktop), `IntersectionObserver` + `visibilitychange` loop pause, `prefers-reduced-motion` support, `hasWebGL()` `.no-webgl` poster fallback, focus-trapped modals/drawers, and an optional Draco `GLTFLoader` hook (`src/scene/loadCustomModel.js`).

---

## Tech Stack

- **Bundler & Dev Server:** [Vite](https://vite.dev/)
- **3D & Motion:** [Three.js](https://threejs.org/), [GSAP + ScrollTrigger](https://gsap.com/), [Lenis](https://lenis.darkroom.engineering/)
- **Testing:** [Vitest](https://vitest.dev/) + jsdom

---

## Getting Started

```bash
npm install
npm run dev
```

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the local Vite development server |
| `npm run build` | Bundle the production build into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm test` | Run the Vitest test suite (`tests/*.test.js`) |

---

## Project Structure

```text
├── index.html                  # 5-act semantic shell, overlays, drawer & modals
├── vite.config.js              # Vite config (manualChunks for three & motion)
├── public/
│   ├── images/                 # Studio garment shots, lookbook frames & hero-poster.png
│   └── models/                 # Drop-in directory for optional custom .glb models
├── src/
│   ├── main.js                 # App bootstrap, WebGL lifecycle & 2D hotspot projection
│   ├── style.css               # Nocturnal + bone-concrete brutalist design system
│   ├── data/
│   │   └── products.js         # Capsule catalog, presets, hotspots, fits & serial check
│   ├── scene/
│   │   ├── createScene.js      # WebGLRenderer (AgX), RoomEnvironment, DPR & fallbacks
│   │   ├── createArtifact.js   # Multi-part TYPE-04 3D sculpture & material presets
│   │   ├── interactions.js     # Cursor parallax, window-routed raycasting & lab drag
│   │   ├── scrollTimeline.js   # GSAP ScrollTrigger choreography across acts
│   │   └── loadCustomModel.js  # Optional GLTFLoader + DRACOLoader auto-fit helper
│   └── ui/
│       ├── catalog.js          # Capsule storefront cards, quick-add & spec overlay
│       ├── cartDrawer.js       # Persistent slide-over Bag Drawer & reservation checkout
│       ├── fitVerify.js        # Fit Architecture Matrix & RS-04 serial verifier modal
│       ├── focusTrap.js        # Shared Tab/Shift+Tab dialog focus trap helper
│       ├── showcase.js         # Dispatch ticker, 3-slide manifesto & newsletter form
│       ├── vault.js            # Live drop countdown & Vault 04 unlock modal
│       └── wishlist.js         # Persistent Saved pieces store
└── tests/                      # Vitest unit & DOM integration suites
```

---

## Demo Tips

- **Vault Priority Dispatch:** Click `VAULT` and enter `RAW04` (or any valid email) to stamp Priority Dispatch onto bag reservations.
- **Serial Authenticity Check:** Open `VERIFY SERIAL` in the storefront or footer and try `RS04-042` or `RS04-881`.

---

## License

See [LICENSE](./LICENSE) for details.
