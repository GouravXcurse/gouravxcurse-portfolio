"use client";

import React, { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { skillGroups } from "@/data/skills";
import { pcbSurfaceFragmentShader, pcbSurfaceVertexShader } from "@/shaders/circuitGrid";

interface MotherboardModelProps {
  selectedGroupId: string;
  hoveredGroupId: string | null;
  onSelectGroup: (id: string) => void;
  onHoverGroup: (id: string | null) => void;
  accent?: string;
}

export function MotherboardModel({
  selectedGroupId,
  hoveredGroupId,
  onSelectGroup,
  onHoverGroup,
  accent = "#75E1D0",
}: MotherboardModelProps) {
  const groupRef = useRef<THREE.Group>(null);
  const pulseRefs = useRef<(THREE.Mesh | null)[]>([]);
  const moduleRefs = useRef<Record<string, THREE.Group | null>>({});
  const shaderMatRef = useRef<THREE.ShaderMaterial | null>(null);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uBaseColor: { value: new THREE.Color("#0d131a") },
      uTraceColor: { value: new THREE.Color(accent) },
      uHighlightColor: { value: new THREE.Color("#ffffff") },
      uPulseSpeed: { value: 2.2 },
    }),
    [accent]
  );

  const traces = useMemo(() => {
    return skillGroups
      .filter((g) => g.id !== "microcontrollers")
      .map((g) => {
        const start = new THREE.Vector3(0, 0.12, 0);
        const mid = new THREE.Vector3(g.boardPosition[0] * 0.55, 0.12, 0);
        const end = new THREE.Vector3(g.boardPosition[0], 0.12, g.boardPosition[2]);
        const curve = new THREE.CatmullRomCurve3([start, mid, end]);
        return { id: g.id, color: accent, curve };
      });
  }, [accent]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (shaderMatRef.current) {
      shaderMatRef.current.uniforms.uTime.value = t;
    }

    if (groupRef.current) {
      const targetRotY = state.pointer.x * 0.18 + Math.sin(t * 0.18) * 0.08;
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        targetRotY,
        delta * 2.5
      );
    }

    // Lift selected or hovered skill module smoothly
    skillGroups.forEach((g) => {
      const mod = moduleRefs.current[g.id];
      if (!mod) return;
      const isSelected = selectedGroupId === g.id;
      const isHovered = hoveredGroupId === g.id;
      const targetY = g.boardPosition[1] + (isSelected ? 0.34 : isHovered ? 0.2 : 0);
      mod.position.y = THREE.MathUtils.lerp(mod.position.y, targetY, delta * 6);
    });

    // Move signal pulses along traces
    traces.forEach((tr, i) => {
      const mesh = pulseRefs.current[i];
      if (!mesh) return;
      const u = (t * 0.45 + i * 0.25) % 1;
      const pos = tr.curve.getPointAt(u);
      mesh.position.copy(pos);
    });
  });

  return (
    <group ref={groupRef} rotation={[0.25, -0.35, 0]} scale={0.95}>
      {/* Base PCB Slab */}
      <mesh receiveShadow position={[0, 0, 0]}>
        <boxGeometry args={[6.4, 0.2, 4.6]} />
        <meshStandardMaterial color="#0e141b" roughness={0.5} metalness={0.3} />
      </mesh>
      {/* Animated Shader PCB Top Layer */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.105, 0]}>
        <planeGeometry args={[6.24, 4.44]} />
        <shaderMaterial
          ref={shaderMatRef}
          vertexShader={pcbSurfaceVertexShader}
          fragmentShader={pcbSurfaceFragmentShader}
          uniforms={uniforms}
        />
      </mesh>

      {/* Gold Mounting Bezel Corner Standoffs */}
      {[
        [-2.95, -2.05],
        [2.95, -2.05],
        [-2.95, 2.05],
        [2.95, 2.05],
      ].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.14, z]}>
          <cylinderGeometry args={[0.14, 0.14, 0.12, 16]} />
          <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.22} />
        </mesh>
      ))}

      {/* Trace Tubes + Moving Pulses */}
      {traces.map((tr, i) => {
        const active = selectedGroupId === tr.id || hoveredGroupId === tr.id;
        return (
          <group key={tr.id}>
            <mesh>
              <tubeGeometry args={[tr.curve, 24, active ? 0.042 : 0.025, 8, false]} />
              <meshStandardMaterial
                color={tr.color}
                emissive={tr.color}
                emissiveIntensity={active ? 1.5 : 0.55}
                toneMapped={false}
              />
            </mesh>
            <mesh
              ref={(el) => {
                pulseRefs.current[i] = el;
              }}
            >
              <sphereGeometry args={[0.075, 12, 12]} />
              <meshStandardMaterial
                color="#ffffff"
                emissive={tr.color}
                emissiveIntensity={2.6}
                toneMapped={false}
              />
            </mesh>
          </group>
        );
      })}

      {/* 5 Interactive Skill Group Modules */}
      {skillGroups.map((group) => {
        const isCenter = group.id === "microcontrollers";
        const isSelected = selectedGroupId === group.id;
        const isHovered = hoveredGroupId === group.id;
        const size: [number, number, number] = isCenter
          ? [1.55, 0.36, 1.55]
          : [1.3, 0.24, 1.05];

        return (
          <group
            key={group.id}
            ref={(el) => {
              moduleRefs.current[group.id] = el;
            }}
            position={[group.boardPosition[0], group.boardPosition[1], group.boardPosition[2]]}
            onClick={(e) => {
              e.stopPropagation();
              onSelectGroup(group.id);
            }}
            onPointerOver={(e) => {
              e.stopPropagation();
              onHoverGroup(group.id);
              document.body.style.cursor = "pointer";
            }}
            onPointerOut={() => {
              onHoverGroup(null);
              document.body.style.cursor = "";
            }}
          >
            {/* Package Body */}
            <mesh castShadow receiveShadow>
              <boxGeometry args={size} />
              <meshStandardMaterial
                color={isCenter ? "#19202a" : "#151a22"}
                roughness={0.3}
                metalness={isCenter ? 0.78 : 0.5}
              />
            </mesh>

            {/* Glowing Accent Cap */}
            <mesh position={[0, size[1] / 2 + 0.015, 0]}>
              <boxGeometry args={[size[0] * 0.82, 0.03, size[2] * 0.82]} />
              <meshStandardMaterial
                color={accent}
                emissive={accent}
                emissiveIntensity={isSelected ? 1.35 : isHovered ? 0.9 : 0.32}
                roughness={0.25}
                metalness={0.6}
              />
            </mesh>

            {/* IC Lead Pins */}
            {[-0.4, -0.2, 0, 0.2, 0.4].map((offset, idx) => (
              <React.Fragment key={idx}>
                <mesh position={[offset * size[0], -size[1] / 2 + 0.04, size[2] / 2 + 0.05]}>
                  <boxGeometry args={[0.06, 0.06, 0.12]} />
                  <meshStandardMaterial color="#cfd5dd" metalness={0.95} roughness={0.2} />
                </mesh>
                <mesh position={[offset * size[0], -size[1] / 2 + 0.04, -size[2] / 2 - 0.05]}>
                  <boxGeometry args={[0.06, 0.06, 0.12]} />
                  <meshStandardMaterial color="#cfd5dd" metalness={0.95} roughness={0.2} />
                </mesh>
              </React.Fragment>
            ))}

            {/* Highlight Halo Ring when selected */}
            {isSelected && (
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -size[1] / 2 + 0.02, 0]}>
                <ringGeometry args={[isCenter ? 1.1 : 0.86, isCenter ? 1.2 : 0.94, 48]} />
                <meshBasicMaterial
                  color={accent}
                  transparent
                  opacity={0.75}
                  side={THREE.DoubleSide}
                />
              </mesh>
            )}
          </group>
        );
      })}
    </group>
  );
}
