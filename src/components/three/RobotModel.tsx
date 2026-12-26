"use client";

import React, { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import * as THREE from "three";

export type RobotExpression =
  | "idle"
  | "happy"
  | "curious"
  | "sleepy"
  | "surprised"
  | "thinking"
  | "listening"
  | "confused";

interface RobotModelProps {
  expression: RobotExpression;
  shellFinish: "white" | "graphite";
  explode: number;
  tiltAngle: number;
  touched: boolean;
  temperature: number;
  humidity: number;
  accent?: string;
}

function drawOledFace(
  ctx: CanvasRenderingContext2D,
  expression: RobotExpression,
  lookX: number,
  lookY: number,
  blink: number,
  time: number,
  accent: string,
  temp: number,
  hum: number
) {
  ctx.fillStyle = "#04070c";
  ctx.fillRect(0, 0, 512, 256);

  // Subtle OLED scanlines
  ctx.fillStyle = "rgba(255,255,255,0.025)";
  for (let y = 0; y < 256; y += 4) {
    ctx.fillRect(0, y, 512, 1);
  }

  ctx.save();
  ctx.shadowColor = accent;
  ctx.shadowBlur = 18;
  ctx.fillStyle = accent;
  ctx.strokeStyle = accent;
  ctx.lineWidth = 10;
  ctx.lineCap = "round";

  const ox = lookX * 26;
  const oy = lookY * 18;
  const lx = 166 + ox;
  const rx = 346 + ox;
  const cy = 118 + oy;

  const drawRoundedEye = (x: number, y: number, w: number, h: number, r = 22) => {
    const eh = Math.max(4, h * (1 - blink * 0.92));
    const ey = y - eh / 2;
    ctx.beginPath();
    ctx.roundRect(x - w / 2, ey, w, eh, Math.min(r, eh / 2));
    ctx.fill();
  };

  switch (expression) {
    case "happy": {
      // Smiling arched eyes
      ctx.beginPath();
      ctx.arc(lx, cy + 12, 40, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(rx, cy + 12, 40, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
      // Subtle mouth smile
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(256 + ox * 0.5, cy + 54, 24, 0.2 * Math.PI, 0.8 * Math.PI);
      ctx.stroke();
      break;
    }
    case "curious": {
      drawRoundedEye(lx, cy - 6, 68, 86, 26);
      drawRoundedEye(rx, cy + 6, 54, 58, 20);
      break;
    }
    case "sleepy": {
      ctx.beginPath();
      ctx.moveTo(lx - 36, cy + 10);
      ctx.quadraticCurveTo(lx, cy + 28, lx + 36, cy + 10);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(rx - 36, cy + 10);
      ctx.quadraticCurveTo(rx, cy + 28, rx + 36, cy + 10);
      ctx.stroke();
      ctx.font = "bold 24px monospace";
      const zOff = Math.sin(time * 2) * 8;
      ctx.fillText("Z", 425, 62 + zOff);
      ctx.font = "bold 16px monospace";
      ctx.fillText("z", 455, 42 - zOff);
      break;
    }
    case "surprised": {
      drawRoundedEye(lx, cy, 74, 96, 36);
      drawRoundedEye(rx, cy, 74, 96, 36);
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(256 + ox * 0.4, cy + 64, 14, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }
    case "thinking": {
      drawRoundedEye(lx, cy - 12, 60, 62, 20);
      drawRoundedEye(rx, cy - 12, 60, 62, 20);
      // Orbiting dots
      for (let i = 0; i < 3; i++) {
        const a = Math.sin(time * 5 + i * 1.1) * 5;
        ctx.beginPath();
        ctx.arc(224 + i * 32, cy + 62 + a, 6, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case "listening": {
      drawRoundedEye(lx, cy - 12, 58, 72, 24);
      drawRoundedEye(rx, cy - 12, 58, 72, 24);
      // Audio waveform bars
      for (let i = -4; i <= 4; i++) {
        const h = 10 + Math.abs(Math.sin(time * 8 + i * 0.7)) * 28;
        ctx.fillRect(256 + i * 20 - 4, 194 - h / 2, 8, h);
      }
      break;
    }
    case "confused": {
      drawRoundedEye(lx, cy, 56, 48, 16);
      drawRoundedEye(rx, cy - 8, 66, 82, 24);
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(230 + ox * 0.4, cy + 60);
      ctx.lineTo(250 + ox * 0.4, cy + 52);
      ctx.lineTo(268 + ox * 0.4, cy + 62);
      ctx.lineTo(286 + ox * 0.4, cy + 54);
      ctx.stroke();
      break;
    }
    case "idle":
    default: {
      ctx.fillStyle="#fff9e9";
      ctx.shadowColor="#ffebc9";
      drawRoundedEye(lx, cy, 54, 94, 27);
      drawRoundedEye(rx, cy, 54, 94, 27);
      break;
    }
  }

  ctx.restore();

  // Bottom mini DHT11 status strip
  ctx.textAlign = "left";
  ctx.fillStyle = "rgba(255,255,255,0.55)";
  ctx.font = "600 13px monospace";
  ctx.fillText(`KIRO // ${temp.toFixed(1)}C  ${Math.round(hum)}%RH`, 22, 238);
  ctx.textAlign = "right";
  ctx.fillStyle = accent;
  ctx.fillText(expression.toUpperCase(), 490, 238);
  ctx.textAlign = "left";
}

export function RobotModel({
  expression,
  shellFinish,
  explode,
  tiltAngle,
  touched,
  temperature,
  humidity,
  accent = "#B4ACFF",
}: RobotModelProps) {
  const rootRef = useRef<THREE.Group>(null);
  const reduced = useReducedMotion();
  const headRef = useRef<THREE.Group>(null);
  const frontShellRef = useRef<THREE.Group>(null);
  const backShellRef = useRef<THREE.Group>(null);
  const screenMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const canvasRef = useRef<{
    canvas: HTMLCanvasElement;
    ctx: CanvasRenderingContext2D;
    tex: THREE.CanvasTexture;
  } | null>(null);

  useEffect(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    canvasRef.current = { canvas, ctx, tex };
    if (screenMatRef.current) {
      screenMatRef.current.map = tex;
      screenMatRef.current.color.set("#ffffff");
      screenMatRef.current.needsUpdate = true;
    }
    return () => {
      tex.dispose();
      canvasRef.current = null;
    };
  }, []);

  const shellColor = shellFinish === "white" ? "#eeece6" : "#393d43";
  const trimColor = shellFinish === "white" ? "#252b35" : "#3a4252";

  useFrame((state, delta) => {
    const t = reduced ? 0 : state.clock.elapsedTime;
    const ease = reduced ? 1 : 1 - Math.exp(-delta * 5);

    // Periodic natural blink
    const blinkCycle = t % 4.2;
    const blink =
      expression === "sleepy"
        ? 0
        : blinkCycle > 4.02
          ? Math.sin(((blinkCycle - 4.02) / 0.18) * Math.PI)
          : 0;

    const cd = canvasRef.current;
    if (cd) {
      drawOledFace(
        cd.ctx,
        expression,
        state.pointer.x,
        -state.pointer.y,
        blink,
        t,
        accent,
        temperature,
        humidity
      );
      cd.tex.needsUpdate = true;
    }

    if (rootRef.current) {
      const bounce = touched ? Math.sin(t * 28) * 0.08 : 0;
      rootRef.current.position.y = bounce;
      rootRef.current.rotation.z = THREE.MathUtils.lerp(
        rootRef.current.rotation.z,
        THREE.MathUtils.degToRad(tiltAngle),
        ease
      );
    }

    if (headRef.current) {
      const targetY = reduced ? 0 : state.pointer.x * 0.24 + .06 * Math.sin(t * 1.4);
      const targetX =
        expression === "sleepy"
          ? 0.22
          : (reduced ? 0 : -state.pointer.y * 0.1) + (expression === "curious" ? -0.08 : 0);
      headRef.current.rotation.y = THREE.MathUtils.lerp(
        headRef.current.rotation.y,
        targetY,
        ease
      );
      headRef.current.rotation.x = THREE.MathUtils.lerp(
        headRef.current.rotation.x,
        targetX,
        ease
      );
    }

    if (frontShellRef.current) {
      frontShellRef.current.position.z = THREE.MathUtils.lerp(
        frontShellRef.current.position.z,
        0.74 + explode * 0.9,
        ease
      );
    }
    if (backShellRef.current) {
      backShellRef.current.position.z = THREE.MathUtils.lerp(
        backShellRef.current.position.z,
        -0.72 - explode * 0.85,
        ease
      );
    }
  });

  return (
    <group>
      {/* Desk Surface */}
      <mesh receiveShadow position={[0, -1.25, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[4.5, 64]} />
        <meshStandardMaterial color="#252529" roughness={0.66} metalness={0.19} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.24, 0]}>
        <ringGeometry args={[1.4, 1.44, 48]} />
        <meshBasicMaterial color={accent} transparent opacity={0.28} />
      </mesh>

      <group ref={rootRef} position={[0, 0, 0]}>
        {/* Compact Desk Base / Feet */}
        <RoundedBox args={[1.54,.16,1.08]} radius={.075} position={[0,-1.152,0]} castShadow>
          <meshStandardMaterial color={trimColor} roughness={0.44} metalness={0.52} />
        </RoundedBox>
        <mesh position={[0,-1.03,0]}>
          <cylinderGeometry args={[.53,.56,.31,48]}/>
          <meshStandardMaterial color="#545860" roughness={.21} metalness={.84}/>
        </mesh>

        {/* Robot Body / Head Enclosure */}
        <group ref={headRef} position={[0, -0.05, 0]}>
          {/* Core Internal Frame (always centered) */}
          <RoundedBox args={[2,1.83,1.6]} radius={.28} smoothness={6} castShadow receiveShadow>
            <meshStandardMaterial
              color={shellColor}
              roughness={0.34}
              metalness={shellFinish === "white" ? 0.33 : 0.68}
              transparent={explode > 0.2}
              opacity={explode > 0.2 ? 0.35 : 1}
            />
          </RoundedBox>

          {/* INTERNAL HARDWARE (highlighted during exploded view) */}
          {/* ESP32-C3 Mini */}
          <group position={[0, 0.1, 0]}>
            <mesh>
              <boxGeometry args={[0.72, 0.9, 0.08]} />
              <meshStandardMaterial color="#123d35" roughness={0.4} />
            </mesh>
            <mesh position={[0, 0.05, 0.06]}>
              <boxGeometry args={[0.42, 0.42, 0.06]} />
              <meshStandardMaterial
                color="#cfd6df"
                metalness={0.92}
                roughness={0.2}
                emissive={accent}
                emissiveIntensity={explode * 0.45}
              />
            </mesh>
          </group>
          {/* MPU6050 IMU */}
          <mesh position={[-0.62, -0.32, 0]}>
            <boxGeometry args={[0.4, 0.34, 0.08]} />
            <meshStandardMaterial
              color="#1b4d8a"
              emissive="#66B9FF"
              emissiveIntensity={explode * 0.7}
            />
          </mesh>
          {/* DHT11 Sensor Block */}
          <mesh position={[0.62, -0.32, 0]}>
            <boxGeometry args={[0.38, 0.46, 0.2]} />
            <meshStandardMaterial
              color="#3c8ed6"
              emissive="#75E1D0"
              emissiveIntensity={explode * 0.6}
            />
          </mesh>

          {/* Top Touch Sensor Pad */}
          <mesh position={[0, 0.916, 0]} castShadow>
            <cylinderGeometry args={[0.25, 0.26, 0.022, 48]} />
            <meshStandardMaterial
              color={touched ? accent : shellColor}
              emissive={touched ? accent : "#000000"}
              emissiveIntensity={touched ? 1.8 : 0}
              roughness={0.3}
              metalness={0.5}
            />
          </mesh>

          <mesh position={[0,.921,0]} rotation={[Math.PI/2,0,0]}>
            <torusGeometry args={[.26,.009,8,56]}/>
            <meshStandardMaterial color={trimColor} emissive={accent}
              emissiveIntensity={expression==="listening"?2.2:0} />
          </mesh>
          {/* Recessed speaker slots and lid seam */}
          {[-1, 1].map(x => (
            <group key={x} position={[x, 0, 0]}>
              <mesh position={[0,.48,0]}>
                <boxGeometry args={[.004,.009,1.03]}/>
                <meshStandardMaterial color="#626367"/>
              </mesh>
              {Array.from({length:9},(_,i)=>
                <mesh key={i} position={[0,-.55+i*.043,0]}>
                  <boxGeometry args={[.006,.016,.76]}/>
                  <meshStandardMaterial color="#121316" roughness={.6}/>
                </mesh>
              )}
            </group>
          ))}

          {/* Front OLED Bezel & Live Face Canvas */}
          <group ref={frontShellRef} position={[0, .055, 0.74]}>
            <RoundedBox args={[1.85,1.38,.242]} radius={.12} castShadow>
              <meshStandardMaterial color="#101114" roughness={.16} metalness={.34}/>
            </RoundedBox>
            <mesh position={[0, 0, 0.123]}>
              <planeGeometry args={[1.57, 0.8]} />
              <meshBasicMaterial ref={screenMatRef} color="#04070c" toneMapped={false} />
            </mesh>
          </group>

          {/* Rear Shell Cap */}
          <group ref={backShellRef} position={[0, 0, -0.72]}>
            <RoundedBox args={[1.65,1.46,.2]} radius={.09} castShadow>
              <meshStandardMaterial
                color={shellColor}
                roughness={0.32}
                metalness={shellFinish === "white" ? 0.12 : 0.55}
              />
            </RoundedBox>
            {/* Ventilation grille slots for DHT11 */}
            {[-0.28, -0.14, 0, 0.14, 0.28].map((y, i) => (
              <mesh key={i} position={[0.45, y, -0.105]}>
                <boxGeometry args={[0.5, 0.045, 0.03]} />
                <meshStandardMaterial color="#10141c" />
              </mesh>
            ))}
          </group>
        </group>
      </group>
    </group>
  );
}
