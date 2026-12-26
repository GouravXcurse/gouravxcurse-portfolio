"use client";

import React, { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

export function GlobeModel({ accent = "#75E1D0" }: { accent?: string }) {
  const globeRef = useRef<THREE.Group>(null);

  const nodes = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const count = 48;
    for (let i = 0; i < count; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const r = 1.9;
      pts.push(
        new THREE.Vector3(
          r * Math.sin(phi) * Math.cos(theta),
          r * Math.cos(phi),
          r * Math.sin(phi) * Math.sin(theta)
        )
      );
    }
    return pts;
  }, []);

  const arcs = useMemo(() => {
    const pairs = [
      [0, 11],
      [6, 18],
      [14, 28],
      [21, 35],
      [9, 41],
    ];
    return pairs.map(([a, b]) => {
      const p1 = nodes[a];
      const p2 = nodes[b];
      const mid = p1.clone().add(p2).multiplyScalar(0.5).normalize().multiplyScalar(2.45);
      return new THREE.QuadraticBezierCurve3(p1, mid, p2);
    });
  }, [nodes]);

  useFrame((_, delta) => {
    if (globeRef.current) {
      globeRef.current.rotation.y += delta * 0.16;
    }
  });

  return (
    <group ref={globeRef}>
      <mesh>
        <icosahedronGeometry args={[1.88, 2]} />
        <meshBasicMaterial color={accent} wireframe transparent opacity={0.18} />
      </mesh>
      <mesh>
        <sphereGeometry args={[1.85, 32, 32]} />
        <meshStandardMaterial
          color="#0b1219"
          roughness={0.85}
          metalness={0.2}
          transparent
          opacity={0.75}
        />
      </mesh>
      {nodes.map((p, i) => (
        <mesh key={i} position={p}>
          <sphereGeometry args={[i % 6 === 0 ? 0.05 : 0.025, 8, 8]} />
          <meshStandardMaterial
            color={accent}
            emissive={accent}
            emissiveIntensity={i % 6 === 0 ? 2 : 0.9}
            toneMapped={false}
          />
        </mesh>
      ))}
      {arcs.map((curve, i) => (
        <mesh key={i}>
          <tubeGeometry args={[curve, 24, 0.012, 6, false]} />
          <meshBasicMaterial color={accent} transparent opacity={0.65} />
        </mesh>
      ))}
      {/* Orbit rings */}
      <mesh rotation={[Math.PI / 2.2, 0.25, 0]}>
        <ringGeometry args={[2.35, 2.37, 96]} />
        <meshBasicMaterial color={accent} transparent opacity={0.25} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}
