"use client";

import React, { useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Check,
  Cpu,
  Gauge,
  Sparkles,
  Volume2,
  VolumeX,
  X,
  Zap,
} from "lucide-react";
import { useTheme } from "@/hooks/useTheme";
import { usePortfolioStore } from "@/store/usePortfolioStore";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import type { QualityMode } from "@/data/profile";
import { cn } from "@/lib/utils";
import { soundEngine } from "@/lib/audio";

const qualityOptions: {
  id: QualityMode;
  title: string;
  desc: string;
  icon: React.ReactNode;
}[] = [
  {
    id: "performance",
    title: "Performance",
    desc: "Simplified backgrounds, native scroll, minimal GPU usage.",
    icon: <Gauge className="h-4 w-4" />,
  },
  {
    id: "cinematic",
    title: "Cinematic",
    desc: "Interactive 3D hardware, optimized shaders & smooth cursor.",
    icon: <Cpu className="h-4 w-4" />,
  },
  {
    id: "ultra",
    title: "Ultra Immersive",
    desc: "Higher DPR, denser particles & full shader reflections.",
    icon: <Sparkles className="h-4 w-4" />,
  },
];

export function SettingsDrawer() {
  const open = usePortfolioStore((s) => s.settingsOpen);
  const setOpen = usePortfolioStore((s) => s.setSettingsOpen);
  const qualityMode = usePortfolioStore((s) => s.qualityMode);
  const setQualityMode = usePortfolioStore((s) => s.setQualityMode);
  const soundEnabled = usePortfolioStore((s) => s.soundEnabled);
  const setSoundEnabled = usePortfolioStore((s) => s.setSoundEnabled);
  const soundVolume = usePortfolioStore((s) => s.soundVolume);
  const setSoundVolume = usePortfolioStore((s) => s.setSoundVolume);
  const reducedMotionOverride = usePortfolioStore(
    (s) => s.reducedMotionOverride
  );
  const setReducedMotionOverride = usePortfolioStore(
    (s) => s.setReducedMotionOverride
  );
  const effectiveReduced = useReducedMotion();
  const { theme, themes, setTheme } = useTheme();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, setOpen]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="settings-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-[80] bg-black/55 backdrop-blur-sm"
            aria-hidden
          />
          <motion.aside
            key="settings-panel"
            role="dialog"
            aria-modal="true"
            aria-label="Experience settings"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
            className="fixed top-0 right-0 bottom-0 z-[85] w-full max-w-md overflow-y-auto border-l border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-6 md:p-8 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-5">
              <div>
                <p className="font-mono-tech text-[10px] uppercase tracking-[0.22em] text-[var(--accent)]">
                  System Console
                </p>
                <h2 className="mt-1 font-display text-2xl font-semibold">
                  Appearance &amp; Motion
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  soundEngine.play("click");
                  setOpen(false);
                }}
                aria-label="Close settings"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--surface)] text-[var(--fg)] transition-all hover:rotate-90 hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Theme Selector */}
            <div className="mt-7">
              <p className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[var(--fg-secondary)]">
                01 / Color palette
              </p>
              <div className="mt-3 grid grid-cols-1 gap-2.5">
                {themes.map((t) => {
                  const active = theme === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={(e) => {
                        const rect = e.currentTarget.getBoundingClientRect();
                        setTheme(t.id, {
                          x: rect.left + rect.width / 2,
                          y: rect.top + rect.height / 2,
                        });
                      }}
                      className={cn(
                        "group flex items-center justify-between rounded-xl border p-3.5 text-left transition-all duration-300",
                        active
                          ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                          : "border-[var(--border-subtle)] bg-[var(--surface)] hover:border-[var(--border-strong)]"
                      )}
                    >
                      <div className="flex items-center gap-3.5">
                        <div className="flex -space-x-1.5">
                          {t.swatches.map((hex, i) => (
                            <span
                              key={i}
                              className="h-6 w-6 rounded-full border border-white/20 shadow-sm"
                              style={{ backgroundColor: hex }}
                            />
                          ))}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold">
                              {t.name}
                            </span>
                            <span className="font-mono-tech text-[9px] text-[var(--fg-muted)]">
                              {t.label}
                            </span>
                          </div>
                          <p className="text-xs text-[var(--fg-secondary)]">
                            {t.description}
                          </p>
                        </div>
                      </div>
                      {active && (
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-fg)]">
                          <Check className="h-3.5 w-3.5" />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Animation Quality */}
            <div className="mt-8">
              <p className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[var(--fg-secondary)]">
                02 / Graphics &amp; Quality Mode
              </p>
              <div className="mt-3 grid grid-cols-1 gap-2.5">
                {qualityOptions.map((opt) => {
                  const active = qualityMode === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setQualityMode(opt.id)}
                      className={cn(
                        "flex items-start gap-3 rounded-xl border p-3.5 text-left transition-all duration-300",
                        active
                          ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                          : "border-[var(--border-subtle)] bg-[var(--surface)] hover:border-[var(--border-strong)]"
                      )}
                    >
                      <span
                        className={cn(
                          "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border",
                          active
                            ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
                            : "border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-[var(--fg-secondary)]"
                        )}
                      >
                        {opt.icon}
                      </span>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-semibold">
                            {opt.title}
                          </span>
                          {active && (
                            <span className="font-mono-tech text-[9px] uppercase text-[var(--accent)]">
                              Active
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-xs text-[var(--fg-secondary)]">
                          {opt.desc}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Reduced Motion */}
            <div className="mt-8 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Zap className="h-4 w-4 text-[var(--accent)]" />
                  <div>
                    <p className="text-sm font-semibold">Reduced Motion</p>
                    <p className="text-xs text-[var(--fg-secondary)]">
                      {reducedMotionOverride === null
                        ? `Auto (${effectiveReduced ? "Reduced" : "Full"})`
                        : effectiveReduced
                          ? "Forced reduced"
                          : "Full motion"}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={effectiveReduced}
                  onClick={() => {
                    soundEngine.play("click");
                    setReducedMotionOverride(!effectiveReduced);
                  }}
                  className={cn(
                    "relative h-7 w-12 rounded-full border transition-colors",
                    effectiveReduced
                      ? "border-[var(--accent)] bg-[var(--accent)]"
                      : "border-[var(--border-strong)] bg-[var(--bg-secondary)]"
                  )}
                >
                  <span
                    className={cn(
                      "absolute top-0.5 h-5 w-5 rounded-full transition-transform",
                      effectiveReduced
                        ? "translate-x-5.5 bg-[var(--accent-fg)]"
                        : "translate-x-0.5 bg-[var(--fg-secondary)]"
                    )}
                  />
                </button>
              </div>
            </div>

            {/* Audio Settings */}
            <div className="mt-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  {soundEnabled ? (
                    <Volume2 className="h-4 w-4 text-[var(--accent)]" />
                  ) : (
                    <VolumeX className="h-4 w-4 text-[var(--fg-muted)]" />
                  )}
                  <div>
                    <p className="text-sm font-semibold">Interface Audio</p>
                    <p className="text-xs text-[var(--fg-secondary)]">
                      Synthesized micro-feedback (OFF by default)
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={soundEnabled}
                  onClick={() => setSoundEnabled(!soundEnabled)}
                  className={cn(
                    "relative h-7 w-12 rounded-full border transition-colors",
                    soundEnabled
                      ? "border-[var(--accent)] bg-[var(--accent)]"
                      : "border-[var(--border-strong)] bg-[var(--bg-secondary)]"
                  )}
                >
                  <span
                    className={cn(
                      "absolute top-0.5 h-5 w-5 rounded-full transition-transform",
                      soundEnabled
                        ? "translate-x-5.5 bg-[var(--accent-fg)]"
                        : "translate-x-0.5 bg-[var(--fg-secondary)]"
                    )}
                  />
                </button>
              </div>
              {soundEnabled && (
                <div className="mt-4">
                  <div className="flex justify-between font-mono-tech text-[10px] text-[var(--fg-secondary)]">
                    <span>VOLUME</span>
                    <span>{Math.round(soundVolume * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={soundVolume}
                    onChange={(e) => setSoundVolume(parseFloat(e.target.value))}
                    aria-label="Audio volume"
                    className="mt-2 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-[var(--bg-secondary)] accent-[var(--accent)]"
                  />
                </div>
              )}
            </div>

            <p className="mt-8 font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[var(--fg-muted)]">
              Preferences persist locally in your browser.
            </p>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
