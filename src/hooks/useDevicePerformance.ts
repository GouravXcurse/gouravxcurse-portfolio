"use client";

import { useSyncExternalStore } from "react";
import { usePortfolioStore } from "@/store/usePortfolioStore";

export interface DevicePerformanceInfo {
  webglAvailable: boolean;
  isTouchDevice: boolean;
  isLowEnd: boolean;
  maxDpr: number;
  particleScale: number;
  enableShaders: boolean;
  enableThreeD: boolean;
}

interface CapsSnapshot {
  webglAvailable: boolean;
  isTouchDevice: boolean;
  isLowEnd: boolean;
}

const SERVER_CAPS: CapsSnapshot = {
  webglAvailable: true,
  isTouchDevice: false,
  isLowEnd: false,
};

let cachedCaps: CapsSnapshot | null = null;

function subscribe() {
  return () => {};
}

function getClientCaps(): CapsSnapshot {
  if (cachedCaps) return cachedCaps;
  let webglAvailable = false;
  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2") ||
      canvas.getContext("webgl") ||
      canvas.getContext("experimental-webgl");
    webglAvailable = Boolean(gl);
  } catch {
    webglAvailable = false;
  }

  const isTouchDevice =
    window.matchMedia("(pointer: coarse)").matches ||
    navigator.maxTouchPoints > 0;

  const cores = navigator.hardwareConcurrency ?? 4;
  const memory =
    (navigator as unknown as { deviceMemory?: number }).deviceMemory ?? 8;
  const isLowEnd = cores <= 2 || memory <= 2;

  cachedCaps = { webglAvailable, isTouchDevice, isLowEnd };
  return cachedCaps;
}

export function useDevicePerformance(): DevicePerformanceInfo {
  const qualityMode = usePortfolioStore((s) => s.qualityMode);
  const caps = useSyncExternalStore(
    subscribe,
    getClientCaps,
    () => SERVER_CAPS
  );

  const isPerf = qualityMode === "performance";
  const isUltra = qualityMode === "ultra";

  return {
    ...caps,
    maxDpr: isPerf ? 1 : isUltra ? 2 : 1.5,
    particleScale: isPerf ? 0.25 : isUltra ? 1.45 : 1,
    enableShaders: caps.webglAvailable && !isPerf,
    enableThreeD: caps.webglAvailable && (!isPerf || !caps.isLowEnd),
  };
}
