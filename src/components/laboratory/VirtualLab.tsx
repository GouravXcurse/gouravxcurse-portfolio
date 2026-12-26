"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Lightbulb, Terminal as TerminalIcon } from "lucide-react";
import { CanvasShell } from "@/components/three/CanvasShell";
import {
  ControlledOrbitRig,
  ZoomControlsHUD,
  type ZoomActionRef,
} from "@/components/three/CameraZoomRig";
import { Footer } from "@/components/footer/Footer";
import { profile, themes } from "@/data/profile";
import { projects } from "@/data/projects";
import { skillGroups } from "@/data/skills";
import { useTheme } from "@/hooks/useTheme";
import { soundEngine } from "@/lib/audio";
import { cn } from "@/lib/utils";

interface BenchObject {
  id: string;
  label: string;
  kind: string;
  description: string;
  route?: string;
}

const benchObjects: BenchObject[] = [
  {
    id: "esp32",
    label: "ESP32 DevKit",
    kind: "Microcontroller",
    description:
      "Dual-core Wi-Fi/BLE prototyping board powering telemetry and flight control explorations.",
  },
  {
    id: "drone",
    label: "ESP32 Mini Drone",
    kind: "Flight Concept",
    description: "Conceptual quadcopter frame with four motors, opposing propellers, and IMU mount.",
    route: "/projects/esp32-drone",
  },
  {
    id: "kiro",
    label: "Kiro Robot",
    kind: "Desktop Companion",
    description: "Compact ESP32-C3 Mini enclosure with OLED eyes, touch sensor, MPU6050, and DHT11.",
    route: "/projects/kiro",
  },
  {
    id: "solar",
    label: "Solar Monitor Rig",
    kind: "Energy System",
    description: "Solar panel feeding a dual-INA219 monitoring concept with LCD readout.",
    route: "/projects/smart-solar-monitor",
  },
  {
    id: "oscilloscope",
    label: "Virtual Oscilloscope",
    kind: "Test Equipment",
    description: "Live waveform synthesizer displaying simulated PWM, sine, and UART signal traces.",
  },
];

function LabBench3D({
  selected,
  onSelect,
  lightMode,
  accent,
}: {
  selected: string;
  onSelect: (id: string) => void;
  lightMode: "studio" | "night" | "blueprint";
  accent: string;
}) {
  const lampColor =
    lightMode === "studio" ? "#fff5e4" : lightMode === "blueprint" ? "#66B9FF" : accent;
  const lampIntensity = lightMode === "studio" ? 2.2 : 1.3;

  return (
    <group>
      <ambientLight intensity={lightMode === "studio" ? 0.85 : 0.4} />
      <directionalLight position={[4, 7, 5]} intensity={lampIntensity} color={lampColor} castShadow />
      <pointLight position={[-3, 3, 2]} intensity={0.9} color={accent} />

      {/* Workbench Desk Surface */}
      <mesh receiveShadow position={[0, -0.15, 0]}>
        <boxGeometry args={[8.5, 0.3, 4.4]} />
        <meshStandardMaterial
          color={lightMode === "blueprint" ? "#0d2545" : "#151a22"}
          roughness={0.62}
          metalness={0.28}
        />
      </mesh>
      {/* ESD Mat */}
      <mesh receiveShadow position={[0, 0.01, 0.15]}>
        <boxGeometry args={[7.4, 0.02, 3.2]} />
        <meshStandardMaterial color="#0e161d" roughness={0.85} />
      </mesh>

      {/* ESP32 Board */}
      <group
        position={[-2.4, 0.12, 0.4]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect("esp32");
        }}
      >
        <mesh castShadow>
          <boxGeometry args={[1.05, 0.12, 1.55]} />
          <meshStandardMaterial
            color="#102924"
            emissive={selected === "esp32" ? accent : "#000000"}
            emissiveIntensity={selected === "esp32" ? 0.35 : 0}
          />
        </mesh>
        <mesh position={[0, 0.1, -0.25]}>
          <boxGeometry args={[0.62, 0.1, 0.62]} />
          <meshStandardMaterial color="#cfd5dd" metalness={0.92} roughness={0.2} />
        </mesh>
      </group>

      {/* Mini Drone */}
      <group
        position={[-0.75, 0.2, -0.55]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect("drone");
        }}
      >
        <mesh castShadow>
          <boxGeometry args={[0.75, 0.12, 0.75]} />
          <meshStandardMaterial
            color="#202630"
            emissive={selected === "drone" ? "#75E1D0" : "#000000"}
            emissiveIntensity={selected === "drone" ? 0.4 : 0}
          />
        </mesh>
        {[[-0.6, -0.6], [0.6, -0.6], [-0.6, 0.6], [0.6, 0.6]].map(([x, z], i) => (
          <mesh key={i} position={[x, 0.06, z]}>
            <cylinderGeometry args={[0.26, 0.26, 0.04, 16]} />
            <meshStandardMaterial color="#75E1D0" wireframe />
          </mesh>
        ))}
      </group>

      {/* Kiro Robot */}
      <group
        position={[1.1, 0.52, -0.35]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect("kiro");
        }}
      >
        <mesh castShadow>
          <boxGeometry args={[1.05, 0.9, 0.72]} />
          <meshStandardMaterial
            color="#e7ebf2"
            roughness={0.3}
            emissive={selected === "kiro" ? "#B4ACFF" : "#000000"}
            emissiveIntensity={selected === "kiro" ? 0.25 : 0}
          />
        </mesh>
        <mesh position={[0, 0.05, 0.37]}>
          <planeGeometry args={[0.8, 0.46]} />
          <meshBasicMaterial color="#070a10" />
        </mesh>
        <mesh position={[-0.16, 0.06, 0.38]}>
          <planeGeometry args={[0.14, 0.18]} />
          <meshBasicMaterial color="#B4ACFF" />
        </mesh>
        <mesh position={[0.16, 0.06, 0.38]}>
          <planeGeometry args={[0.14, 0.18]} />
          <meshBasicMaterial color="#B4ACFF" />
        </mesh>
      </group>

      {/* Solar Panel Rig */}
      <group
        position={[2.75, 0.34, 0.45]}
        rotation={[0.38, -0.35, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect("solar");
        }}
      >
        <mesh castShadow>
          <boxGeometry args={[1.45, 0.08, 1.55]} />
          <meshStandardMaterial
            color="#102f63"
            metalness={0.45}
            roughness={0.18}
            emissive={selected === "solar" ? "#F6C86E" : "#000000"}
            emissiveIntensity={selected === "solar" ? 0.25 : 0}
          />
        </mesh>
      </group>

      {/* Oscilloscope Unit */}
      <group
        position={[-2.55, 0.65, -1.25]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect("oscilloscope");
        }}
      >
        <mesh castShadow>
          <boxGeometry args={[1.55, 1.15, 0.85]} />
          <meshStandardMaterial
            color="#262d38"
            roughness={0.4}
            emissive={selected === "oscilloscope" ? "#83F59B" : "#000000"}
            emissiveIntensity={selected === "oscilloscope" ? 0.22 : 0}
          />
        </mesh>
        <mesh position={[-0.18, 0.06, 0.435]}>
          <planeGeometry args={[0.92, 0.62]} />
          <meshBasicMaterial color="#06140c" />
        </mesh>
      </group>

      {/* Breadboard */}
      <mesh position={[0.45, 0.08, 0.95]} castShadow>
        <boxGeometry args={[1.95, 0.12, 0.72]} />
        <meshStandardMaterial color="#f0f2f5" roughness={0.65} />
      </mesh>
    </group>
  );
}

function OscilloscopeCanvas({ wave }: { wave: "sine" | "square" | "pwm" }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let t = 0;

    const draw = () => {
      t += 0.06;
      const w = canvas.width;
      const h = canvas.height;
      ctx.fillStyle = "#06140d";
      ctx.fillRect(0, 0, w, h);

      // Graticule grid
      ctx.strokeStyle = "rgba(131,245,155,0.14)";
      ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 32) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += 24) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // Waveform
      ctx.strokeStyle = "#83F59B";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let x = 0; x < w; x++) {
        const phase = (x / 46) + t;
        let y = h / 2;
        if (wave === "sine") {
          y = h / 2 + Math.sin(phase) * (h * 0.32);
        } else if (wave === "square") {
          y = h / 2 + (Math.sin(phase) >= 0 ? -h * 0.3 : h * 0.3);
        } else {
          const frac = ((phase / (Math.PI * 2)) % 1 + 1) % 1;
          y = h / 2 + (frac < 0.28 ? -h * 0.32 : h * 0.28);
        }
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      raf = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(raf);
  }, [wave]);

  return (
    <canvas
      ref={ref}
      width={360}
      height={120}
      className="w-full h-[110px] rounded-xl border border-[#83F59B]/30"
    />
  );
}

const LAB_CAM_POS: [number, number, number] = [0, 3.8, 7.2];

export function VirtualLab() {
  const router = useRouter();
  const { activeTheme, theme, setTheme } = useTheme();
  const zoomRef = useRef<ZoomActionRef | null>(null);
  const [wheelZoom, setWheelZoom] = useState(false);
  const [selectedId, setSelectedId] = useState("esp32");
  const [lightMode, setLightMode] = useState<"studio" | "night" | "blueprint">("studio");
  const [wave, setWave] = useState<"sine" | "square" | "pwm">("sine");
  const [cmdInput, setCmdInput] = useState("");
  const [logs, setLogs] = useState<string[]>([
    "GK-LAB Virtual Console v4.0 — Safe local command router.",
    "Type 'help' to list supported commands.",
  ]);

  const activeObj = benchObjects.find((o) => o.id === selectedId) ?? benchObjects[0];

  const handleCommand = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = cmdInput.trim().toLowerCase();
    if (!raw) return;
    soundEngine.play("terminal");
    setCmdInput("");

    const push = (...lines: string[]) =>
      setLogs((prev) => [...prev.slice(-14), `> ${raw}`, ...lines]);

    switch (raw) {
      case "help":
        push(
          "Commands: help, about, skills, projects, drone, kiro, solar, home, contact, theme, resume, clear"
        );
        break;
      case "about":
        push(profile.shortBio);
        break;
      case "skills":
        push(skillGroups.map((g) => `${g.code} ${g.title}: ${g.skills.map((s) => s.name).join(", ")}`).join(" | "));
        break;
      case "projects":
        push(projects.map((p) => `${p.index}. ${p.title} (${p.route})`).join(" | "));
        break;
      case "drone":
        push("Opening ESP32 Drone simulation...");
        router.push("/projects/esp32-drone");
        break;
      case "kiro":
        push("Opening Kiro AI Desktop Robot...");
        router.push("/projects/kiro");
        break;
      case "solar":
        push("Opening Smart Solar Power Monitor...");
        router.push("/projects/smart-solar-monitor");
        break;
      case "home":
        push("Opening AI Voice Assistant & Home Automation...");
        router.push("/projects/ai-home-automation");
        break;
      case "contact":
        push("Navigating to Contact section...");
        router.push("/#contact");
        break;
      case "theme": {
        const idx = themes.findIndex((t) => t.id === theme);
        const next = themes[(idx + 1) % themes.length];
        setTheme(next.id);
        push(`Theme cycled to ${next.name}.`);
        break;
      }
      case "resume":
        push(
          profile.resumeUrl
            ? `Resume available at ${profile.resumeUrl}`
            : "No downloadable resume file configured yet."
        );
        break;
      case "clear":
        setLogs(["Console cleared. Type 'help' for commands."]);
        break;
      case "42":
      case "easteregg":
        push("Spark achieved: Every great circuit starts on a breadboard.");
        break;
      default:
        push(`Unknown command '${raw}'. Type 'help' for valid local commands.`);
    }
  };

  return (
    <div className="min-h-screen pt-28 md:pt-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[var(--fg-secondary)] hover:text-[var(--accent)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Exit Laboratory
          </Link>
          <div className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--surface)]/80 p-1">
            {(["studio", "night", "blueprint"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setLightMode(m)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] font-mono-tech uppercase transition-colors",
                  lightMode === m
                    ? "bg-[var(--accent)] text-[var(--accent-fg)]"
                    : "text-[var(--fg-secondary)]"
                )}
              >
                <Lightbulb className="h-3 w-3" />
                {m}
              </button>
            ))}
          </div>
        </div>

        <h1 className="mt-6 font-display text-[clamp(2.4rem,5.5vw,4.5rem)] font-bold tracking-[-0.04em] leading-none">
          Virtual <span className="text-[var(--accent)]">Engineering Lab</span>
        </h1>
        <p className="mt-3 max-w-2xl text-sm md:text-base text-[var(--fg-secondary)]">
          Click any bench object to inspect hardware details, test simulated
          oscilloscope waveforms, or navigate the portfolio with the safe local
          terminal.
        </p>

        {/* Main Bench Grid */}
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="relative h-[420px] md:h-[500px] rounded-3xl border border-[var(--border-subtle)] bg-[#0b1017] overflow-hidden lg:col-span-8">
            <CanvasShell
              camera={{ position: LAB_CAM_POS, fov: 40 }}
              ariaLabel="Interactive 3D electronics laboratory workbench"
            >
              <color
                attach="background"
                args={[lightMode === "blueprint" ? "#081b34" : "#0b1017"]}
              />
              <LabBench3D
                selected={selectedId}
                onSelect={(id) => {
                  soundEngine.play("circuit");
                  setSelectedId(id);
                }}
                lightMode={lightMode}
                accent={activeTheme.swatches[2]}
              />
              <ControlledOrbitRig
                actionRef={zoomRef}
                wheelZoom={wheelZoom}
                defaultPosition={LAB_CAM_POS}
                minDistance={3.0}
                maxDistance={13}
                maxPolarAngle={Math.PI / 2.1}
              />
            </CanvasShell>
            <ZoomControlsHUD
              actionRef={zoomRef}
              wheelZoom={wheelZoom}
              onToggleWheelZoom={() => setWheelZoom((w) => !w)}
              className="bottom-3 right-3"
            />
            <div className="pointer-events-none absolute top-4 left-4 font-mono-tech text-[10px] uppercase tracking-[0.18em] text-white/60">
              Click hardware on desk · Drag to orbit · Use − / + to zoom
            </div>
          </div>

          {/* Right Inspector + Oscilloscope */}
          <div className="flex flex-col gap-5 lg:col-span-4">
            <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface)]/85 p-6">
              <p className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[var(--accent)]">
                {activeObj.kind}
              </p>
              <h2 className="mt-1 font-display text-2xl font-semibold">
                {activeObj.label}
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[var(--fg-secondary)]">
                {activeObj.description}
              </p>
              {activeObj.route && (
                <Link
                  href={activeObj.route}
                  className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent)] hover:underline"
                >
                  Open dedicated 3D demo <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              )}

              <div className="mt-5 flex flex-wrap gap-1.5">
                {benchObjects.map((o) => (
                  <button
                    key={o.id}
                    type="button"
                    onClick={() => setSelectedId(o.id)}
                    className={cn(
                      "rounded-full border px-2.5 py-1 text-[10px]",
                      selectedId === o.id
                        ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                        : "border-[var(--border-subtle)] text-[var(--fg-secondary)]"
                    )}
                  >
                    {o.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface)]/85 p-5">
              <div className="flex items-center justify-between mb-3">
                <span className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#83F59B]">
                  Oscilloscope (SIM)
                </span>
                <div className="flex gap-1">
                  {(["sine", "square", "pwm"] as const).map((w) => (
                    <button
                      key={w}
                      type="button"
                      onClick={() => setWave(w)}
                      className={cn(
                        "rounded px-2 py-0.5 font-mono-tech text-[9px] uppercase",
                        wave === w
                          ? "bg-[#83F59B] text-[#05150a]"
                          : "bg-[var(--bg-secondary)] text-[var(--fg-muted)]"
                      )}
                    >
                      {w}
                    </button>
                  ))}
                </div>
              </div>
              <OscilloscopeCanvas wave={wave} />
            </div>
          </div>
        </div>

        {/* Safe Predefined Terminal */}
        <div className="mt-8 mb-20 rounded-3xl border border-[var(--border-subtle)] bg-[#070b0e] p-6 font-mono-tech text-xs text-[#c7d3dd]">
          <div className="flex items-center gap-2 border-b border-white/10 pb-3 mb-4 text-[10px] uppercase tracking-[0.2em] text-[#75E1D0]">
            <TerminalIcon className="h-3.5 w-3.5" />
            <span>Safe Local Command Console (No OS execution)</span>
          </div>
          <div className="max-h-48 overflow-y-auto space-y-1.5 text-[11px] leading-relaxed mb-4">
            {logs.map((line, i) => (
              <p
                key={i}
                className={
                  line.startsWith(">") ? "text-[#75E1D0]" : "text-[#a1aab6]"
                }
              >
                {line}
              </p>
            ))}
          </div>
          <form onSubmit={handleCommand} className="flex items-center gap-2">
            <span className="text-[#75E1D0]">$</span>
            <input
              type="text"
              value={cmdInput}
              onChange={(e) => setCmdInput(e.target.value)}
              placeholder="Type help, drone, kiro, solar, home, theme..."
              aria-label="Virtual terminal command input"
              className="flex-1 bg-transparent outline-none text-[#f2f4f7] placeholder:text-white/30"
            />
            <button
              type="submit"
              className="rounded-lg border border-[#75E1D0]/40 bg-[#75E1D0]/10 px-3 py-1 text-[10px] uppercase text-[#75E1D0] hover:bg-[#75E1D0] hover:text-[#051412] transition-colors"
            >
              Run
            </button>
          </form>
        </div>
      </div>
      <Footer />
    </div>
  );
}
