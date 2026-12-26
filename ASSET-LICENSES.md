# Asset & Licensing Documentation

## Simulation figures

The project previews and results in `public/images/studies` come from the following MIT-licensed projects. See [the included notices](public/images/studies/LICENSES.txt).

- [RV32I Processor](https://github.com/GouravXcurse/RV32I-Processor) — hazard waveform. Upstream reference material © 2025 EE-VLSI.
- [ESP32 Greenhouse](https://github.com/GouravXcurse/ESP32-Greenhouse) — Wokwi screenshot and irrigation plot. Original project © 2025 Nima Taraghi.
- [OFDM Simulator](https://github.com/GouravXcurse/OFDM-Simulator) — bit error rate plot. Original project © 2026 Sohan.

## Procedural & Original Assets (MIT / Repository Owned)

- **GK Monogram & Favicon** (`src/components/animations/GKMonogram.tsx`, `src/app/icon.svg`) — Original SVG geometry.
- **3D Hardware Models** (`src/components/three/*`) — Original procedural Three.js geometries and canvas textures (`ESP32Model`, `MotherboardModel`, `DroneModel`, `RobotModel`, `SolarModel`, `HomeModel`, `GlobeModel`).
- **GLSL Shaders** (`src/shaders/*`) — Original procedural shaders (`liquidMetal`, `circuitGrid`, `energyFlow`).
- **Interface Audio** (`src/lib/audio.ts`) — Web Audio API synthesis.
- **Project animations** (`src/components/projects/HardwareMotion.tsx`) — Original SVG overlays aligned to the four project covers.
- **Opening animation** (`public/motion`) — Rendered from the procedural board, camera and processor in `scripts/board.mjs` and `src/components/three/processor.ts`. The same geometry drives the live processor viewer.

## Hero graphics

The robotic hand, processor, quadcopter and desktop robot in public/images are AI-generated WebP illustrations. The quadcopter and robot use the existing project covers as references. The waveform and particles are rendered by AnimatedBackground.tsx.

## Typography

Self-hosted through Fontsource. License files are included in the corresponding npm packages.
- **Manrope**
- **Inter**
- **IBM Plex Mono**

## Open Source Libraries

- Next.js, React, React DOM (MIT)
- Three.js, @react-three/fiber, @react-three/drei (MIT)
- Motion (MIT), Lenis (MIT), GSAP (Standard GSAP License)
- Tailwind CSS (MIT), Lucide React (ISC)
- Zustand (MIT), React Hook Form (MIT), Zod (MIT)


