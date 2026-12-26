# Gourav Koshti · Embedded Systems & Robotics

**[Visit the portfolio](https://gouravxcurse-portfolio.vercel.app/)** · [Open the virtual lab](https://gouravxcurse-portfolio.vercel.app/lab) · [Run locally](#run-locally)

I build ESP32 projects and use interactive 3D models to explain how they work. This repository contains the portfolio website, its hardware visualizations, and the tools I use to render the opening sequence.

<p>
  <a href="https://gouravxcurse-portfolio.vercel.app/projects/esp32-drone"><img src="public/images/project-drone.jpg" width="24%" alt="Explore the ESP32 quadcopter"></a>
  <a href="https://gouravxcurse-portfolio.vercel.app/projects/kiro"><img src="public/images/project-kiro.jpg" width="24%" alt="Meet Kiro, the desktop robot"></a>
  <a href="https://gouravxcurse-portfolio.vercel.app/projects/smart-solar-monitor"><img src="public/images/project-solar.jpg" width="24%" alt="Explore the solar power monitor"></a>
  <a href="https://gouravxcurse-portfolio.vercel.app/projects/ai-home-automation"><img src="public/images/project-home.jpg" width="24%" alt="Explore the connected home"></a>
</p>

## Hardware projects

| Project | Engineering focus |
| --- | --- |
| [ESP32 Drone](https://gouravxcurse-portfolio.vercel.app/projects/esp32-drone) | How motion sensing, motor control, and telemetry fit together in a quadcopter. |
| [Kiro Desktop Robot](https://gouravxcurse-portfolio.vercel.app/projects/kiro) | How an ESP32-C3 Mini pairs touch and motion inputs with animated OLED eyes. |
| [Smart Solar Power Monitor](https://gouravxcurse-portfolio.vercel.app/projects/smart-solar-monitor) | How two INA219 sensors feed a local display and a web dashboard. The online demo uses simulated readings. |
| [Voice Assistant & Home Automation](https://gouravxcurse-portfolio.vercel.app/projects/ai-home-automation) | An ESP32-S3 concept for controlling appliances with voice commands, online and offline. |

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
