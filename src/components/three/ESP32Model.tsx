"use client";

import React, { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface ESP32ModelProps {
  explode?: number;
  accent?: string;
  autoRotate?: boolean;
  onSelectPart?: (part: string) => void;
  highlightedPart?: string | null;
}

function createShieldTexture(accent: string): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  // Brushed metallic base
  const grad = ctx.createLinearGradient(0, 0, 512, 512);
  grad.addColorStop(0, "#c8ced6");
  grad.addColorStop(0.5, "#9ea6b2");
  grad.addColorStop(1, "#cfd5dd");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Brushed micro-lines
  ctx.strokeStyle = "rgba(255,255,255,0.16)";
  for (let y = 0; y < 512; y += 3) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }

  // Border inset
  ctx.strokeStyle = "#48505c";
  ctx.lineWidth = 6;
  ctx.strokeRect(24, 24, 464, 464);

  // Etched branding
  ctx.fillStyle = "#2b3038";
  ctx.font = "bold 44px monospace";
  ctx.textAlign = "center";
  ctx.fillText("ESP32", 256, 175);
  ctx.font = "600 24px monospace";
  ctx.fillText("WROOM-32", 256, 220);

  ctx.fillStyle = "#404854";
  ctx.font = "500 18px monospace";
  ctx.fillText("2.4 GHz Wi-Fi + BLE", 256, 290);
  ctx.fillText("DUAL-CORE MCU", 256, 325);

  // Subtle geometric emblem
  ctx.strokeStyle = accent;
  ctx.lineWidth = 5;
  ctx.strokeRect(216, 370, 80, 50);
  ctx.beginPath();
  ctx.arc(256, 395, 10, 0, Math.PI * 2);
  ctx.fillStyle = accent;
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 4;
  return tex;
}

function createPcbTexture(accent: string): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.fillStyle = "#0e1217";
  ctx.fillRect(0, 0, 512, 1024);

  // Copper trace sheen beneath dark solder mask
  ctx.strokeStyle = "rgba(117, 225, 208, 0.22)";
  ctx.lineWidth = 3;
  for (let i = 0; i < 15; i++) {
    const y = 140 + i * 54;
    ctx.beginPath();
    ctx.moveTo(40, y);
    ctx.lineTo(130, y);
    ctx.lineTo(175, y + (i % 2 === 0 ? 18 : -18));
    ctx.lineTo(240, y + (i % 2 === 0 ? 18 : -18));
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(472, y);
    ctx.lineTo(382, y);
    ctx.lineTo(337, y + (i % 2 === 0 ? -18 : 18));
    ctx.lineTo(272, y + (i % 2 === 0 ? -18 : 18));
    ctx.stroke();
  }

  // Gold PCB meander antenna at top
  ctx.strokeStyle = "#d9b45b";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(110, 120);
  ctx.lineTo(110, 42);
  ctx.lineTo(165, 42);
  ctx.lineTo(165, 96);
  ctx.lineTo(220, 96);
  ctx.lineTo(220, 42);
  ctx.lineTo(275, 42);
  ctx.lineTo(275, 96);
  ctx.lineTo(330, 96);
  ctx.lineTo(330, 42);
  ctx.lineTo(402, 42);
  ctx.lineTo(402, 120);
  ctx.stroke();

  // Silk-screen pin labels
  ctx.fillStyle = "rgba(240,244,248,0.75)";
  ctx.font = "bold 18px monospace";
  const leftLabels = ["EN", "VP", "VN", "34", "35", "32", "33", "25", "26", "27", "14", "12", "13", "GND", "VIN"];
  const rightLabels = ["23", "22", "TX0", "RX0", "21", "19", "18", "05", "17", "16", "04", "02", "15", "GND", "3V3"];
  leftLabels.forEach((lbl, i) => {
    ctx.fillText(lbl, 60, 146 + i * 54);
  });
  ctx.textAlign = "right";
  rightLabels.forEach((lbl, i) => {
    ctx.fillText(lbl, 452, 146 + i * 54);
  });

  // Silkscreen footer
  ctx.textAlign = "center";
  ctx.fillStyle = accent;
  ctx.font = "bold 20px monospace";
  ctx.fillText("GK-LAB · ESP32 DEVKIT", 256, 975);

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 4;
  return tex;
}

export function ESP32Model({
  explode = 0,
  accent = "#75E1D0",
  autoRotate = true,
  onSelectPart,
  highlightedPart,
}: ESP32ModelProps) {
  const rootRef = useRef<THREE.Group>(null);
  const pulseRef = useRef<THREE.Mesh>(null);
  const shieldLayerRef = useRef<THREE.Group>(null);
  const pinsLayerRef = useRef<THREE.Group>(null);
  const usbLayerRef = useRef<THREE.Group>(null);
  const chipLayerRef = useRef<THREE.Group>(null);

  const shieldTex = useMemo(() => createShieldTexture(accent), [accent]);
  const pcbTex = useMemo(() => createPcbTexture(accent), [accent]);

  const pinPositions = useMemo(() => {
    const arr: [number, number][] = [];
    for (let i = 0; i < 15; i++) {
      const z = -1.62 + i * 0.23;
      arr.push([-0.92, z]);
      arr.push([0.92, z]);
    }
    return arr;
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (rootRef.current) {
      if (autoRotate) {
        const targetY = Math.sin(t * 0.28) * 0.35 + state.pointer.x * 0.42;
        const targetX = 0.22 - state.pointer.y * 0.28 + Math.cos(t * 0.36) * 0.06;
        rootRef.current.rotation.y = THREE.MathUtils.lerp(
          rootRef.current.rotation.y,
          targetY,
          Math.min(1, delta * 3.2)
        );
        rootRef.current.rotation.x = THREE.MathUtils.lerp(
          rootRef.current.rotation.x,
          targetX,
          Math.min(1, delta * 3.2)
        );
      }
      rootRef.current.position.y = Math.sin(t * 1.1) * 0.08;
    }

    // Smooth exploded-view separation
    if (shieldLayerRef.current) {
      shieldLayerRef.current.position.y = THREE.MathUtils.lerp(
        shieldLayerRef.current.position.y,
        0.16 + explode * 0.85,
        0.1
      );
    }
    if (chipLayerRef.current) {
      chipLayerRef.current.position.y = THREE.MathUtils.lerp(
        chipLayerRef.current.position.y,
        0.09 + explode * 0.42,
        0.1
      );
    }
    if (pinsLayerRef.current) {
      pinsLayerRef.current.position.y = THREE.MathUtils.lerp(
        pinsLayerRef.current.position.y,
        -0.18 - explode * 0.65,
        0.1
      );
    }
    if (usbLayerRef.current) {
      usbLayerRef.current.position.z = THREE.MathUtils.lerp(
        usbLayerRef.current.position.z,
        1.98 + explode * 0.55,
        0.1
      );
    }
    if (pulseRef.current) {
      const mat = pulseRef.current.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = 1.6 + Math.sin(t * 4.2) * 0.9;
    }
  });

  const em = (part: string) =>
    highlightedPart === part ? new THREE.Color(accent) : new THREE.Color("#000000");

  return (
    <group ref={rootRef} scale={1.18}>
      {/* Main PCB Substrate */}
      <mesh
        castShadow
        receiveShadow
        onClick={(e) => {
          e.stopPropagation();
          onSelectPart?.("PCB Substrate");
        }}
      >
        <boxGeometry args={[2.16, 0.12, 4.15]} />
        <meshStandardMaterial
          map={pcbTex ?? undefined}
          color={pcbTex ? "#ffffff" : "#11161d"}
          roughness={0.42}
          metalness={0.28}
          emissive={em("PCB Substrate")}
          emissiveIntensity={0.25}
        />
      </mesh>

      {/* Gold PCB Mounting Holes / Standoffs */}
      {[
        [-0.95, 1.9],
        [0.95, 1.9],
        [-0.95, -1.9],
        [0.95, -1.9],
      ].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.065, z]}>
          <cylinderGeometry args={[0.09, 0.09, 0.025, 24]} />
          <meshStandardMaterial color="#d4af37" metalness={0.92} roughness={0.22} />
        </mesh>
      ))}

      {/* Internal Silicon Die & Carrier (revealed in exploded view) */}
      <group ref={chipLayerRef} position={[0, 0.09, -0.58]}>
        <mesh castShadow>
          <boxGeometry args={[1.28, 0.06, 1.38]} />
          <meshStandardMaterial color="#18322c" roughness={0.45} metalness={0.2} />
        </mesh>
        <mesh position={[0, 0.045, 0]}>
          <boxGeometry args={[0.52, 0.05, 0.52]} />
          <meshStandardMaterial
            color="#0b0d10"
            roughness={0.2}
            metalness={0.8}
            emissive={accent}
            emissiveIntensity={0.22 + explode * 0.4}
          />
        </mesh>
        {/* Tiny crystal oscillator */}
        <mesh position={[0.42, 0.045, 0.34]}>
          <boxGeometry args={[0.2, 0.04, 0.14]} />
          <meshStandardMaterial color="#cfd5dc" metalness={0.95} roughness={0.18} />
        </mesh>
      </group>

      {/* ESP-WROOM-32 RF Metallic Shield */}
      <group
        ref={shieldLayerRef}
        position={[0, 0.16, -0.66]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectPart?.("ESP32-WROOM-32 RF Shield");
        }}
      >
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.24, 0.22, 1.24]} />
          <meshStandardMaterial
            map={shieldTex ?? undefined}
            color="#d8dde4"
            metalness={0.88}
            roughness={0.24}
            emissive={em("ESP32-WROOM-32 RF Shield")}
            emissiveIntensity={0.28}
          />
        </mesh>
      </group>

      {/* Antenna keep-out raised gold traces */}
      <mesh position={[0, 0.075, -1.66]}>
        <boxGeometry args={[1.2, 0.02, 0.52]} />
        <meshStandardMaterial color="#0b0d11" roughness={0.55} metalness={0.15} />
      </mesh>

      {/* Voltage Regulator AMS1117 */}
      <mesh
        position={[-0.45, 0.12, 0.85]}
        castShadow
        onClick={(e) => {
          e.stopPropagation();
          onSelectPart?.("AMS1117 Regulator");
        }}
      >
        <boxGeometry args={[0.46, 0.14, 0.36]} />
        <meshStandardMaterial color="#181b20" roughness={0.38} metalness={0.25} />
      </mesh>
      <mesh position={[-0.45, 0.09, 0.64]}>
        <boxGeometry args={[0.24, 0.06, 0.12]} />
        <meshStandardMaterial color="#cfd4dc" metalness={0.92} roughness={0.22} />
      </mesh>

      {/* CP2102 USB-UART Bridge IC */}
      <mesh
        position={[0.32, 0.1, 0.92]}
        castShadow
        onClick={(e) => {
          e.stopPropagation();
          onSelectPart?.("CP2102 USB-UART Bridge");
        }}
      >
        <boxGeometry args={[0.38, 0.08, 0.38]} />
        <meshStandardMaterial
          color="#16191e"
          roughness={0.3}
          metalness={0.3}
          emissive={em("CP2102 USB-UART Bridge")}
          emissiveIntensity={0.35}
        />
      </mesh>

      {/* Tactile EN & BOOT Switches */}
      {[-0.48, 0.48].map((x, i) => (
        <group
          key={i}
          position={[x, 0.11, 1.56]}
          onClick={(e) => {
            e.stopPropagation();
            onSelectPart?.(i === 0 ? "EN Reset Button" : "BOOT Flash Button");
          }}
        >
          <mesh castShadow>
            <boxGeometry args={[0.26, 0.1, 0.22]} />
            <meshStandardMaterial color="#bfc6d0" metalness={0.85} roughness={0.25} />
          </mesh>
          <mesh position={[0, 0.065, 0]}>
            <cylinderGeometry args={[0.065, 0.065, 0.05, 16]} />
            <meshStandardMaterial color="#1d2128" roughness={0.4} />
          </mesh>
        </group>
      ))}

      {/* Power & Status LEDs */}
      <mesh ref={pulseRef} position={[-0.22, 0.1, 1.3]}>
        <boxGeometry args={[0.1, 0.05, 0.06]} />
        <meshStandardMaterial
          color={accent}
          emissive={accent}
          emissiveIntensity={2.0}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[0.22, 0.1, 1.3]}>
        <boxGeometry args={[0.1, 0.05, 0.06]} />
        <meshStandardMaterial
          color="#ff6b6b"
          emissive="#ff4d4d"
          emissiveIntensity={1.4}
          toneMapped={false}
        />
      </mesh>

      {/* Electrolytic / Tantalum Capacitors */}
      {[-0.1, 0.08, 0.56].map((x, i) => (
        <mesh key={i} position={[x, 0.1, 0.35 + (i % 2) * 0.18]}>
          <boxGeometry args={[0.12, 0.08, 0.18]} />
          <meshStandardMaterial color="#d4a056" roughness={0.42} metalness={0.25} />
        </mesh>
      ))}

      {/* USB-C Connector */}
      <group
        ref={usbLayerRef}
        position={[0, 0.12, 1.98]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectPart?.("USB-C Port");
        }}
      >
        <mesh castShadow>
          <boxGeometry args={[0.66, 0.24, 0.44]} />
          <meshStandardMaterial color="#cdd3dc" metalness={0.95} roughness={0.18} />
        </mesh>
        <mesh position={[0, 0, 0.2]}>
          <boxGeometry args={[0.52, 0.12, 0.06]} />
          <meshStandardMaterial color="#101318" roughness={0.5} />
        </mesh>
      </group>

      {/* Dual 15-Pin Gold Header Rails */}
      <group
        ref={pinsLayerRef}
        position={[0, -0.18, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectPart?.("30-Pin GPIO Headers");
        }}
      >
        {[-0.92, 0.92].map((x, i) => (
          <mesh key={i} position={[x, 0.08, -0.01]}>
            <boxGeometry args={[0.16, 0.14, 3.5]} />
            <meshStandardMaterial color="#13161c" roughness={0.55} />
          </mesh>
        ))}
        {pinPositions.map(([x, z], i) => (
          <mesh key={i} position={[x, -0.14, z]}>
            <boxGeometry args={[0.045, 0.36, 0.045]} />
            <meshStandardMaterial color="#e0b84f" metalness={0.95} roughness={0.2} />
          </mesh>
        ))}
      </group>

      {/* Subtle orbiting signal ring */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.05, 0]}>
        <ringGeometry args={[2.55, 2.58, 96]} />
        <meshBasicMaterial
          color={accent}
          transparent
          opacity={0.25 + explode * 0.2}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}
