"use client";

import React, { useEffect, useLayoutEffect } from "react";
import { usePathname } from "next/navigation";
import { MotionConfig } from "motion/react";
import Lenis from "lenis";
import { usePortfolioStore } from "@/store/usePortfolioStore";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { AnimatedBackground } from "@/components/animations/AnimatedBackground";
import { BlueprintOverlay } from "@/components/navigation/BlueprintOverlay";
import { CommandPalette } from "@/components/navigation/CommandPalette";
import { FloatingNavbar } from "@/components/navigation/FloatingNavbar";
import { SettingsDrawer } from "@/components/settings/SettingsDrawer";
import { soundEngine } from "@/lib/audio";

export function AppProviders({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const theme = usePortfolioStore((s) => s.theme);
  const qualityMode = usePortfolioStore((s) => s.qualityMode);
  const soundEnabled = usePortfolioStore((s) => s.soundEnabled);
  const soundVolume = usePortfolioStore((s) => s.soundVolume);
  const reducedMotionOverride = usePortfolioStore(
    (s) => s.reducedMotionOverride
  );
  const setActiveSection = usePortfolioStore((s) => s.setActiveSection);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  useEffect(() => {
    if (reducedMotionOverride === true) {
      document.documentElement.setAttribute("data-reduced-motion", "true");
    } else if (reducedMotionOverride === false) {
      document.documentElement.setAttribute("data-reduced-motion", "false");
    } else {
      document.documentElement.removeAttribute("data-reduced-motion");
    }
  }, [reducedMotionOverride]);

  useEffect(() => {
    soundEngine.setConfig(soundEnabled, soundVolume);
  }, [soundEnabled, soundVolume]);

  // End the previous page's wheel animation before it can move the new route.
  useLayoutEffect(() => {
    if (pathname === "/projects" && !window.location.hash) {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }, [pathname]);

  // Lenis smooth scrolling (disabled in performance / reduced-motion modes)
  useLayoutEffect(() => {
    if (reducedMotion || qualityMode === "performance") return;

    const lenis = new Lenis({
      duration: 1.08,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, [reducedMotion, qualityMode, pathname]);

  // Observe active section for floating nav highlight
  useEffect(() => {
    const ids = ["home", "projects", "lab-preview", "about", "skills", "journey", "contact"];
    // Percentage root margins use viewport width, which can collapse the
    // observation area on landscape screens. Derive pixel margins from height.
    let observer: IntersectionObserver;
    const observeSections = () => {
      observer?.disconnect();
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) setActiveSection(entry.target.id);
          }
        },
        { rootMargin: `-${innerHeight*.35}px 0px -${innerHeight*.55}px 0px`, threshold: 0 }
      );
      ids.forEach((id) => {
        const el = document.getElementById(id);
        if (el) observer.observe(el);
      });
    };
    observeSections();
    window.addEventListener("resize", observeSections);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", observeSections);
    };
  }, [setActiveSection, pathname]);

  return (
    <MotionConfig reducedMotion={reducedMotion ? "always" : "never"}>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[120] focus:rounded-full focus:bg-[var(--accent)] focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-[var(--accent-fg)]"
      >
        Skip to main content
      </a>
      <AnimatedBackground />
      <BlueprintOverlay />
      <CommandPalette />
      <FloatingNavbar />
      <SettingsDrawer />
      <main id="main-content" className="relative z-10">
        {children}
      </main>
    </MotionConfig>
  );
}
