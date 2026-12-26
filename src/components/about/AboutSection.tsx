"use client";

import React, { useRef, useState } from "react";
import { AnimatePresence, motion, useScroll } from "motion/react";
import {
  BookOpen,
  Bot,
  CircuitBoard,
  Code2,
  Compass,
  Cpu,
  Home,
  Layers,
  Microchip,
  Plane,
  Sparkles,
  Sun,
  Target,
  Terminal,
  Wifi,
  Wrench,
} from "lucide-react";
import { profile } from "@/data/profile";
import { InteractiveMediaFrame } from "@/components/animations/InteractiveMediaFrame";
import { FadeUp } from "@/components/animations/MotionPrimitives";
import { cn } from "@/lib/utils";
import { soundEngine } from "@/lib/audio";

type TabId = "interests" | "learning" | "tools" | "objectives";

const tabs: { id: TabId; label: string; icon: React.ReactNode; count?: number }[] = [
  { id: "interests", label: "Interests", icon: <Compass className="h-3.5 w-3.5" />, count: profile.interests.length },
  { id: "learning", label: "Current Learning", icon: <BookOpen className="h-3.5 w-3.5" />, count: profile.currentLearning.length },
  { id: "tools", label: "Tools", icon: <Wrench className="h-3.5 w-3.5" />, count: profile.tools.length },
  { id: "objectives", label: "Objectives", icon: <Target className="h-3.5 w-3.5" /> },
];

const INTEREST_ICON: Record<string, React.ReactNode> = {
  "Embedded Systems": <Cpu className="h-4 w-4" />,
  "Electronics Engineering": <CircuitBoard className="h-4 w-4" />,
  "Internet of Things": <Wifi className="h-4 w-4" />,
  Robotics: <Bot className="h-4 w-4" />,
  "Artificial Intelligence": <Sparkles className="h-4 w-4" />,
  Microcontrollers: <Microchip className="h-4 w-4" />,
  "Home Automation": <Home className="h-4 w-4" />,
  "PCB Design": <Layers className="h-4 w-4" />,
  "Drone Development": <Plane className="h-4 w-4" />,
  "Hardware Programming": <Code2 className="h-4 w-4" />,
  "Renewable Energy Monitoring": <Sun className="h-4 w-4" />,
  "Firmware Development": <Terminal className="h-4 w-4" />,
};

export function AboutSection() {
  const [activeTab, setActiveTab] = useState<TabId>("interests");
  const imgSectionRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: imgSectionRef,
    offset: ["start end", "end start"],
  });

  return (
    <section
      id="about"
      className="relative hairline-t bg-[var(--bg)]/42 backdrop-blur-[3px] py-24 md:py-36 px-6 sm:px-10 md:px-14 overflow-x-clip"
    >
      {/* Subtle breathing ambient aura behind the macro PCB frame */}
      <div
        aria-hidden
        className="pointer-events-none absolute left-[12%] top-[28%] h-[420px] w-[420px] rounded-full bg-[var(--accent)]/12 blur-[120px]"
      />

      <div className="relative z-10 mx-auto max-w-[1440px]">
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-16 items-start">
          {/* Left: Interactive 3D Mouse-Moving Macro PCB Showcase */}
          <div ref={imgSectionRef} className="lg:col-span-5 lg:sticky lg:top-28">
            <FadeUp>
              <InteractiveMediaFrame
                src={profile.portraitUrl ?? "/images/about-macro.jpg"}
                alt="Macro studio photograph of matte-black PCB traces and brushed titanium shield"
                aspectClass="aspect-[4/5]"
                sizes="(min-width: 1024px) 40vw, 100vw"
                maxTilt={10}
                panRange={22}
                scrollYProgress={scrollYProgress}
                overlay={
                  <div className="flex h-full flex-col justify-between p-5">
                    <div className="flex items-center justify-start gap-2">
                      <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/50 px-3 py-1 font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#f4f7ff] backdrop-blur-md">
                        <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)] animate-pulse" />
                        {profile.portraitUrl ? "Portrait" : "Hardware Study"}
                      </span>
                    </div>

                    <div className="rounded-xl border border-white/18 bg-black/55 p-4 backdrop-blur-xl shadow-xl">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="font-display text-base font-semibold text-[#f4f7ff]">
                            {profile.name}
                          </p>
                          <p className="mt-0.5 text-xs text-white/75">
                            Electronics &amp; Communication Engineering
                          </p>
                        </div>
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/20 bg-[var(--accent)]/20 text-[var(--accent)]">
                          <Cpu className="h-4 w-4" />
                        </span>
                      </div>
                    </div>
                  </div>
                }
              />

              {/* Compact authentic focus line beneath the showcase */}
              <div className="mt-4">
                <span className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[var(--fg-muted)]">
                  Hardware · Firmware · IoT · AI
                </span>
              </div>
            </FadeUp>
          </div>

          {/* Right: Elevated Editorial Intro + Glassy Interactive Profile Deck */}
          <div className="lg:col-span-7">
            <FadeUp>
              <span className="inline-flex items-center gap-2 rounded-full border border-[var(--accent)]/40 bg-[var(--accent-soft)] px-3.5 py-1 text-xs font-medium text-[var(--accent)] backdrop-blur-md">
                <CircuitBoard className="h-3.5 w-3.5" />
                03 / About
              </span>
              <h2 className="mt-6 text-section text-[var(--fg)]">
                About me
              </h2>
            </FadeUp>

            {/* Refined glass narrative block with accent spine */}
            <FadeUp delay={0.1} className="mt-8">
              <div className="relative overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)]/72 p-6 md:p-8 backdrop-blur-xl shadow-[0_18px_48px_-24px_rgba(0,0,0,0.5)]">
                <span
                  aria-hidden
                  className="absolute inset-y-6 left-0 w-[3px] rounded-r-full bg-gradient-to-b from-[var(--accent)] via-[var(--accent)]/60 to-transparent"
                />
                <div className="space-y-4 pl-2">
                  {profile.introParagraphs.map((para, idx) => (
                    <p
                      key={idx}
                      className={cn(
                        "leading-[1.72]",
                        idx === 0
                          ? "text-base md:text-lg font-medium text-[var(--fg)]"
                          : "text-sm md:text-base text-[var(--fg-secondary)]"
                      )}
                    >
                      {para}
                    </p>
                  ))}
                </div>
              </div>
            </FadeUp>

            {/* Glassy Pill Tabs */}
            <FadeUp delay={0.18} className="mt-10">
              <div
                role="tablist"
                aria-label="Engineering profile details"
                className="inline-flex flex-wrap gap-2 rounded-2xl sm:rounded-full border border-[var(--border-subtle)] bg-[var(--glass-bg)]/70 p-1.5 backdrop-blur-xl"
              >
                {tabs.map((tab) => {
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => {
                        soundEngine.play("click");
                        setActiveTab(tab.id);
                      }}
                      className={cn(
                        "nav-glass-pill gap-2 px-4 py-2 text-xs sm:text-sm font-medium",
                        active
                          ? "border-[var(--accent)]/65 text-[var(--fg)] shadow-[0_0_24px_-8px_var(--accent)]"
                          : "border-transparent bg-transparent shadow-none backdrop-blur-none text-[var(--fg-secondary)] hover:text-[var(--fg)]"
                      )}
                    >
                      {active && (
                        <motion.span
                          layoutId="about-tab-glass"
                          transition={{ type: "spring", stiffness: 420, damping: 32 }}
                          className="pointer-events-none absolute inset-0 rounded-full border border-[var(--accent)]/55 bg-gradient-to-b from-[var(--accent-soft)] to-white/[0.06]"
                        />
                      )}
                      <span className="relative z-10 inline-flex items-center gap-1.5">
                        <span className={active ? "text-[var(--accent)]" : "text-[var(--fg-muted)]"}>
                          {tab.icon}
                        </span>
                        {tab.label}
                        {typeof tab.count === "number" && (
                          <span className="font-mono-tech text-[10px] text-[var(--fg-muted)]">
                            {tab.count}
                          </span>
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-6 min-h-[220px]">
                <AnimatePresence mode="wait">
                  {activeTab === "interests" && (
                    <motion.div
                      key="interests"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                      className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3"
                    >
                      {profile.interests.map((item, idx) => (
                        <motion.div
                          key={item}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: idx * 0.028, duration: 0.28 }}
                          className="group relative flex items-center gap-3 overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)]/70 px-4 py-3.5 backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-[var(--accent)]/65 hover:bg-[var(--surface-elevated)]/90 hover:shadow-[0_14px_30px_-14px_color-mix(in_srgb,var(--accent)_45%,transparent)]"
                        >
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--accent-soft)] text-[var(--accent)] transition-transform duration-300 group-hover:scale-110 group-hover:border-[var(--accent)]/60">
                            {INTEREST_ICON[item] ?? <Cpu className="h-4 w-4" />}
                          </span>
                          <span className="text-sm font-medium text-[var(--fg-secondary)] transition-colors group-hover:text-[var(--fg)]">
                            {item}
                          </span>
                        </motion.div>
                      ))}
                    </motion.div>
                  )}

                  {activeTab === "learning" && (
                    <motion.ul
                      key="learning"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.3 }}
                      className="space-y-3"
                    >
                      {profile.currentLearning.map((item, idx) => (
                        <motion.li
                          key={item}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.04, duration: 0.26 }}
                          className="group flex items-center justify-between gap-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)]/72 px-5 py-3.5 backdrop-blur-md transition-all duration-300 hover:translate-x-1 hover:border-[var(--accent)]/65"
                        >
                          <span className="flex items-center gap-3 text-sm md:text-base font-medium text-[var(--fg)]">
                            <span className="h-2 w-2 rounded-full bg-[var(--accent)] shadow-[0_0_12px_var(--accent)]" />
                            {item}
                          </span>
                          <span className="font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[var(--accent)]">
                            Active
                          </span>
                        </motion.li>
                      ))}
                    </motion.ul>
                  )}

                  {activeTab === "tools" && (
                    <motion.ul
                      key="tools"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.3 }}
                      className="grid grid-cols-1 sm:grid-cols-2 gap-3"
                    >
                      {profile.tools.map((item, idx) => (
                        <motion.li
                          key={item}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: idx * 0.035, duration: 0.26 }}
                          className="group flex items-center gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)]/72 px-4 py-3.5 backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:border-[var(--accent)]/65"
                        >
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg)]/60 text-[var(--accent)]">
                            <Wrench className="h-3.5 w-3.5" />
                          </span>
                          <span className="text-sm font-medium text-[var(--fg-secondary)] group-hover:text-[var(--fg)] transition-colors">
                            {item}
                          </span>
                        </motion.li>
                      ))}
                    </motion.ul>
                  )}

                  {activeTab === "objectives" && (
                    <motion.div
                      key="objectives"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.3 }}
                      className="rounded-2xl border border-[var(--accent)]/35 bg-[var(--surface)]/80 p-6 md:p-7 backdrop-blur-xl"
                    >
                      <p className="text-base md:text-lg leading-relaxed text-[var(--fg)]">
                        {profile.careerObjectives}
                      </p>
                      <div className="mt-5 border-t border-[var(--border-subtle)] pt-5">
                        <span className="inline-flex items-center gap-2 rounded-full border border-[var(--accent)]/40 bg-[var(--accent-soft)] px-3.5 py-1.5 text-xs font-medium text-[var(--accent)]">
                          <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)] animate-pulse" />
                          {profile.availabilityLabel}
                        </span>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </FadeUp>
          </div>
        </div>
      </div>
    </section>
  );
}
