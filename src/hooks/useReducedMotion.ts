"use client";

import { useSyncExternalStore } from "react";
import { usePortfolioStore } from "@/store/usePortfolioStore";

function subscribe(callback: () => void) {
  const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
  mql.addEventListener("change", callback);
  return () => mql.removeEventListener("change", callback);
}

function getSnapshot() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getServerSnapshot() {
  return false;
}

export function useReducedMotion(): boolean {
  const override = usePortfolioStore((s) => s.reducedMotionOverride);
  const systemPrefers = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  if (override !== null) return override;
  return systemPrefers;
}
