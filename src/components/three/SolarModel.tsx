"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface SolarModelProps {
  sunlight: number; // 0..100
  isNight: boolean;
  loadOn: boolean;
  showEnergyFlow: boolean;
  batteryPct: number;
  voltage: number;
  current: number;
  power: number;
  explode: number;
  accent?: string;
}

function createSolarTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d");
  if (!ctx) return null;

  ctx.fillStyle = "#0a1c38";
  ctx.fillRect(0, 0, 512, 512);

  const cols = 6;
  const rows = 8;
  const cw = 512 / cols;
  const ch = 512 / rows;
  for (let x = 0; x < cols; x++) {
    for (let y = 0; y < rows; y++) {
      const grad = ctx.createLinearGradient(x * cw, y * ch, (x + 1) * cw, (y + 1) * ch);
      grad.addColorStop(0, "#102d5e");
      grad.addColorStop(0.5, "#173c7a");
      grad.addColorStop(1, "#0d254d");
      ctx.fillStyle = grad;
      ctx.fillRect(x * cw + 4, y * ch + 4, cw - 8, ch - 8);
    }
  }
  ctx.strokeStyle = "rgba(195,215,245,0.45)";
  ctx.lineWidth = 2;
  for (let i = 1; i < cols; i++) {
    ctx.beginPath();
    ctx.moveTo(i * cw, 0);
    ctx.lineTo(i * cw, 512);
    ctx.stroke();
  }
  return new THREE.CanvasTexture(c);
}

function drawLcdCanvas(
  ctx: CanvasRenderingContext2D,
  v: number,
  i: number,
  p: number,
  soc: number
) {
  ctx.fillStyle = "#0d281a";
  ctx.fillRect(0, 0, 320, 128);
  ctx.fillStyle = "#8cf5b0";
  ctx.font = "bold 24px monospace";
  ctx.fillText(`SOLAR ${v.toFixed(1)}V ${i.toFixed(2)}A`, 14, 42);
  ctx.fillText(`PWR ${p.toFixed(1)}W  BAT ${Math.round(soc)}%`, 14, 88);
  ctx.font = "14px monospace";
  ctx.fillStyle = "rgba(140,245,176,0.7)";
  ctx.fillText("DEMO SIM · 2x INA219", 14, 116);
}

export function SolarModel({
  sunlight,
  isNight,
  loadOn,
  showEnergyFlow,
  batteryPct,
  voltage,
  current,
  power,
  explode,
  accent = "#F6C86E",
}: SolarModelProps) {
  const solarTex = useMemo(() => createSolarTexture(), []);
  const solarParticlesRef = useRef<(THREE.Mesh | null)[]>([]);
  const loadParticlesRef = useRef<(THREE.Mesh | null)[]>([]);
  const lcdMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const lcdRef = useRef<{
    canvas: HTMLCanvasElement;
    ctx: CanvasRenderingContext2D;
    tex: THREE.CanvasTexture;
  } | null>(null);

  useEffect(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 320;
    canvas.height = 128;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const tex = new THREE.CanvasTexture(canvas);
    lcdRef.current = { canvas, ctx, tex };
    if (lcdMatRef.current) {
      lcdMatRef.current.map = tex;
      lcdMatRef.current.color.set("#ffffff");
      lcdMatRef.current.needsUpdate = true;
    }
    return () => {
      solarTex?.dispose();
      tex.dispose();
      lcdRef.current = null;
    };
  }, [solarTex]);

  const solarToHub = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-2.1, 0.35, 0),
        new THREE.Vector3(-1.1, 0.14, 0.65),
        new THREE.Vector3(0, 0.14, 0.35),
      ]),
    []
  );
  const hubToLoad = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.4, 0.14, 0.35),
        new THREE.Vector3(1.3, 0.14, 0.65),
        new THREE.Vector3(2.15, 0.25, 0.05),
      ]),
    []
  );

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const ld = lcdRef.current;
    if (ld) {
      drawLcdCanvas(ld.ctx, voltage, current, power, batteryPct);
      ld.tex.needsUpdate = true;
    }

    const genActive = !isNight && sunlight > 5 && showEnergyFlow;
    solarParticlesRef.current.forEach((m, idx) => {
      if (!m) return;
      m.visible = genActive;
      if (genActive) {
        const speed = 0.25 + (sunlight / 100) * 0.65;
        const u = (t * speed + idx * 0.33) % 1;
        m.position.copy(solarToHub.getPointAt(u));
      }
    });

    const loadActive = loadOn && showEnergyFlow;
    loadParticlesRef.current.forEach((m, idx) => {
      if (!m) return;
      m.visible = loadActive;
      if (loadActive) {
        const u = (t * 0.55 + idx * 0.33) % 1;
        m.position.copy(hubToLoad.getPointAt(u));
      }
    });
  });

  const effectiveSun = isNight ? 0.1 : 0.2 + (sunlight / 100) * 1.4;

  return (
    <group>
      {/* Dynamic Sunlight */}
      <directionalLight
        position={[-4 + (sunlight / 100) * 5, 5.5, 4]}
        intensity={effectiveSun * 1.8}
        color={isNight ? "#6b88c9" : "#ffe2a6"}
        castShadow
      />

      {/* Base Lab Platform */}
      <mesh receiveShadow position={[0, -0.1, 0]}>
        <boxGeometry args={[7.2, 0.2, 3.8]} />
        <meshStandardMaterial color="#12161e" roughness={0.68} metalness={0.32} />
      </mesh>

      {/* Solar Panel Assembly */}
      <group position={[-2.25, 0.55 + explode * 0.35, -0.2]} rotation={[0.42, 0.18, 0]}>
        {/* Aluminum Frame */}
        <mesh castShadow>
          <boxGeometry args={[2.1, 0.08, 2.55]} />
          <meshStandardMaterial color="#b8c0cc" metalness={0.85} roughness={0.28} />
        </mesh>
        {/* Photovoltaic Glass Face */}
        <mesh position={[0, 0.045, 0]}>
          <boxGeometry args={[1.96, 0.02, 2.4]} />
          <meshStandardMaterial
            map={solarTex ?? undefined}
            color="#ffffff"
            metalness={0.4}
            roughness={0.14}
            emissive={isNight ? "#000000" : accent}
            emissiveIntensity={isNight ? 0 : (sunlight / 100) * 0.14}
          />
        </mesh>
      </group>
      {/* Panel Support Stand */}
      <mesh position={[-2.25, 0.25, -0.2]} castShadow>
        <boxGeometry args={[0.18, 0.55, 0.6]} />
        <meshStandardMaterial color="#2a313d" metalness={0.6} roughness={0.4} />
      </mesh>

      {/* Central Monitoring Board (ESP32-30P + 2× INA219 + HW-736) */}
      <group position={[0, 0.1 + explode * 0.4, 0]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[2.25, 0.1, 1.9]} />
          <meshStandardMaterial color="#14322b" roughness={0.45} metalness={0.2} />
        </mesh>
        {/* 30-pin ESP32 */}
        <mesh position={[-0.45, 0.13, -0.22]} castShadow>
          <boxGeometry args={[0.82, 0.12, 1.1]} />
          <meshStandardMaterial color="#10151c" roughness={0.4} />
        </mesh>
        <mesh position={[-0.45, 0.21, -0.35]}>
          <boxGeometry args={[0.5, 0.06, 0.5]} />
          <meshStandardMaterial color="#cfd5dd" metalness={0.92} roughness={0.22} />
        </mesh>
        {/* Dual INA219 Sensors */}
        {[-0.25, 0.35].map((z, i) => (
          <mesh key={i} position={[0.62, 0.1, z]} castShadow>
            <boxGeometry args={[0.48, 0.08, 0.42]} />
            <meshStandardMaterial color="#1d4c85" roughness={0.35} />
          </mesh>
        ))}
        {/* HW-736 Module */}
        <mesh position={[0.05, 0.1, 0.6]} castShadow>
          <boxGeometry args={[0.72, 0.12, 0.38]} />
          <meshStandardMaterial color="#1f2530" roughness={0.45} metalness={0.35} />
        </mesh>
      </group>

      {/* LCD Readout Module */}
      <group position={[0, 0.72 + explode * 0.75, -0.92]} rotation={[-0.28, 0, 0]}>
        <mesh castShadow>
          <boxGeometry args={[1.65, 0.78, 0.14]} />
          <meshStandardMaterial color="#15201a" roughness={0.4} />
        </mesh>
        <mesh position={[0, 0, 0.075]}>
          <planeGeometry args={[1.46, 0.58]} />
          <meshBasicMaterial ref={lcdMatRef} color="#0d281a" />
        </mesh>
      </group>

      {/* Rechargeable Battery Pack */}
      <group position={[1.95, 0.28 + explode * 0.3, -0.82]}>
        <mesh castShadow>
          <boxGeometry args={[1.15, 0.56, 0.68]} />
          <meshStandardMaterial color="#232a36" roughness={0.38} metalness={0.45} />
        </mesh>
        {/* Level bar */}
        <mesh position={[-0.42 + (batteryPct / 100) * 0.42, 0.29, 0]}>
          <boxGeometry args={[Math.max(0.06, (batteryPct / 100) * 0.84), 0.03, 0.14]} />
          <meshStandardMaterial
            color={batteryPct > 25 ? "#83F59B" : "#ff6b6b"}
            emissive={batteryPct > 25 ? "#83F59B" : "#ff4d4d"}
            emissiveIntensity={1.4}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* Electrical Load Lamp */}
      <group position={[2.2, 0.05, 0.25]}>
        <mesh position={[0, 0.22, 0]} castShadow>
          <cylinderGeometry args={[0.28, 0.36, 0.44, 24]} />
          <meshStandardMaterial color="#242a34" metalness={0.7} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.72, 0]}>
          <sphereGeometry args={[0.32, 24, 24]} />
          <meshStandardMaterial
            color={loadOn ? "#ffe5a3" : "#404856"}
            emissive={loadOn ? "#ffcb66" : "#000000"}
            emissiveIntensity={loadOn ? 2.1 : 0}
            roughness={0.2}
          />
        </mesh>
        {loadOn && (
          <pointLight position={[0, 0.9, 0]} color="#ffd57a" intensity={3.2} distance={5} />
        )}
      </group>

      {/* Cable Paths */}
      <mesh>
        <tubeGeometry args={[solarToHub, 24, 0.03, 8, false]} />
        <meshStandardMaterial color="#2e3542" roughness={0.5} />
      </mesh>
      <mesh>
        <tubeGeometry args={[hubToLoad, 24, 0.03, 8, false]} />
        <meshStandardMaterial color="#2e3542" roughness={0.5} />
      </mesh>

      {/* Energy Flow Particles */}
      {[0, 1, 2].map((i) => (
        <mesh
          key={`s-${i}`}
          ref={(el) => {
            solarParticlesRef.current[i] = el;
          }}
        >
          <sphereGeometry args={[0.08, 12, 12]} />
          <meshStandardMaterial
            color={accent}
            emissive={accent}
            emissiveIntensity={2.8}
            toneMapped={false}
          />
        </mesh>
      ))}
      {[0, 1, 2].map((i) => (
        <mesh
          key={`l-${i}`}
          ref={(el) => {
            loadParticlesRef.current[i] = el;
          }}
        >
          <sphereGeometry args={[0.08, 12, 12]} />
          <meshStandardMaterial
            color="#66B9FF"
            emissive="#66B9FF"
            emissiveIntensity={2.6}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  );
}
