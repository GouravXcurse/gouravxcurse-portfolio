"use client";

import React, { useEffect, useRef } from "react";
import { useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { Lock, RotateCcw, Unlock, ZoomIn, ZoomOut } from "lucide-react";
import * as THREE from "three";

export interface ZoomActionRef {
  zoomIn: () => void;
  zoomOut: () => void;
  reset: () => void;
}

interface ControlledOrbitRigProps {
  actionRef: React.MutableRefObject<ZoomActionRef | null>;
  wheelZoom: boolean;
  defaultPosition: [number, number, number];
  minDistance?: number;
  maxDistance?: number;
  maxPolarAngle?: number;
  minPolarAngle?: number;
  /** Preserve horizontal room for wide models on portrait screens. */
  fitAspect?: number;
}

/**
 * Drop-in R3F OrbitControls wired to imperative Zoom In / Zoom Out / Reset buttons,
 * plus optional wheel-zoom lock so page scrolling stays effortless by default.
 */
export function ControlledOrbitRig({
  actionRef,
  wheelZoom,
  defaultPosition,
  minDistance = 2.0,
  maxDistance = 12.0,
  maxPolarAngle = Math.PI / 2.05,
  minPolarAngle = 0.2,
  fitAspect,
}: ControlledOrbitRigProps) {
  const controlsRef = useRef<React.ComponentRef<typeof OrbitControls>>(null);
  const { camera, size } = useThree();

  useEffect(() => {
    if (!fitAspect || !(camera instanceof THREE.PerspectiveCamera)) return;
    const filmRatio = camera.getFocalLength() / camera.getFilmHeight();
    const factor = Math.max(1, fitAspect * size.height / size.width);
    camera.setFocalLength(camera.getFilmHeight() * filmRatio / factor);
    return () => {
      camera.setFocalLength(camera.getFilmHeight() * filmRatio);
    };
  }, [camera, size.width, size.height, fitAspect]);

  useEffect(() => {
    const dolly = (factor: number) => {
      const ctrl = controlsRef.current;
      if (!ctrl) return;
      const offset = new THREE.Vector3().subVectors(camera.position, ctrl.target);
      const nextLen = THREE.MathUtils.clamp(
        offset.length() * factor,
        minDistance,
        maxDistance
      );
      offset.setLength(nextLen);
      camera.position.copy(ctrl.target).add(offset);
      ctrl.update();
    };

    actionRef.current = {
      zoomIn: () => dolly(0.8),
      zoomOut: () => dolly(1.25),
      reset: () => {
        const ctrl = controlsRef.current;
        camera.position.set(...defaultPosition);
        if (ctrl) {
          ctrl.target.set(0, 0, 0);
          ctrl.update();
        }
      },
    };
    return () => {
      actionRef.current = null;
    };
  }, [actionRef, camera, defaultPosition, minDistance, maxDistance]);

  return (
    <OrbitControls
      ref={controlsRef}
      enableZoom={wheelZoom}
      enablePan={false}
      minDistance={minDistance}
      maxDistance={maxDistance}
      maxPolarAngle={maxPolarAngle}
      minPolarAngle={minPolarAngle}
    />
  );
}

interface ZoomControlsHUDProps {
  actionRef: React.MutableRefObject<ZoomActionRef | null>;
  wheelZoom: boolean;
  onToggleWheelZoom: () => void;
  className?: string;
}

/**
 * Compact glassy +/-/Reset + Scroll-Wheel Zoom toggle bar overlaid on any 3D viewport.
 */
export function ZoomControlsHUD({
  actionRef,
  wheelZoom,
  onToggleWheelZoom,
  className = "bottom-3 right-3",
}: ZoomControlsHUDProps) {
  return (
    <div
      className={`pointer-events-auto absolute z-20 inline-flex items-center gap-1 rounded-full border border-[var(--border-strong)] bg-[var(--glass-bg)] p-1 backdrop-blur-xl shadow-lg ${className}`}
      role="group"
      aria-label="3D model zoom controls"
    >
      <button
        type="button"
        onClick={() => actionRef.current?.zoomOut()}
        aria-label="Zoom out 3D model"
        title="Zoom Out"
        className="flex h-7 w-7 items-center justify-center rounded-full text-[var(--fg)] transition-colors hover:bg-[var(--accent-soft)] hover:text-[var(--accent)]"
      >
        <ZoomOut className="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        onClick={() => actionRef.current?.reset()}
        aria-label="Reset 3D camera"
        title="Reset View"
        className="flex h-7 w-7 items-center justify-center rounded-full text-[var(--fg-secondary)] transition-colors hover:bg-[var(--accent-soft)] hover:text-[var(--accent)]"
      >
        <RotateCcw className="h-3 w-3" />
      </button>
      <button
        type="button"
        onClick={() => actionRef.current?.zoomIn()}
        aria-label="Zoom in 3D model"
        title="Zoom In"
        className="flex h-7 w-7 items-center justify-center rounded-full text-[var(--fg)] transition-colors hover:bg-[var(--accent-soft)] hover:text-[var(--accent)]"
      >
        <ZoomIn className="h-3.5 w-3.5" />
      </button>
      <span aria-hidden className="mx-0.5 h-4 w-px bg-[var(--border-subtle)]" />
      <button
        type="button"
        onClick={onToggleWheelZoom}
        aria-pressed={wheelZoom}
        title={wheelZoom ? "Wheel Zoom ON (click to unlock page scroll)" : "Enable Mouse-Wheel Zoom"}
        className={`inline-flex h-7 items-center gap-1 rounded-full px-2 font-mono-tech text-[9px] uppercase transition-colors ${
          wheelZoom
            ? "bg-[var(--accent)] text-[var(--accent-fg)]"
            : "text-[var(--fg-secondary)] hover:text-[var(--fg)]"
        }`}
      >
        {wheelZoom ? <Unlock className="h-3 w-3" /> : <Lock className="h-3 w-3" />}
        <span className="hidden sm:inline">{wheelZoom ? "Wheel" : "Scroll"}</span>
      </button>
    </div>
  );
}
