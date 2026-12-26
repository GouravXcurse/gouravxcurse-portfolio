# Gourav Koshti — Interactive 3D Engineering Portfolio (v4.0)

A production-ready, responsive 3D engineering portfolio built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS v4**, **Three.js / React Three Fiber**, **Motion**, **Lenis**, and **Canvas 2D**.

## Key Features

- **Opening animation** tracks across a circuit board and into the interactive GK processor. Skip with Escape, scroll, or the skip button. Replay from the home screen. The poster covers the first paint, including refreshes and links to home sections. Reduced motion, performance mode and browser history restoration bypass autoplay.
- **Processor inspection** lets visitors drag, rotate, and separate the heat spreader, die, and package substrate on WebGL devices. A static illustration and layer descriptions remain available without WebGL.
- **Animated project covers** show rotor trails, the OLED face, solar power flow, and home lighting. Each project includes a shortcut to the interactive model.
- **Interactive hardware gallery** with an animated robotic hand, processor, quadcopter and desktop robot. The graphics react to pointer movement and scrolling.
- **Canvas background** with live waveforms, particles, four color palettes and reduced-motion controls.
- **Navigation** with section tracking, scroll progress and a mobile menu.
  - **Restored Project Image Animations** (`ProjectsGallerySection.tsx`) — scroll-driven depth parallax, pointer-reactive 3D perspective tilt, diagonal sheen sweep & smooth hover scale
  - **Recruiter & Hiring Manager Snapshot** (`RecruiterSnapshot.tsx`) — truthful at-a-glance brief with **Save PDF Brief** for a printable summary of contacts, skills and projects
  - **Global `Ctrl+K` Command Palette** (`CommandPalette.tsx`) — instant keyboard jump across sections, 3D demos, skills, themes, and sound
  - **`G`-Key CAD Grid Inspector** (`BlueprintOverlay.tsx`) — toggles a 12-column architectural grid overlay
  - **Pure-Code Live `SkillCoreVisualizer`** (`SkillCoreVisualizer.tsx`) — real-time firmware pipeline, ESP32 pin/bus matrix, dual-channel oscilloscope probe, SCL/SDA/UART timing analyzer, 3D-projected vector lattice, instant **Filter skills** search bar, and expandable **3D Motherboard**
  - **Contact** links to GitHub and Instagram. Production does not accept contact submissions.
  - **3D Model Zoom Controls on All 8 Viewports** (`CameraZoomRig.tsx`) — glassy `−` / `Reset` / `+` buttons plus a per-scene `Scroll` / `Wheel` lock toggle so scrolling never hijacks your mouse wheel until unlocked
- **4 Dedicated Interactive 3D Project Case Studies**:
  - `/projects/esp32-drone` — Conceptual quadcopter simulation
  - `/projects/kiro` — Kiro AI Desktop Robot (ESP32-C3 Mini, 8 live OLED expressions)
  - `/projects/smart-solar-monitor` — Dual-INA219 solar monitoring rig (DEMO DATA)
  - `/projects/ai-home-automation` — ESP32-S3 smart home cutaway simulation
- **Virtual Engineering Lab (`/lab`)** — clickable 3D bench hardware, lighting presets, live oscilloscope waveforms & safe local command terminal.

## Personal Information to Configure (Centralized under `src/data/`)

The GitHub and Instagram links are configured. Optional profile fields can be updated in these files.
- `src/data/profile.ts`: `location`, `college`, `graduationYear`, `resumeUrl`, `portraitUrl`
- `src/data/social.ts`: `github`, `linkedin`, `instagram` URLs
- `src/data/projects.ts`: confirmed BOM specs, `repoUrl`, `docsUrl`
- `src/data/certificates.ts`: authentic credentials (section hides automatically while empty)

## Scripts

```bash
npm install
npm run dev       # Local dev server (Turbopack)
npm run lint      # ESLint check
npm run typecheck # TypeScript check
npm run build     # Production build
npm run start     # Serve production build
```

## Rendering the opening

The site ships with desktop and mobile MP4 files and a WebP poster in `public/motion`. Normal builds do not run the renderer. To edit the camera or hardware, see `scripts/board.mjs` and `src/components/three/processor.ts`. Rendering requires the Playwright package, Google Chrome, and FFmpeg with H.264 and WebP encoders available locally.

```bash
node scripts/render-opening.mjs --preview  # Six stills in opening-preview/
node scripts/render-opening.mjs            # Rebuild both videos and the poster
```

