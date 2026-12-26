"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { QualityMode, ThemeId } from "@/data/profile";
import { soundEngine } from "@/lib/audio";

export type GalleryMode = "tunnel" | "horizontal" | "grid";
export type CursorVariant = "default" | "button" | "project" | "image" | "drag" | "text" | "hidden";

interface PortfolioState {
  theme: ThemeId;
  qualityMode: QualityMode;
  reducedMotionOverride: boolean | null;
  soundEnabled: boolean;
  soundVolume: number;
  galleryMode: GalleryMode;
  hasSeenPreloader: boolean;
  menuOpen: boolean;
  settingsOpen: boolean;
  cursorVariant: CursorVariant;
  cursorLabel: string;
  cursorAccent: string | null;
  activeSection: string;
  isTransitioning: boolean;
  transitionTargetLabel: string;

  setTheme: (theme: ThemeId) => void;
  setQualityMode: (mode: QualityMode) => void;
  setReducedMotionOverride: (value: boolean | null) => void;
  setSoundEnabled: (enabled: boolean) => void;
  setSoundVolume: (volume: number) => void;
  setGalleryMode: (mode: GalleryMode) => void;
  setHasSeenPreloader: (seen: boolean) => void;
  setMenuOpen: (open: boolean) => void;
  setSettingsOpen: (open: boolean) => void;
  setCursor: (variant: CursorVariant, label?: string, accent?: string | null) => void;
  setActiveSection: (id: string) => void;
  startTransition: (label?: string) => void;
  endTransition: () => void;
}

export const usePortfolioStore = create<PortfolioState>()(
  persist(
    (set, get) => ({
      theme: "signal",
      qualityMode: "cinematic",
      reducedMotionOverride: null,
      soundEnabled: false,
      soundVolume: 0.3,
      galleryMode: "grid",
      hasSeenPreloader: false,
      menuOpen: false,
      settingsOpen: false,
      cursorVariant: "default",
      cursorLabel: "",
      cursorAccent: null,
      activeSection: "home",
      isTransitioning: false,
      transitionTargetLabel: "",

      setTheme: (theme) => {
        set({ theme });
        if (typeof document !== "undefined") {
          document.documentElement.setAttribute("data-theme", theme);
        }
        soundEngine.setConfig(get().soundEnabled, get().soundVolume);
        soundEngine.play("theme");
      },
      setQualityMode: (qualityMode) => {
        set({ qualityMode });
        soundEngine.play("click");
      },
      setReducedMotionOverride: (reducedMotionOverride) => {
        set({ reducedMotionOverride });
        if (typeof document !== "undefined") {
          if (reducedMotionOverride === true) {
            document.documentElement.setAttribute("data-reduced-motion", "true");
          } else if (reducedMotionOverride === false) {
            document.documentElement.setAttribute("data-reduced-motion", "false");
          } else {
            document.documentElement.removeAttribute("data-reduced-motion");
          }
        }
      },
      setSoundEnabled: (soundEnabled) => {
        set({ soundEnabled });
        soundEngine.setConfig(soundEnabled, get().soundVolume);
        if (soundEnabled) {
          soundEngine.play("circuit");
        }
      },
      setSoundVolume: (soundVolume) => {
        const clamped = Math.max(0, Math.min(1, soundVolume));
        set({ soundVolume: clamped });
        soundEngine.setConfig(get().soundEnabled, clamped);
      },
      setGalleryMode: (galleryMode) => {
        set({ galleryMode });
        soundEngine.play("click");
      },
      setHasSeenPreloader: (hasSeenPreloader) => set({ hasSeenPreloader }),
      setMenuOpen: (menuOpen) => set({ menuOpen }),
      setSettingsOpen: (settingsOpen) => set({ settingsOpen }),
      setCursor: (cursorVariant, cursorLabel = "", cursorAccent = null) =>
        set({ cursorVariant, cursorLabel, cursorAccent }),
      setActiveSection: (activeSection) => set({ activeSection }),
      startTransition: (transitionTargetLabel = "") =>
        set({ isTransitioning: true, transitionTargetLabel }),
      endTransition: () => set({ isTransitioning: false, transitionTargetLabel: "" }),
    }),
    {
      name: "gk-portfolio-preferences-v11",
      version: 2,
      migrate: (saved) => {
        const prefs = saved as Pick<PortfolioState, "theme" | "qualityMode" | "reducedMotionOverride" | "soundEnabled" | "soundVolume" | "galleryMode">;
        return { ...prefs, theme: "signal" as const };
      },
      partialize: (state) => ({
        theme: state.theme,
        qualityMode: state.qualityMode,
        reducedMotionOverride: state.reducedMotionOverride,
        soundEnabled: state.soundEnabled,
        soundVolume: state.soundVolume,
        galleryMode: state.galleryMode,
      }),
    }
  )
);

