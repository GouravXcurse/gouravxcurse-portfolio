"use client";

import React, { Component, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Canvas } from "@react-three/fiber";
import { useDevicePerformance } from "@/hooks/useDevicePerformance";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";

const emptySubscribe = () => () => {};

interface ErrorBoundaryState {
  hasError: boolean;
}

class CanvasErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };
  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

interface CanvasShellProps {
  children: React.ReactNode;
  className?: string;
  camera?: { position?: [number, number, number]; fov?: number };
  fallback?: React.ReactNode;
  shadows?: boolean;
  ariaLabel?: string;
}

export function CanvasShell({
  children,
  className,
  camera = { position: [0, 1.4, 5.2], fov: 38 },
  fallback,
  shadows = true,
  ariaLabel = "Interactive 3D hardware visualization",
}: CanvasShellProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const { enableThreeD, maxDpr } = useDevicePerformance();
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        setInView(entries[0]?.isIntersecting ?? true);
      },
      { rootMargin: "160px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const defaultFallback = (
    <div className="flex h-full w-full items-center justify-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)]/50 tech-grid-bg p-6 text-center">
      <div>
        <p className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[var(--accent)]">
          3D Fallback Mode
        </p>
        <p className="mt-2 text-xs text-[var(--fg-secondary)]">
          Interactive schematic view active — WebGL is disabled or unavailable on this device.
        </p>
      </div>
    </div>
  );

  const hydratingPlaceholder = (
    <div className="flex h-full w-full items-center justify-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)]/30 tech-grid-bg">
      <div className="flex flex-col items-center gap-2">
        <span className="h-2.5 w-2.5 rounded-full bg-[var(--accent)] animate-pulse" />
        <span className="font-mono-tech text-[9px] uppercase tracking-[0.22em] text-[var(--fg-muted)]">
          Initializing 3D Viewport
        </span>
      </div>
    </div>
  );

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label={ariaLabel}
      className={cn("relative h-full w-full", className)}
    >
      {!mounted ? (
        hydratingPlaceholder
      ) : enableThreeD ? (
        <CanvasErrorBoundary fallback={fallback ?? defaultFallback}>
          <Canvas
            shadows={shadows}
            dpr={[1, maxDpr]}
            camera={{
              position: camera.position ?? [0, 1.4, 5.2],
              fov: camera.fov ?? 38,
              near: 0.1,
              far: 100,
            }}
            frameloop={inView ? "always" : "never"}
            gl={{
              antialias: true,
              alpha: true,
              powerPreference: "high-performance",
            }}
            style={{ background: "transparent" }}
          >
            {children}
          </Canvas>
          {reducedMotion && (
            <span className="sr-only">Reduced motion active for 3D scene</span>
          )}
        </CanvasErrorBoundary>
      ) : (
        fallback ?? defaultFallback
      )}
    </div>
  );
}
