"use client";

import React, { useRef, useState } from "react";
import { ContactShadows } from "@react-three/drei";
import { Layers, PlaneLanding, PlaneTakeoff, RotateCcw, Wifi } from "lucide-react";
import { CanvasShell } from "@/components/three/CanvasShell";
import { ProductLighting } from "@/components/three/ProductLighting";
import {
  ControlledOrbitRig,
  ZoomControlsHUD,
  type ZoomActionRef,
} from "@/components/three/CameraZoomRig";
import { DroneModel } from "@/components/three/DroneModel";
import { getProjectBySlug } from "@/data/projects";
import { ProjectCaseStudyShell } from "@/components/projects/ProjectCaseStudyShell";
import { soundEngine } from "@/lib/audio";
import { cn } from "@/lib/utils";

const DRONE_CAM_POS: [number, number, number] = [4.2, 3.2, 5.2];

export function DroneShowcase() {
  const project = getProjectBySlug("esp32-drone")!;
  const zoomRef = useRef<ZoomActionRef | null>(null);
  const [wheelZoom, setWheelZoom] = useState(false);
  const [flying, setFlying] = useState(false);
  const [throttle, setThrottle] = useState(45);
  const [pitch, setPitch] = useState(0);
  const [roll, setRoll] = useState(0);
  const [yaw, setYaw] = useState(0);
  const [explode, setExplode] = useState(0);
  const [wireframe, setWireframe] = useState(false);

  const altitude = flying ? (0.8 + (throttle / 100) * 3.4).toFixed(2) : "0.00";
  const batteryPct = Math.max(18, Math.round(94 - (flying ? throttle * 0.14 : 0)));
  const motorRpm = flying
    ? Math.round(3200 + throttle * 98)
    : Math.round(throttle * 8);

  const reset = () => {
    soundEngine.play("click");
    setFlying(false);
    setThrottle(45);
    setPitch(0);
    setRoll(0);
    setYaw(0);
    setExplode(0);
    setWireframe(false);
  };

  return (
    <ProjectCaseStudyShell
      project={project}
      interactiveStage={
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* 3D Aviation Stage */}
          <div className="relative h-[440px] md:h-[540px] rounded-none border border-[var(--border-subtle)] bg-[#090909] overflow-hidden lg:col-span-8">
            <div className="pointer-events-none absolute top-4 left-4 z-10 flex items-center gap-2 rounded-full border border-[#4878FF]/40 bg-black/55 px-3 py-1 font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#4878FF]">
              <Wifi className="h-3 w-3" />
              {flying ? "Airborne" : "On pad"}
            </div>

            {/* Simulated Telemetry Overlay */}
            <div className="pointer-events-none absolute top-4 right-4 z-10 grid grid-cols-3 gap-2 rounded-xl border border-white/10 bg-black/60 backdrop-blur-md px-3 py-2 font-mono-tech text-[9px] text-white/85">
              <div>
                <span className="block text-white/45">ALT (SIM)</span>
                <span className="text-[#4878FF] text-xs">{altitude}m</span>
              </div>
              <div>
                <span className="block text-white/45">BAT (SIM)</span>
                <span className="text-xs">{batteryPct}%</span>
              </div>
              <div>
                <span className="block text-white/45">RPM (SIM)</span>
                <span className="text-xs">{motorRpm}</span>
              </div>
            </div>

            <CanvasShell
              camera={{ position: DRONE_CAM_POS, fov: 38 }}
              ariaLabel="Interactive conceptual ESP32 quadcopter 3D simulation"
            >
              <color attach="background" args={["#06090d"]} />
              <ProductLighting/>
              <ambientLight intensity={0.5} />
              <directionalLight position={[6, 10, 5]} intensity={2.2} castShadow />
              <directionalLight position={[-5, 3, -4]} intensity={0.9} color="#4878FF" />
              <DroneModel
                flying={flying}
                throttle={throttle}
                pitch={pitch}
                roll={roll}
                yaw={yaw}
                explode={explode}
                wireframe={wireframe}
                accent={project.accent}
              />
              <ContactShadows position={[0, -0.01, 0]} opacity={0.5} scale={10} blur={2} />
              <ControlledOrbitRig
                actionRef={zoomRef}
                wheelZoom={wheelZoom}
                defaultPosition={DRONE_CAM_POS}
                fitAspect={1.32}
                minDistance={2.5}
                maxDistance={12}
                maxPolarAngle={Math.PI / 2.05}
              />
            </CanvasShell>

            <ZoomControlsHUD
              actionRef={zoomRef}
              wheelZoom={wheelZoom}
              onToggleWheelZoom={() => setWheelZoom((w) => !w)}
              className="bottom-3 right-3"
            />

            <div className="pointer-events-none absolute bottom-3 left-4 font-mono-tech text-[9px] uppercase tracking-[0.18em] text-white/50">
              Drag to orbit
            </div>
          </div>

          {/* Flight Simulation Controls Panel */}
          <div className="flex flex-col justify-between rounded-none border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-6 lg:col-span-4 space-y-5">
            <div>
              <p className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#4878FF]">
                Virtual Flight Console (Sim)
              </p>

              <div className="mt-4 grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.play(flying ? "click" : "droneStart");
                    setFlying((f) => !f);
                  }}
                  className={cn(
                    "flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-xs font-semibold transition-all active:scale-95",
                    flying
                      ? "border-amber-400/60 bg-amber-400/15 text-amber-200"
                      : "border-[#4878FF] bg-[#4878FF] text-[#F4F2ED]"
                  )}
                >
                  {flying ? (
                    <>
                      <PlaneLanding className="h-4 w-4" /> Land
                    </>
                  ) : (
                    <>
                      <PlaneTakeoff className="h-4 w-4" /> Takeoff
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.play("circuit");
                    setWireframe((w) => !w);
                  }}
                  className={cn(
                    "flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-xs font-medium transition-all",
                    wireframe
                      ? "border-[#4878FF] bg-[#4878FF]/15 text-[#4878FF]"
                      : "border-[var(--border-strong)] bg-[var(--bg-secondary)] text-[var(--fg)]"
                  )}
                >
                  <Layers className="h-4 w-4" />
                  {wireframe ? "Solid" : "Wireframe"}
                </button>
              </div>

              <div className="mt-6 space-y-4">
                {[
                  { label: "Throttle", value: throttle, min: 0, max: 100, unit: "%", set: setThrottle },
                  { label: "Pitch", value: pitch, min: -20, max: 20, unit: "°", set: setPitch },
                  { label: "Roll", value: roll, min: -20, max: 20, unit: "°", set: setRoll },
                  { label: "Yaw", value: yaw, min: -180, max: 180, unit: "°", set: setYaw },
                  { label: "Exploded View", value: Math.round(explode * 100), min: 0, max: 100, unit: "%", set: (v: number) => setExplode(v / 100) },
                ].map((ctrl) => (
                  <div key={ctrl.label}>
                    <div className="flex justify-between font-mono-tech text-[10px] uppercase text-[var(--fg-secondary)]">
                      <span>{ctrl.label}</span>
                      <span className="text-[#4878FF]">
                        {ctrl.value}
                        {ctrl.unit}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={ctrl.min}
                      max={ctrl.max}
                      value={ctrl.value}
                      onChange={(e) => ctrl.set(parseFloat(e.target.value))}
                      aria-label={ctrl.label}
                      className="mt-1.5 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/20 accent-[#4878FF]"
                    />
                  </div>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={reset}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-secondary)] py-2.5 text-xs font-medium text-[var(--fg-secondary)] transition-colors hover:border-[#4878FF] hover:text-[#4878FF]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Simulation
            </button>
          </div>
        </div>
      }
    />
  );
}
