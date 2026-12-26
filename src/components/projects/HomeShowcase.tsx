"use client";

import React, { useRef, useState } from "react";
import {
  DoorOpen,
  Fan,
  Lamp,
  Mic,
  Monitor,
  Moon,
  Sun,
  Wifi,
} from "lucide-react";
import { CanvasShell } from "@/components/three/CanvasShell";
import {
  ControlledOrbitRig,
  ZoomControlsHUD,
  type ZoomActionRef,
} from "@/components/three/CameraZoomRig";
import { HomeModel } from "@/components/three/HomeModel";
import { getProjectBySlug } from "@/data/projects";
import { ProjectCaseStudyShell } from "@/components/projects/ProjectCaseStudyShell";
import { soundEngine } from "@/lib/audio";
import { cn } from "@/lib/utils";

const personalities = ["Concise Engineer", "Friendly Companion", "Energy Saver"] as const;

const HOME_CAM_POS: [number, number, number] = [5.2, 4.4, 6.2];

export function HomeShowcase() {
  const project = getProjectBySlug("ai-home-automation")!;
  const zoomRef = useRef<ZoomActionRef | null>(null);
  const [wheelZoom, setWheelZoom] = useState(false);
  const [livingLight, setLivingLight] = useState(true);
  const [bedroomLight, setBedroomLight] = useState(false);
  const [workspaceLight, setWorkspaceLight] = useState(true);
  const [fanSpeed, setFanSpeed] = useState(2);
  const [doorOpen, setDoorOpen] = useState(false);
  const [applianceOn, setApplianceOn] = useState(true);
  const [isNight, setIsNight] = useState(true);
  const [mode, setMode] = useState<"online" | "offline">("offline");
  const [personality, setPersonality] = useState<(typeof personalities)[number]>("Concise Engineer");
  const [selectedRoom, setSelectedRoom] = useState<string | null>("hub");
  const [assistantLog, setAssistantLog] = useState(
    "Ready. Click any simulated voice command below — no microphone permission required."
  );
  const [assistantActive, setAssistantActive] = useState(false);

  const watts =
    (livingLight ? 18 : 0) +
    (bedroomLight ? 14 : 0) +
    (workspaceLight ? 22 : 0) +
    fanSpeed * 28 +
    (applianceOn ? 85 : 0);

  const runCommand = (label: string, action: () => void, reply: string) => {
    soundEngine.play("circuit");
    setAssistantActive(true);
    action();
    const prefix = mode === "offline" ? "[LOCAL]" : "[CLOUD]";
    setAssistantLog(`${prefix} "${label}" → ${reply}`);
    window.setTimeout(() => setAssistantActive(false), 1200);
  };

  return (
    <ProjectCaseStudyShell
      project={project}
      interactiveStage={
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* 3D House Cutaway */}
          <div className="relative h-[440px] md:h-[540px] rounded-none border border-[var(--border-subtle)] overflow-hidden lg:col-span-8">
            <div className="pointer-events-none absolute top-4 left-4 z-10 flex items-center gap-2 rounded-full border border-[#66B9FF]/45 bg-black/60 px-3 py-1 font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#66B9FF]">
              <Wifi className="h-3 w-3" />
              ESP32-S3 · {mode.toUpperCase()} SIM
            </div>
            <div className="pointer-events-none absolute top-4 right-4 z-10 rounded-xl border border-white/10 bg-black/60 px-3 py-2 font-mono-tech text-[10px] text-white/85">
              LOAD: <span className="text-[#66B9FF]">{watts} W</span> (SIM)
            </div>

            <CanvasShell
              camera={{ position: HOME_CAM_POS, fov: 38 }}
              ariaLabel="Interactive 3D smart home automation cutaway"
            >
              <color attach="background" args={[isNight ? "#070c16" : "#1a2333"]} />
              <ambientLight intensity={isNight ? 0.36 : 0.78} />
              <HomeModel
                livingLight={livingLight}
                bedroomLight={bedroomLight}
                workspaceLight={workspaceLight}
                fanSpeed={fanSpeed}
                doorOpen={doorOpen}
                applianceOn={applianceOn}
                isNight={isNight}
                selectedRoom={selectedRoom}
                assistantActive={assistantActive}
                accent={project.accent}
              />
              <ControlledOrbitRig
                actionRef={zoomRef}
                wheelZoom={wheelZoom}
                defaultPosition={HOME_CAM_POS}
                fitAspect={1.32}
                minDistance={3.2}
                maxDistance={13}
                maxPolarAngle={Math.PI / 2.1}
              />
            </CanvasShell>

            <ZoomControlsHUD
              actionRef={zoomRef}
              wheelZoom={wheelZoom}
              onToggleWheelZoom={() => setWheelZoom((w) => !w)}
              className="bottom-24 right-4"
            />

            {/* Simulated Assistant Response Bar */}
            <div className="glass-panel absolute bottom-4 left-4 right-4 rounded-xl px-4 py-3 flex items-center gap-3">
              <span
                className={cn(
                  "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#66B9FF]/60",
                  assistantActive ? "bg-[#66B9FF] text-[#051221]" : "bg-[#66B9FF]/15 text-[#66B9FF]"
                )}
              >
                <Mic className="h-4 w-4" />
              </span>
              <p className="text-xs text-[var(--fg)] leading-snug">
                <span className="font-mono-tech text-[9px] uppercase text-[#66B9FF] mr-2">
                  {personality}
                </span>
                {assistantLog}
              </p>
            </div>
          </div>

          {/* Virtual Home Controls */}
          <div className="flex flex-col justify-between rounded-none border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-6 lg:col-span-4 space-y-5">
            <div>
              <div className="flex items-center justify-between">
                <p className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#66B9FF]">
                  Room &amp; Voice Controls
                </p>
                <button
                  type="button"
                  onClick={() => setIsNight((n) => !n)}
                  className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] px-2.5 py-1 text-[10px]"
                >
                  {isNight ? <Moon className="h-3 w-3" /> : <Sun className="h-3 w-3" />}
                  {isNight ? "Night" : "Day"}
                </button>
              </div>

              {/* Online / Offline Toggle */}
              <div className="mt-3 grid grid-cols-2 gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-1">
                {(["offline", "online"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMode(m)}
                    className={cn(
                      "rounded-lg py-1.5 text-[11px] font-medium uppercase font-mono-tech transition-colors",
                      mode === m
                        ? "bg-[#66B9FF] text-[#041326]"
                        : "text-[var(--fg-secondary)]"
                    )}
                  >
                    {m}
                  </button>
                ))}
              </div>

              {/* Direct Device Switches */}
              <div className="mt-4 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedRoom("living");
                    setLivingLight((v) => !v);
                  }}
                  className={cn(
                    "flex items-center gap-2 rounded-xl border px-3 py-2.5 text-xs",
                    livingLight
                      ? "border-[#66B9FF] bg-[#66B9FF]/15 text-[#66B9FF]"
                      : "border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-[var(--fg-secondary)]"
                  )}
                >
                  <Lamp className="h-3.5 w-3.5" /> Living
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedRoom("bedroom");
                    setBedroomLight((v) => !v);
                  }}
                  className={cn(
                    "flex items-center gap-2 rounded-xl border px-3 py-2.5 text-xs",
                    bedroomLight
                      ? "border-[#66B9FF] bg-[#66B9FF]/15 text-[#66B9FF]"
                      : "border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-[var(--fg-secondary)]"
                  )}
                >
                  <Lamp className="h-3.5 w-3.5" /> Bedroom
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedRoom("workspace");
                    setApplianceOn((v) => !v);
                  }}
                  className={cn(
                    "flex items-center gap-2 rounded-xl border px-3 py-2.5 text-xs",
                    applianceOn
                      ? "border-[#66B9FF] bg-[#66B9FF]/15 text-[#66B9FF]"
                      : "border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-[var(--fg-secondary)]"
                  )}
                >
                  <Monitor className="h-3.5 w-3.5" /> Desk Load
                </button>
                <button
                  type="button"
                  onClick={() => setDoorOpen((v) => !v)}
                  className={cn(
                    "flex items-center gap-2 rounded-xl border px-3 py-2.5 text-xs",
                    doorOpen
                      ? "border-[#66B9FF] bg-[#66B9FF]/15 text-[#66B9FF]"
                      : "border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-[var(--fg-secondary)]"
                  )}
                >
                  <DoorOpen className="h-3.5 w-3.5" /> Door {doorOpen ? "Open" : "Shut"}
                </button>
              </div>

              {/* Fan Speed */}
              <div className="mt-4">
                <div className="flex justify-between font-mono-tech text-[10px] uppercase text-[var(--fg-secondary)]">
                  <span className="inline-flex items-center gap-1.5">
                    <Fan className="h-3 w-3 text-[#66B9FF]" /> Fan Speed
                  </span>
                  <span>Level {fanSpeed} / 3</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={3}
                  step={1}
                  value={fanSpeed}
                  onChange={(e) => setFanSpeed(parseInt(e.target.value, 10))}
                  className="mt-1.5 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/20 accent-[#4878FF]"
                />
              </div>

              {/* Clickable Voice Command Chips */}
              <p className="mt-5 font-mono-tech text-[9px] uppercase tracking-[0.18em] text-[var(--fg-muted)]">
                Simulated Voice Commands
              </p>
              <div className="mt-2 flex flex-col gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    runCommand(
                      "Lights off — sleep mode",
                      () => {
                        setLivingLight(false);
                        setBedroomLight(false);
                        setWorkspaceLight(false);
                        setIsNight(true);
                        setFanSpeed(1);
                      },
                      "Dimmed all virtual rooms and set fan to quiet speed 1."
                    )
                  }
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3 py-2 text-left text-[11px] text-[var(--fg)] hover:border-[#66B9FF]"
                >
                  “Lights off — sleep mode”
                </button>
                <button
                  type="button"
                  onClick={() =>
                    runCommand(
                      "Prepare workspace",
                      () => {
                        setWorkspaceLight(true);
                        setApplianceOn(true);
                        setSelectedRoom("workspace");
                      },
                      "Workspace lamp and virtual workstation powered ON."
                    )
                  }
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3 py-2 text-left text-[11px] text-[var(--fg)] hover:border-[#66B9FF]"
                >
                  “Prepare workspace”
                </button>
                <button
                  type="button"
                  onClick={() =>
                    runCommand(
                      "Unlock front door",
                      () => setDoorOpen((d) => !d),
                      "Toggled virtual door state safely inside simulation."
                    )
                  }
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3 py-2 text-left text-[11px] text-[var(--fg)] hover:border-[#66B9FF]"
                >
                  “Toggle virtual door”
                </button>
              </div>
            </div>

            <div>
              <p className="font-mono-tech text-[9px] uppercase text-[var(--fg-muted)] mb-1.5">
                Assistant Personality
              </p>
              <div className="flex flex-wrap gap-1.5">
                {personalities.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPersonality(p)}
                    className={cn(
                      "rounded-full border px-2.5 py-1 text-[10px]",
                      personality === p
                        ? "border-[#66B9FF] bg-[#66B9FF]/20 text-[#66B9FF]"
                        : "border-[var(--border-subtle)] text-[var(--fg-secondary)]"
                    )}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      }
    />
  );
}
