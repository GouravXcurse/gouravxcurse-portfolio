"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowUpRight,
  Box,
  Cpu,
  List,
  Radio,
  Search,
  Sparkles,
  Terminal,
  Wrench,
  X,
} from "lucide-react";
import { CanvasShell } from "@/components/three/CanvasShell";
import {
  ControlledOrbitRig,
  ZoomControlsHUD,
  type ZoomActionRef,
} from "@/components/three/CameraZoomRig";
import { MotherboardModel } from "@/components/three/MotherboardModel";
import { SkillCoreVisualizer } from "@/components/skills/SkillCoreVisualizer";
import { FadeUp } from "@/components/animations/MotionPrimitives";
import { allSkills, skillGroups, type SkillStatus } from "@/data/skills";
import { projects } from "@/data/projects";
import { useTheme } from "@/hooks/useTheme";
import { soundEngine } from "@/lib/audio";
import { cn } from "@/lib/utils";

const STATUS_TAG: Record<SkillStatus, string> = {
  "Applied in Projects": "APPLIED",
  Exploring: "EXPLORING",
  Learning: "LEARNING",
};

const GROUP_META: Record<
  string,
  { subtitle: string; icon: React.ReactNode }
> = {
  programming: {
    subtitle: "Firmware Execution Pipeline",
    icon: <Terminal className="h-4 w-4" />,
  },
  microcontrollers: {
    subtitle: "Core Silicon & Bus Matrix",
    icon: <Cpu className="h-4 w-4" />,
  },
  electronics: {
    subtitle: "Dual-Channel Signal Probe",
    icon: <Wrench className="h-4 w-4" />,
  },
  communication: {
    subtitle: "Protocol Timing Analyzer",
    icon: <Radio className="h-4 w-4" />,
  },
  advanced: {
    subtitle: "3D Vector Kinematics Lattice",
    icon: <Sparkles className="h-4 w-4" />,
  },
};

const BOARD_CAM_POS: [number, number, number] = [0, 4.9, 6.2];

export function SkillsMotherboardSection() {
  const { activeTheme } = useTheme();
  const accent = activeTheme.swatches[2];
  const boardZoomRef = useRef<ZoomActionRef | null>(null);
  const [wheelZoom, setWheelZoom] = useState(false);
  const [selectedId, setSelectedId] = useState<string>("microcontrollers");
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [mode, setMode] = useState<"interactive" | "all">("interactive");
  const [show3D, setShow3D] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const activeGroup =
    skillGroups.find((g) => g.id === selectedId) ?? skillGroups[1];
  const activeMeta = GROUP_META[activeGroup.id] ?? GROUP_META.microcontrollers;

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return null;
    return allSkills.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.summary.toLowerCase().includes(q) ||
        s.status.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  return (
    <section
      id="skills"
      className="relative hairline-t bg-[var(--bg)]/58 backdrop-blur-[4px] py-24 md:py-32 px-6 sm:px-10 md:px-14"
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <FadeUp>
            <p className="font-mono-tech text-[11px] uppercase tracking-[0.22em] text-[var(--accent)]">
              04 / Skills
            </p>
            <h2 className="mt-3 text-section text-[var(--fg)]">
              Technical skills
            </h2>
            <p className="mt-3 max-w-xl text-sm md:text-base text-[var(--fg-secondary)]">
              Find a skill, inspect simulated signals or spin the 3D motherboard.
            </p>
          </FadeUp>

          <div className="flex flex-wrap items-center gap-3">
            <div
              role="tablist"
              aria-label="Skills view mode"
              className="inline-flex rounded-full border border-[var(--border-strong)] bg-[var(--glass-bg)] p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === "interactive"}
                onClick={() => {
                  soundEngine.play("click");
                  setMode("interactive");
                }}
                className={cn(
                  "anime-btn inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold",
                  mode === "interactive"
                    ? "bg-[var(--accent)] text-[var(--accent-fg)]"
                    : "text-[var(--fg-secondary)] hover:text-[var(--fg)]"
                )}
              >
                <Sparkles className="h-3.5 w-3.5" />
                Live Console
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === "all"}
                onClick={() => {
                  soundEngine.play("click");
                  setMode("all");
                }}
                className={cn(
                  "anime-btn inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold",
                  mode === "all"
                    ? "bg-[var(--accent)] text-[var(--accent-fg)]"
                    : "text-[var(--fg-secondary)] hover:text-[var(--fg)]"
                )}
              >
                <List className="h-3.5 w-3.5" />
                View All
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                soundEngine.play("circuit");
                setShow3D((s) => !s);
              }}
              className="anime-btn inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-4 py-2 text-xs font-medium text-[var(--fg)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              {show3D ? (
                <>
                  <X className="h-3.5 w-3.5" /> Close 3D Board
                </>
              ) : (
                <>
                  <Box className="h-3.5 w-3.5 text-[var(--accent)]" /> 3D Motherboard
                </>
              )}
            </button>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div role="tablist" aria-label="Skill categories" className="flex flex-wrap gap-2">
            {skillGroups.map((group) => {
              const active = selectedId === group.id && !searchResults;
              const meta = GROUP_META[group.id] ?? GROUP_META.microcontrollers;
              return (
                <button
                  key={group.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    soundEngine.play("circuit");
                    setSearchQuery("");
                    setSelectedId(group.id);
                    if (mode !== "interactive") setMode("interactive");
                  }}
                  className={cn(
                    "anime-btn inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs sm:text-sm font-medium",
                    active
                      ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
                      : "border-[var(--border-strong)] bg-[var(--surface)] text-[var(--fg)] hover:border-[var(--accent)]"
                  )}
                >
                  {meta.icon}
                  <span>{group.title}</span>
                  <span
                    className={cn(
                      "font-mono-tech text-[10px]",
                      active ? "opacity-80" : "text-[var(--fg-muted)]"
                    )}
                  >
                    {group.skills.length}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[var(--fg-muted)]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter skills (e.g. ESP32, I2C, PCB)..."
              aria-label="Filter skills"
              className="w-full rounded-full border border-[var(--border-strong)] bg-[var(--surface)] pl-9 pr-9 py-2 text-xs text-[var(--fg)] outline-none placeholder:text-[var(--fg-muted)] focus:border-[var(--accent)]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear skill filter"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--fg-muted)] hover:text-[var(--fg)]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {show3D && (
          <div className="mt-10 grid grid-cols-1 gap-8 border border-[var(--border-subtle)] bg-[var(--bg-secondary)]/85 p-6 lg:grid-cols-12">
            <div className="relative min-h-[380px] overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg)] lg:col-span-8">
              <CanvasShell
                camera={{ position: BOARD_CAM_POS, fov: 38 }}
                ariaLabel="Interactive 3D skills motherboard"
              >
                <ambientLight intensity={0.55} />
                <directionalLight position={[6, 10, 6]} intensity={2.0} castShadow />
                <directionalLight position={[-6, 4, -4]} intensity={0.85} color={accent} />
                <MotherboardModel
                  selectedGroupId={selectedId}
                  hoveredGroupId={hoveredId}
                  onSelectGroup={(id) => {
                    soundEngine.play("circuit");
                    setSelectedId(id);
                  }}
                  onHoverGroup={setHoveredId}
                  accent={accent}
                />
                <ControlledOrbitRig
                  actionRef={boardZoomRef}
                  wheelZoom={wheelZoom}
                  defaultPosition={BOARD_CAM_POS}
                  minDistance={3.0}
                  maxDistance={12}
                />
              </CanvasShell>
              <ZoomControlsHUD
                actionRef={boardZoomRef}
                wheelZoom={wheelZoom}
                onToggleWheelZoom={() => setWheelZoom((w) => !w)}
                className="bottom-3 right-3"
              />
              <span className="pointer-events-none absolute bottom-3 left-3 text-xs text-[var(--fg-muted)]">
                Drag to orbit · Use − / + to zoom · Click IC module
              </span>
            </div>
            <div className="flex flex-col justify-center lg:col-span-4 space-y-4">
              <p className="font-mono-tech text-xs text-[var(--accent)]">
                {activeGroup.code} · Active Module
              </p>
              <h3 className="font-display text-3xl font-semibold text-[var(--fg)]">
                {activeGroup.title}
              </h3>
              <p className="text-sm leading-relaxed text-[var(--fg-secondary)]">
                {activeGroup.description}
              </p>
            </div>
          </div>
        )}

        {searchResults ? (
          <div className="mt-10">
            <p className="mb-4 font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[var(--fg-muted)]">
              {searchResults.length} matching skill{searchResults.length === 1 ? "" : "s"}
            </p>
            {searchResults.length === 0 ? (
              <p className="border border-[var(--border-subtle)] bg-[var(--surface)] p-8 text-center text-sm text-[var(--fg-secondary)]">
                No skills matched &ldquo;{searchQuery}&rdquo;. Try ESP32, C++, I2C, UART, PCB, or Robotics.
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {searchResults.map((skill) => (
                  <div
                    key={skill.id}
                    className="border border-[var(--border-subtle)] bg-[var(--surface)] p-6 transition-colors hover:border-[var(--accent)]"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <h4 className="font-display text-xl font-semibold text-[var(--fg)]">
                        {skill.name}
                      </h4>
                      <span className="shrink-0 rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 font-mono-tech text-[10px] text-[var(--accent)]">
                        {STATUS_TAG[skill.status]}
                      </span>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-[var(--fg-secondary)]">
                      {skill.summary}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : mode === "interactive" ? (
          <AnimatePresence mode="wait">
            <motion.div
              key={activeGroup.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
              className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 items-stretch"
            >
              <div className="lg:col-span-5">
                <SkillCoreVisualizer
                  groupId={activeGroup.id}
                  code={activeGroup.code}
                  title={activeGroup.title}
                  subtitle={activeMeta.subtitle}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
                {activeGroup.skills.map((skill, idx) => (
                  <motion.div
                    key={skill.id}
                    initial={{ opacity: 0, x: 14 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      delay: 0.04 + idx * 0.05,
                      duration: 0.32,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="group relative flex flex-col justify-between overflow-hidden border border-[var(--border-subtle)] bg-[var(--surface)] p-6 backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-[var(--accent)]"
                  >
                    <span
                      aria-hidden
                      className="absolute top-0 left-0 h-[2px] w-8 bg-[var(--accent)] transition-all duration-500 group-hover:w-full"
                    />
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <h4 className="font-display text-xl font-semibold text-[var(--fg)]">
                          {skill.name}
                        </h4>
                        <span className="shrink-0 rounded-full border border-[var(--accent)]/35 bg-[var(--accent-soft)] px-2.5 py-0.5 font-mono-tech text-[10px] font-medium uppercase tracking-[0.1em] text-[var(--accent)]">
                          {STATUS_TAG[skill.status]}
                        </span>
                      </div>
                      <p className="mt-3 text-sm leading-relaxed text-[var(--fg-secondary)]">
                        {skill.summary}
                      </p>
                    </div>

                    {skill.relatedProjects.length > 0 && (
                      <div className="mt-5 flex flex-wrap gap-2 border-t border-[var(--border-subtle)] pt-4">
                        {skill.relatedProjects.map((slug) => {
                          const proj = projects.find((p) => p.slug === slug);
                          if (!proj) return null;
                          return (
                            <Link
                              key={slug}
                              href={proj.route}
                              className="anime-btn inline-flex items-center gap-1 rounded-full border border-[var(--border-strong)] bg-[var(--bg)]/60 px-3 py-1 text-xs font-medium text-[var(--fg)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
                            >
                              {proj.shortTitle}
                              <ArrowUpRight className="h-3 w-3" />
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>
        ) : (
          <div className="mt-10 divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
            {skillGroups.map((group, idx) => (
              <FadeUp key={group.id} delay={idx * 0.04}>
                <div className="grid grid-cols-1 gap-6 py-8 md:py-10 lg:grid-cols-12">
                  <div className="lg:col-span-4">
                    <p className="font-mono-tech text-xs text-[var(--accent)]">
                      {group.code}
                    </p>
                    <h3 className="mt-1.5 font-display text-2xl font-semibold text-[var(--fg)]">
                      {group.title}
                    </h3>
                    <p className="mt-2 text-sm text-[var(--fg-secondary)] max-w-xs">
                      {group.description}
                    </p>
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-8">
                    {group.skills.map((skill) => (
                      <div
                        key={skill.id}
                        className="border border-[var(--border-subtle)] bg-[var(--surface)]/75 p-4"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-base font-semibold text-[var(--fg)]">
                            {skill.name}
                          </span>
                          <span className="font-mono-tech text-[10px] uppercase text-[var(--accent)]">
                            {STATUS_TAG[skill.status]}
                          </span>
                        </div>
                        <p className="mt-1.5 text-sm leading-relaxed text-[var(--fg-secondary)]">
                          {skill.summary}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </FadeUp>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
