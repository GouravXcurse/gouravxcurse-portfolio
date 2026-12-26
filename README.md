# Gourav Koshti · Embedded Systems & Robotics

**[Visit the portfolio](https://gouravxcurse-portfolio.vercel.app/)** · [Open the virtual lab](https://gouravxcurse-portfolio.vercel.app/lab) · [Run locally](#run-locally)

I explore digital design, wireless communication and embedded systems through interactive models and simulation data. This repository contains the portfolio website and the tools used to render its opening sequence.

<p>
  <a href="https://gouravxcurse-portfolio.vercel.app/projects/esp32-drone"><img src="public/images/project-drone.jpg" width="24%" alt="ESP32 drone"></a>
  <a href="https://gouravxcurse-portfolio.vercel.app/projects/kiro"><img src="public/images/project-kiro.jpg" width="24%" alt="Kiro robot"></a>
  <a href="https://gouravxcurse-portfolio.vercel.app/projects/rv32i-processor"><img src="public/images/rv32i.webp" width="24%" alt="RV32I processor"></a>
  <a href="https://gouravxcurse-portfolio.vercel.app/projects/ai-home-automation"><img src="public/images/project-home.jpg" width="24%" alt="AI home automation"></a>
</p>

## Featured projects

| Project | Explore |
| --- | --- |
| [ESP32 Drone](https://gouravxcurse-portfolio.vercel.app/projects/esp32-drone) | Explore the quadcopter and its simulated flight controls. |
| [Kiro Desktop Robot](https://gouravxcurse-portfolio.vercel.app/projects/kiro) | Inspect an ESP32-C3 companion with animated OLED eyes. |
| [32-bit RISC-V Processor](https://gouravxcurse-portfolio.vercel.app/projects/rv32i-processor) | Step through a forwarding chain in a five-stage RISC-V pipeline. |
| [AI Voice Assistant & Home Automation](https://gouravxcurse-portfolio.vercel.app/projects/ai-home-automation) | Try voice commands in a virtual connected home. |

**[More Projects](https://gouravxcurse-portfolio.vercel.app/projects)** · OFDM Communication Simulator · Smart Solar Power Monitor · ESP32 Smart Greenhouse

**Project repositories** · [SmartSolar](https://github.com/GouravXcurse/Smart-Solar-Monitor) · [RV32I Processor](https://github.com/GouravXcurse/RV32I-Processor) · [OFDM Simulator](https://github.com/GouravXcurse/OFDM-Simulator) · [ESP32 Greenhouse](https://github.com/GouravXcurse/ESP32-Greenhouse)

The walkthroughs use a test program and recorded simulation results. Original MIT project credits belong to EE-VLSI (RISC-V reference material), Sohan (OFDM) and Nima Taraghi (greenhouse).

## Inside the portfolio

- **Processor inspection** — Rotate the processor and separate the heat spreader, die, and substrate. A static illustration and layer descriptions are available without WebGL.
- **Virtual lab** — Select equipment on the workbench, change the lighting, and watch simulated oscilloscope traces.
- **Opening sequence** — A pre-rendered camera move across a circuit board leads into the interactive processor. Press Escape to skip or replay it from the home page.

The site uses Next.js 16, React 19, TypeScript, and Tailwind CSS 4. Three.js and React Three Fiber render the hardware models. Motion and Lenis handle interface transitions and scrolling.

## Run locally

Use Node.js 20.9 or newer and npm. The portfolio runs without API keys.

```bash
git clone https://github.com/GouravXcurse/gouravxcurse-portfolio.git
cd gouravxcurse-portfolio
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). To check the code and preview a production build, run the following commands after stopping the development server.

```bash
npm run lint
npm run typecheck
npm run build
npm start
```

## Repository guide

| Path | Contents |
| --- | --- |
| [src/app](src/app) | Home page, project routes, and virtual lab |
| [src/data](src/data) | Profile, social links, and project specifications |
| [src/components/three](src/components/three) | 3D hardware geometry and scene components |
| [public/motion](public/motion) | Desktop and mobile opening videos and the first-frame poster |

<details>
<summary>Rebuild the opening sequence</summary>

The videos and poster are checked in, so a normal build skips rendering. To change the camera or board layout, start with [board.mjs](scripts/board.mjs). The renderer requires Playwright, Google Chrome, and FFmpeg with H.264 and WebP encoding support.

```bash
node scripts/render-opening.mjs --preview  # Render six stills for review
node scripts/render-opening.mjs            # Regenerate both videos and the poster
```

</details>

---

[GitHub](https://github.com/GouravXcurse) · [Instagram](https://www.instagram.com/btwgouravv/) · [Asset credits](ASSET-LICENSES.md)
