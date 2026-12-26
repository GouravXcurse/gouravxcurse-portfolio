"use client";

import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

export interface SmartHomeState {
  livingLight: boolean;
  bedroomLight: boolean;
  workspaceLight: boolean;
  fanSpeed: number; // 0..3
  doorOpen: boolean;
  applianceOn: boolean;
  isNight: boolean;
  selectedRoom: string | null;
  assistantActive: boolean;
  accent?: string;
}

export function HomeModel({
  livingLight,
  bedroomLight,
  workspaceLight,
  fanSpeed,
  doorOpen,
  applianceOn,
  isNight,
  selectedRoom,
  assistantActive,
  accent = "#66B9FF",
}: SmartHomeState) {
  const fanRef = useRef<THREE.Group>(null);
  const doorRef = useRef<THREE.Group>(null);
  const pulseRingRef = useRef<THREE.Mesh>(null);
  const orbRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (fanRef.current) {
      fanRef.current.rotation.y += delta * fanSpeed * 5.2;
    }
    if (doorRef.current) {
      doorRef.current.rotation.y = THREE.MathUtils.lerp(
        doorRef.current.rotation.y,
        doorOpen ? -Math.PI * 0.45 : 0,
        delta * 5
      );
    }
    if (pulseRingRef.current) {
      const s = 0.6 + ((t * (assistantActive ? 1.6 : 0.7)) % 1) * 2.8;
      pulseRingRef.current.scale.set(s, s, 1);
      const mat = pulseRingRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = Math.max(0, 1 - (s - 0.6) / 2.8) * (assistantActive ? 0.8 : 0.35);
    }
    if (orbRef.current) {
      orbRef.current.position.y = 0.55 + Math.sin(t * 3.5) * 0.06;
      const sc = assistantActive ? 1.15 + Math.sin(t * 10) * 0.12 : 1;
      orbRef.current.scale.setScalar(sc);
    }
  });

  const wallColor = isNight ? "#1c2432" : "#cfd6e2";
  const floorHighlight = (room: string) =>
    selectedRoom === room ? accent : isNight ? "#151b26" : "#dde2ea";

  return (
    <group position={[0, -0.35, 0]}>
      {/* Ambient / Day-Night Key Light */}
      <directionalLight
        position={[5, 8, 5]}
        intensity={isNight ? 0.45 : 1.75}
        color={isNight ? "#6e91d4" : "#fff5e4"}
        castShadow
      />

      {/* Base Floor Slab */}
      <mesh receiveShadow position={[0, 0, 0]}>
        <boxGeometry args={[6.2, 0.2, 4.4]} />
        <meshStandardMaterial color="#151b24" roughness={0.7} />
      </mesh>

      {/* Room Floor Zones */}
      {/* Living Room (Left Front) */}
      <mesh receiveShadow position={[-1.45, 0.11, 0.9]}>
        <boxGeometry args={[2.9, 0.03, 2.2]} />
        <meshStandardMaterial color={floorHighlight("living")} roughness={0.65} />
      </mesh>
      {/* Workspace (Right Front) */}
      <mesh receiveShadow position={[1.55, 0.11, 0.9]}>
        <boxGeometry args={[2.8, 0.03, 2.2]} />
        <meshStandardMaterial color={floorHighlight("workspace")} roughness={0.65} />
      </mesh>
      {/* Bedroom (Back Left) */}
      <mesh receiveShadow position={[-1.45, 0.11, -1.1]}>
        <boxGeometry args={[2.9, 0.03, 1.8]} />
        <meshStandardMaterial color={floorHighlight("bedroom")} roughness={0.65} />
      </mesh>
      {/* Utility / ESP32 Hub Zone (Back Right) */}
      <mesh receiveShadow position={[1.55, 0.11, -1.1]}>
        <boxGeometry args={[2.8, 0.03, 1.8]} />
        <meshStandardMaterial color={floorHighlight("hub")} roughness={0.65} />
      </mesh>

      {/* Cutaway Back & Side Walls */}
      <mesh castShadow receiveShadow position={[0, 1.0, -2.1]}>
        <boxGeometry args={[6.2, 1.8, 0.18]} />
        <meshStandardMaterial color={wallColor} roughness={0.6} />
      </mesh>
      <mesh castShadow receiveShadow position={[-3.0, 1.0, 0]}>
        <boxGeometry args={[0.18, 1.8, 4.2]} />
        <meshStandardMaterial color={wallColor} roughness={0.6} />
      </mesh>
      {/* Interior Dividers */}
      <mesh castShadow position={[0, 0.78, -1.1]}>
        <boxGeometry args={[0.12, 1.36, 1.9]} />
        <meshStandardMaterial color={wallColor} roughness={0.6} />
      </mesh>
      <mesh castShadow position={[-1.45, 0.78, -0.15]}>
        <boxGeometry args={[2.9, 1.36, 0.12]} />
        <meshStandardMaterial color={wallColor} roughness={0.6} />
      </mesh>

      {/* Hinged Virtual Door */}
      <group position={[0.05, 0.12, 1.8]}>
        <group ref={doorRef}>
          <mesh position={[0.45, 0.65, 0]} castShadow>
            <boxGeometry args={[0.9, 1.3, 0.08]} />
            <meshStandardMaterial color={doorOpen ? accent : "#434c5e"} roughness={0.4} />
          </mesh>
        </group>
      </group>

      {/* Living Room Sofa + Lamp */}
      <mesh position={[-1.85, 0.36, 1.05]} castShadow>
        <boxGeometry args={[1.45, 0.48, 0.65]} />
        <meshStandardMaterial color="#343d4d" roughness={0.75} />
      </mesh>
      <mesh position={[-0.75, 0.68, 0.65]}>
        <cylinderGeometry args={[0.16, 0.22, 0.32, 18]} />
        <meshStandardMaterial
          color={livingLight ? "#ffe7ab" : "#495264"}
          emissive={livingLight ? "#ffcb66" : "#000000"}
          emissiveIntensity={livingLight ? 2.2 : 0}
        />
      </mesh>
      {livingLight && (
        <pointLight position={[-1.3, 1.4, 0.9]} color="#ffd88c" intensity={4.5} distance={4.5} />
      )}

      {/* Living Room Ceiling Fan */}
      <group position={[-1.45, 1.65, 0.9]}>
        <mesh>
          <cylinderGeometry args={[0.16, 0.16, 0.08, 16]} />
          <meshStandardMaterial color="#2a313d" metalness={0.7} />
        </mesh>
        <group ref={fanRef}>
          {[0, 1, 2, 3].map((i) => (
            <mesh
              key={i}
              rotation={[0, (i * Math.PI) / 2, 0]}
              position={[Math.cos((i * Math.PI) / 2) * 0.45, 0, Math.sin((i * Math.PI) / 2) * 0.45]}
            >
              <boxGeometry args={[0.68, 0.03, 0.14]} />
              <meshStandardMaterial color={fanSpeed > 0 ? accent : "#3c4556"} />
            </mesh>
          ))}
        </group>
      </group>

      {/* Workspace Desk + Monitor (Appliance) */}
      <mesh position={[1.95, 0.45, 0.85]} castShadow>
        <boxGeometry args={[1.4, 0.1, 0.72]} />
        <meshStandardMaterial color="#2d3442" roughness={0.5} />
      </mesh>
      <mesh position={[1.95, 0.82, 0.7]}>
        <boxGeometry args={[0.85, 0.48, 0.06]} />
        <meshStandardMaterial
          color={applianceOn ? "#182b44" : "#11151d"}
          emissive={applianceOn ? accent : "#000000"}
          emissiveIntensity={applianceOn ? 1.4 : 0}
        />
      </mesh>
      {workspaceLight && (
        <pointLight position={[1.65, 1.45, 0.9]} color="#b8dcff" intensity={4.0} distance={4.5} />
      )}

      {/* Bedroom Bed + Lamp */}
      <mesh position={[-1.75, 0.34, -1.25]} castShadow>
        <boxGeometry args={[1.55, 0.42, 1.1]} />
        <meshStandardMaterial color="#3c465c" roughness={0.8} />
      </mesh>
      {bedroomLight && (
        <pointLight position={[-1.4, 1.35, -1.1]} color="#ffd5a3" intensity={3.8} distance={4} />
      )}

      {/* Central ESP32-S3 Voice & Automation Hub */}
      <group position={[1.55, 0.15, -1.1]}>
        <mesh castShadow>
          <boxGeometry args={[1.0, 0.18, 1.0]} />
          <meshStandardMaterial color="#12283d" metalness={0.5} roughness={0.35} />
        </mesh>
        <mesh ref={orbRef} position={[0, 0.55, 0]}>
          <icosahedronGeometry args={[0.24, 1]} />
          <meshStandardMaterial
            color={accent}
            emissive={accent}
            emissiveIntensity={assistantActive ? 2.5 : 1.1}
            toneMapped={false}
          />
        </mesh>
        <mesh ref={pulseRingRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.12, 0]}>
          <ringGeometry args={[0.45, 0.52, 48]} />
          <meshBasicMaterial color={accent} transparent opacity={0.5} side={THREE.DoubleSide} />
        </mesh>
      </group>
    </group>
  );
}
