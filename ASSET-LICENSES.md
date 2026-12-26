# Asset & Licensing Documentation

All visual, 3D, shader, and audio assets in this portfolio are original or procedurally generated within this repository. No proprietary templates, paid source code, or unlicensed remote images are bundled.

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


