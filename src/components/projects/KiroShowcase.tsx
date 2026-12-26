"use client";

import React, { useRef, useState } from "react";
import { ContactShadows } from "@react-three/drei";
import {
  Hand,
  Layers,
  Moon,
  RotateCcw,
  Sun,
  Thermometer,
} from "lucide-react";
import { CanvasShell } from "@/components/three/CanvasShell";
import {
  ControlledOrbitRig,
  ZoomControlsHUD,
  type ZoomActionRef,
} from "@/components/three/CameraZoomRig";
import { RobotModel, type RobotExpression } from "@/components/three/RobotModel";
import { ProductLighting } from "@/components/three/ProductLighting";
import { getProjectBySlug } from "@/data/projects";
import { ProjectCaseStudyShell } from "@/components/projects/ProjectCaseStudyShell";
import { soundEngine } from "@/lib/audio";
import { cn } from "@/lib/utils";

const expressions: RobotExpression[] = [
  "idle",
  "happy",
  "curious",
  "sleepy",
  "surprised",
  "thinking",
  "listening",
  "confused",
];

const KIRO_CAM_POS: [number, number, number] = [2.25, 1.44, 4.9];

export function KiroShowcase() {
  const project = getProjectBySlug("kiro")!;
  const zoomRef = useRef<ZoomActionRef | null>(null);
  const [wheelZoom, setWheelZoom] = useState(false);
  const [expression, setExpression] = useState<RobotExpression>("idle");
  const [shellFinish, setShellFinish] = useState<"white" | "graphite">("white");
  const [explode, setExplode] = useState(0);
  const [tiltAngle, setTiltAngle] = useState(0);
  const [touched, setTouched] = useState(false);
  const [temperature, setTemperature] = useState(25.4);
  const [humidity, setHumidity] = useState(52);

  const triggerTouch = () => {
    soundEngine.play("robotHappy");
    setTouched(true);
    setExpression("happy");
    window.setTimeout(() => setTouched(false), 650);
  };

  const triggerTilt = () => {
    soundEngine.play("robotAlert");
    setTiltAngle((prev) => (prev === 0 ? 14 : prev === 14 ? -14 : 0));
    setExpression("surprised");
  };

  const reset = () => {
    soundEngine.play("click");
    setExpression("idle");
    setShellFinish("white");
    setExplode(0);
    setTiltAngle(0);
    setTemperature(25.4);
    setHumidity(52);
  };

  return (
    <ProjectCaseStudyShell
      project={project}
      interactiveStage={
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* 3D Robot Stage */}
          <div className="relative h-[440px] md:h-[540px] rounded-none border border-[var(--border-subtle)] bg-[#090909] overflow-hidden lg:col-span-8">
            <div className="pointer-events-none absolute top-4 left-4 z-10 rounded-full border border-white/20 bg-black/55 px-3 py-1 font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#C8C9CC]">
              Drag to orbit
            </div>

            <div className="pointer-events-none absolute top-4 right-4 z-10 rounded-xl border border-white/10 bg-black/60 px-3 py-2 font-mono-tech text-[9px] text-white/85 flex items-center gap-3">
              <span className="flex items-center gap-1">
                <Thermometer className="h-3 w-3 text-[#C8C9CC]" />
                {temperature.toFixed(1)}°C
              </span>
              <span>{humidity}% RH (SIM)</span>
            </div>

            <CanvasShell
              camera={{ position: KIRO_CAM_POS, fov: 36 }}
              ariaLabel="Interactive Kiro AI desktop robot 3D model with animated OLED face"
            >
              <color attach="background" args={["#111214"]} />
              <ProductLighting/>
              <ambientLight intensity={0.48} />
              <directionalLight position={[-4, 7, 6]} intensity={2.5} castShadow />
              <directionalLight position={[4, 2, -3]} intensity={1.35} color="#d4e1fc" />
              <RobotModel
                expression={expression}
                shellFinish={shellFinish}
                explode={explode}
                tiltAngle={tiltAngle}
                touched={touched}
                temperature={temperature}
                humidity={humidity}
                accent={project.accent}
              />
              <ContactShadows position={[0, -1.24, 0]} opacity={0.45} scale={7} blur={2} />
              <ControlledOrbitRig
                actionRef={zoomRef}
                wheelZoom={wheelZoom}
                defaultPosition={KIRO_CAM_POS}
                fitAspect={.97}
                minDistance={2.2}
                maxDistance={10}
              />
            </CanvasShell>

            <ZoomControlsHUD
              actionRef={zoomRef}
              wheelZoom={wheelZoom}
              onToggleWheelZoom={() => setWheelZoom((w) => !w)}
              className="bottom-3 right-3"
            />
          </div>

          {/* Kiro Control Deck */}
          <div className="flex flex-col justify-between rounded-none border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-6 lg:col-span-4 space-y-5">
            <div>
              <p className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#C8C9CC]">
                OLED Expression Deck (Sim)
              </p>

              {/* Quick Actions */}
              <div className="mt-4 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.play(expression === "sleepy" ? "robotHappy" : "robotSleep");
                    setExpression(expression === "sleepy" ? "curious" : "sleepy");
                  }}
                  className="flex items-center justify-center gap-2 rounded-xl border border-[#C8C9CC]/50 bg-[#C8C9CC]/15 px-3 py-2.5 text-xs font-semibold text-[#F4F2ED] transition-transform active:scale-95"
                >
                  {expression === "sleepy" ? (
                    <>
                      <Sun className="h-3.5 w-3.5" /> Wake Up
                    </>
                  ) : (
                    <>
                      <Moon className="h-3.5 w-3.5" /> Sleep
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={triggerTouch}
                  className="flex items-center justify-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-secondary)] px-3 py-2.5 text-xs font-medium text-[var(--fg)] transition-colors hover:border-[#C8C9CC] active:scale-95"
                >
                  <Hand className="h-3.5 w-3.5 text-[#C8C9CC]" /> Touch
                </button>
                <button
                  type="button"
                  onClick={triggerTilt}
                  className="flex items-center justify-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-secondary)] px-3 py-2.5 text-xs font-medium text-[var(--fg)] transition-colors hover:border-[#C8C9CC]"
                >
                  MPU Tilt ({tiltAngle}°)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.play("circuit");
                    setExplode((e) => (e > 0.4 ? 0 : 1));
                  }}
                  className={cn(
                    "flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-medium transition-colors",
                    explode > 0.4
                      ? "border-[#C8C9CC] bg-[#C8C9CC]/20 text-[#F4F2ED]"
                      : "border-[var(--border-strong)] bg-[var(--bg-secondary)] text-[var(--fg)]"
                  )}
                >
                  <Layers className="h-3.5 w-3.5" />
                  {explode > 0.4 ? "Assemble" : "Show Hardware"}
                </button>
              </div>

              {/* 8 Expressions Grid */}
              <p className="mt-5 font-mono-tech text-[9px] uppercase tracking-[0.18em] text-[var(--fg-muted)]">
                Select Mood State
              </p>
              <div className="mt-2 grid grid-cols-2 gap-1.5">
                {expressions.map((exp) => (
                  <button
                    key={exp}
                    type="button"
                    onClick={() => {
                      soundEngine.play(exp === "sleepy" ? "robotSleep" : "click");
                      setExpression(exp);
                    }}
                    className={cn(
                      "rounded-lg border px-2.5 py-1.5 text-[11px] font-medium capitalize transition-colors",
                      expression === exp
                        ? "border-[#C8C9CC] bg-[#C8C9CC] text-[#090909]"
                        : "border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-[var(--fg-secondary)] hover:text-[var(--fg)]"
                    )}
                  >
                    {exp}
                  </button>
                ))}
              </div>

              {/* Shell Finish */}
              <div className="mt-5 flex items-center justify-between">
                <span className="font-mono-tech text-[10px] uppercase text-[var(--fg-muted)]">
                  Enclosure Finish
                </span>
                <div className="inline-flex rounded-full border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-0.5">
                  {(["white", "graphite"] as const).map((finish) => (
                    <button
                      key={finish}
                      type="button"
                      onClick={() => setShellFinish(finish)}
                      className={cn(
                        "rounded-full px-3 py-1 text-[10px] font-medium capitalize transition-colors",
                        shellFinish === finish
                          ? "bg-[#C8C9CC] text-[#090909]"
                          : "text-[var(--fg-secondary)]"
                      )}
                    >
                      {finish}
                    </button>
                  ))}
                </div>
              </div>

              {/* Simulated DHT11 sliders */}
              <div className="mt-4 space-y-2.5">
                <div>
                  <div className="flex justify-between font-mono-tech text-[9px] text-[var(--fg-muted)]">
                    <span>SIM TEMP (DHT11)</span>
                    <span>{temperature.toFixed(1)}°C</span>
                  </div>
                  <input
                    type="range"
                    min={15}
                    max={40}
                    step={0.5}
                    value={temperature}
                    onChange={(e) => setTemperature(parseFloat(e.target.value))}
                    className="mt-1 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/20 accent-[#C8C9CC]"
                  />
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={reset}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-secondary)] py-2.5 text-xs font-medium text-[var(--fg-secondary)] hover:border-[#C8C9CC] hover:text-[#F4F2ED]"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset Robot
            </button>
          </div>
        </div>
      }
    />
  );
}
