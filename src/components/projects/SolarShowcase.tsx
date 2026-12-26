"use client";

import React, { useMemo, useRef, useState } from "react";
import { Layers, Lightbulb, Moon, RotateCcw, Sun, Zap } from "lucide-react";
import { CanvasShell } from "@/components/three/CanvasShell";
import {
  ControlledOrbitRig,
  ZoomControlsHUD,
  type ZoomActionRef,
} from "@/components/three/CameraZoomRig";
import { SolarModel } from "@/components/three/SolarModel";
import { getProjectBySlug } from "@/data/projects";
import { ProjectCaseStudyShell } from "@/components/projects/ProjectCaseStudyShell";
import { soundEngine } from "@/lib/audio";
import { cn } from "@/lib/utils";

const SOLAR_CAM_POS: [number, number, number] = [0.4, 3.6, 6.2];

export function SolarShowcase() {
  const project = getProjectBySlug("smart-solar-monitor")!;
  const zoomRef = useRef<ZoomActionRef | null>(null);
  const [wheelZoom, setWheelZoom] = useState(false);
  const [sunlight, setSunlight] = useState(72);
  const [isNight, setIsNight] = useState(false);
  const [loadOn, setLoadOn] = useState(true);
  const [showEnergyFlow, setShowEnergyFlow] = useState(true);
  const [batteryPct, setBatteryPct] = useState(68);
  const [explode, setExplode] = useState(0);

  // Internally consistent DEMO power model
  const voltage = isNight ? 0.0 : 12.1 + (sunlight / 100) * 5.8;
  const solarCurrent = isNight ? 0.0 : (sunlight / 100) * 1.45;
  const solarPower = voltage * solarCurrent;
  const loadPower = loadOn ? 6.4 : 0.0;
  const netPower = solarPower - loadPower;

  // Deterministic curve for demo historical power chart
  const chartPoints = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 12; i++) {
      const x = (i / 12) * 320;
      const bell = Math.sin((i / 12) * Math.PI);
      const val = isNight ? 4 : 8 + bell * (sunlight / 100) * 76;
      const y = 92 - val;
      pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
    return pts.join(" ");
  }, [sunlight, isNight]);

  const reset = () => {
    soundEngine.play("click");
    setSunlight(72);
    setIsNight(false);
    setLoadOn(true);
    setShowEnergyFlow(true);
    setBatteryPct(68);
    setExplode(0);
  };

  return (
    <ProjectCaseStudyShell
      project={project}
      interactiveStage={
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* 3D Solar Scene */}
            <div className="relative h-[440px] md:h-[520px] rounded-none border border-[var(--border-subtle)] overflow-hidden lg:col-span-8">
              <div className="pointer-events-none absolute top-4 left-4 z-10 rounded-full border border-[#F6C86E]/45 bg-black/60 px-3 py-1 font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#F6C86E]">
                DEMO DATA · {isNight ? "NIGHT MODE" : `SOLAR ${sunlight}%`}
              </div>

              <CanvasShell
                camera={{ position: SOLAR_CAM_POS, fov: 40 }}
                ariaLabel="Interactive Smart Solar Power Monitor 3D simulation"
              >
                <color attach="background" args={[isNight ? "#070b14" : "#12151e"]} />
                <ambientLight intensity={isNight ? 0.35 : 0.72} />
                <SolarModel
                  sunlight={sunlight}
                  isNight={isNight}
                  loadOn={loadOn}
                  showEnergyFlow={showEnergyFlow}
                  batteryPct={batteryPct}
                  voltage={voltage}
                  current={solarCurrent}
                  power={solarPower}
                  explode={explode}
                  accent={project.accent}
                />
                <ControlledOrbitRig
                  actionRef={zoomRef}
                  wheelZoom={wheelZoom}
                  defaultPosition={SOLAR_CAM_POS}
                  fitAspect={1.3}
                  minDistance={2.8}
                  maxDistance={12}
                  maxPolarAngle={Math.PI / 2.1}
                />
              </CanvasShell>

              <ZoomControlsHUD
                actionRef={zoomRef}
                wheelZoom={wheelZoom}
                onToggleWheelZoom={() => setWheelZoom((w) => !w)}
                className="bottom-3 right-3"
              />
            </div>

            {/* Solar Controls */}
            <div className="flex flex-col justify-between rounded-none border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-6 lg:col-span-4 space-y-5">
              <div>
                <p className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#F6C86E]">
                  Solar Demo Controls
                </p>

                <div className="mt-4 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.play("click");
                      setIsNight((n) => !n);
                    }}
                    className={cn(
                      "flex items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-semibold transition-colors",
                      isNight
                        ? "border-indigo-400/60 bg-indigo-500/20 text-indigo-200"
                        : "border-[#F6C86E] bg-[#F6C86E] text-[#1a1304]"
                    )}
                  >
                    {isNight ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
                    {isNight ? "Night" : "Day"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.play("circuit");
                      setLoadOn((l) => !l);
                    }}
                    className={cn(
                      "flex items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-medium transition-colors",
                      loadOn
                        ? "border-[#83F59B]/70 bg-[#83F59B]/15 text-[#83F59B]"
                        : "border-[var(--border-strong)] bg-[var(--bg-secondary)] text-[var(--fg-secondary)]"
                    )}
                  >
                    <Lightbulb className="h-3.5 w-3.5" />
                    Load {loadOn ? "ON" : "OFF"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowEnergyFlow((f) => !f)}
                    className={cn(
                      "flex items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-medium",
                      showEnergyFlow
                        ? "border-[#F6C86E]/60 bg-[#F6C86E]/15 text-[#F6C86E]"
                        : "border-[var(--border-strong)] bg-[var(--bg-secondary)] text-[var(--fg-secondary)]"
                    )}
                  >
                    <Zap className="h-3.5 w-3.5" /> Flow
                  </button>
                  <button
                    type="button"
                    onClick={() => setExplode((e) => (e > 0.4 ? 0 : 1))}
                    className="flex items-center justify-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-secondary)] py-2.5 text-xs font-medium"
                  >
                    <Layers className="h-3.5 w-3.5" /> {explode > 0.4 ? "Assemble" : "Explode"}
                  </button>
                </div>

                <div className="mt-6 space-y-4">
                  <div>
                    <div className="flex justify-between font-mono-tech text-[10px] uppercase text-[var(--fg-secondary)]">
                      <span>Sunlight Intensity</span>
                      <span className="text-[#F6C86E]">{sunlight}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={sunlight}
                      onChange={(e) => {
                        setIsNight(false);
                        setSunlight(parseInt(e.target.value, 10));
                      }}
                      className="mt-1.5 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/20 accent-[#D9B472]"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between font-mono-tech text-[10px] uppercase text-[var(--fg-secondary)]">
                      <span>Battery Level (Sim)</span>
                      <span className="text-[#83F59B]">{batteryPct}%</span>
                    </div>
                    <input
                      type="range"
                      min={10}
                      max={100}
                      value={batteryPct}
                      onChange={(e) => setBatteryPct(parseInt(e.target.value, 10))}
                      className="mt-1.5 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/20 accent-[#83F59B]"
                    />
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={reset}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-secondary)] py-2.5 text-xs font-medium text-[var(--fg-secondary)] hover:border-[#F6C86E] hover:text-[#F6C86E]"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reset Demo
              </button>
            </div>
          </div>

          {/* Simulated Web Dashboard Readout */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 rounded-none border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-6 md:p-8">
            <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: "Solar Voltage", value: `${voltage.toFixed(1)} V`, color: "#F6C86E" },
                { label: "Solar Current", value: `${solarCurrent.toFixed(2)} A`, color: "#F6C86E" },
                { label: "Generation", value: `${solarPower.toFixed(1)} W`, color: "#83F59B" },
                {
                  label: "Net Balance",
                  value: `${netPower >= 0 ? "+" : ""}${netPower.toFixed(1)} W`,
                  color: netPower >= 0 ? "#83F59B" : "#ff8585",
                },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)]/80 p-4"
                >
                  <p className="font-mono-tech text-[9px] uppercase text-[var(--fg-muted)]">
                    {stat.label} (DEMO)
                  </p>
                  <p className="mt-2 font-display text-2xl font-semibold" style={{ color: stat.color }}>
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>
            <div className="lg:col-span-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)]/80 p-4">
              <div className="flex justify-between font-mono-tech text-[9px] uppercase text-[var(--fg-muted)] mb-2">
                <span>Simulated Irradiance Profile</span>
                <span className="text-[#F6C86E]">DEMO</span>
              </div>
              <svg viewBox="0 0 320 96" className="w-full h-24">
                <line x1="0" y1="90" x2="320" y2="90" stroke="rgba(255,255,255,0.12)" />
                <polyline
                  fill="none"
                  stroke="#F6C86E"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                  points={chartPoints}
                />
              </svg>
            </div>
          </div>
        </div>
      }
    />
  );
}
