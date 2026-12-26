"use client";

import React, { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import * as THREE from "three";

export interface DroneStateProps {
  flying: boolean;
  throttle: number; // 0..100
  pitch: number; // -20..20 deg
  roll: number; // -20..20 deg
  yaw: number; // -180..180 deg
  explode: number; // 0..1
  wireframe?: boolean;
  accent?: string;
}

const ARM_CONFIGS: { x: number; z: number; angle: number; dir: number; label: string }[] = [
  { x: 1.35, z: 1.35, angle: Math.PI / 4, dir: 1, label: "M1" },
  { x: -1.35, z: 1.35, angle: -Math.PI / 4, dir: -1, label: "M2" },
  { x: -1.35, z: -1.35, angle: Math.PI / 4, dir: 1, label: "M3" },
  { x: 1.35, z: -1.35, angle: -Math.PI / 4, dir: -1, label: "M4" },
];

// Loft a series of airfoil sections, twisting from a pitched root to a swept tip.
function bladeGeometry(hand:number){
  const vertices:number[]=[], triangles:number[]=[];
  const slices=28, sides=12;
  for(let i=0;i<=slices;i++){
    const s=i/slices;
    const pitch=hand*(.52-.37*s);
    const chord=(.041+.06*Math.sin(Math.PI*s*.9))*Math.sqrt(1-s**9);
    for(let j=0;j<sides;j++){
      const theta=2*Math.PI*j/sides;
      const z=chord*Math.cos(theta),y=chord*.18*Math.sin(theta);
      vertices.push(.036+.804*s,y*Math.cos(pitch)-z*Math.sin(pitch),
        z*Math.cos(pitch)+y*Math.sin(pitch)+hand*.071*s**3);
      if(i<slices){
        const a=i*sides+j,b=i*sides+(j+1)%sides;
        triangles.push(a,a+sides,b,b,a+sides,b+sides);
      }
    }
  }
  const blade=new THREE.BufferGeometry();
  blade.setAttribute("position",new THREE.Float32BufferAttribute(vertices,3));
  blade.setIndex(triangles);
  blade.addGroup(0,24*sides*6,0);
  blade.addGroup(24*sides*6,4*sides*6,1);
  blade.computeVertexNormals();
  return blade;
}

export function DroneModel({
  flying,
  throttle,
  pitch,
  roll,
  yaw,
  explode,
  wireframe = false,
  accent = "#75E1D0",
}: DroneStateProps) {
  const craftRef = useRef<THREE.Group>(null);
  const reduced = useReducedMotion();
  const blades=useMemo(()=>[bladeGeometry(1),bladeGeometry(-1)],[]);
  const propRefs = useRef<(THREE.Group | null)[]>([]);
  const motorRefs = useRef<(THREE.Group | null)[]>([]);
  const canopyRef = useRef<THREE.Group>(null);
  const batteryRef = useRef<THREE.Group>(null);
  const mcuRef = useRef<THREE.Group>(null);

  const carbonColor = "#1a1f26";

  const padRingGeo = useMemo(() => new THREE.RingGeometry(2.4, 2.52, 64), []);

  useFrame((state, elapsed) => {
    const delta = Math.min(.08, elapsed);
    const t = reduced?0:state.clock.elapsedTime;
    const activeThrottle = flying ? Math.max(throttle, 25) / 100 : throttle / 220;

    // Spin propellers strictly around their own local motor Y axis
    const spinRate = reduced?0:activeThrottle * 42;
    ARM_CONFIGS.forEach((cfg, idx) => {
      const prop = propRefs.current[idx];
      if (prop) {
        prop.rotation.y += delta * spinRate * cfg.dir;
      }
      const mGroup = motorRefs.current[idx];
      if (mGroup) {
        const push = 1 + explode * 0.45;
        mGroup.position.set(
          cfg.x * push,
          0.12 + explode * 0.25,
          cfg.z * push
        );
      }
    });

    // Craft flight position & attitude kinematics
    if (craftRef.current) {
      const targetAlt = flying
        ? 0.95 + (throttle / 100) * 1.45 + Math.sin(t * 2.1) * 0.055
        : 0.34;
      craftRef.current.position.y = THREE.MathUtils.lerp(
        craftRef.current.position.y,
        targetAlt,
        delta * 3.5
      );

      const targetPitch = flying
        ? THREE.MathUtils.degToRad(pitch) + Math.sin(t * 1.3) * 0.015
        : 0;
      const targetRoll = flying
        ? THREE.MathUtils.degToRad(roll) + Math.cos(t * 1.6) * 0.015
        : 0;
      const targetYaw = THREE.MathUtils.degToRad(yaw);

      craftRef.current.rotation.x = THREE.MathUtils.lerp(
        craftRef.current.rotation.x,
        targetPitch,
        delta * 4
      );
      craftRef.current.rotation.z = THREE.MathUtils.lerp(
        craftRef.current.rotation.z,
        -targetRoll,
        delta * 4
      );
      craftRef.current.rotation.y = THREE.MathUtils.lerp(
        craftRef.current.rotation.y,
        targetYaw,
        delta * 3
      );
    }

    // Exploded view layers
    if (canopyRef.current) {
      canopyRef.current.position.y = THREE.MathUtils.lerp(
        canopyRef.current.position.y,
        0.34 + explode * 1.05,
        0.12
      );
    }
    if (mcuRef.current) {
      mcuRef.current.position.y = THREE.MathUtils.lerp(
        mcuRef.current.position.y,
        0.18 + explode * 0.55,
        0.12
      );
    }
    if (batteryRef.current) {
      batteryRef.current.position.y = THREE.MathUtils.lerp(
        batteryRef.current.position.y,
        -0.26 - explode * 0.72,
        0.12
      );
    }
  });

  return (
    <group>
      {/* Virtual Aviation Landing Platform */}
      <group position={[0, -0.02, 0]}>
        <mesh receiveShadow position={[0, -0.08, 0]}>
          <cylinderGeometry args={[2.85, 3.05, 0.16, 48]} />
          <meshStandardMaterial color="#0f141b" roughness={0.62} metalness={0.45} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} geometry={padRingGeo}>
          <meshBasicMaterial color={accent} transparent opacity={flying ? 0.7 : 0.35} />
        </mesh>
        {/* Inner crosshair ring */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
          <ringGeometry args={[1.05, 1.09, 48]} />
          <meshBasicMaterial color={accent} transparent opacity={0.3} />
        </mesh>
        {/* Subtle H-pad bars */}
        <mesh position={[-0.36, 0.015, 0]}>
          <boxGeometry args={[0.1, 0.01, 0.9]} />
          <meshBasicMaterial color={accent} transparent opacity={0.45} />
        </mesh>
        <mesh position={[0.36, 0.015, 0]}>
          <boxGeometry args={[0.1, 0.01, 0.9]} />
          <meshBasicMaterial color={accent} transparent opacity={0.45} />
        </mesh>
        <mesh position={[0, 0.015, 0]}>
          <boxGeometry args={[0.72, 0.01, 0.1]} />
          <meshBasicMaterial color={accent} transparent opacity={0.45} />
        </mesh>
      </group>

      {/* Quadcopter Craft */}
      <group ref={craftRef} position={[0, 0.34, 0]}>
        {/* Main Lower Carbon Deck */}
        <RoundedBox args={[1.45, 0.1, 1.75]} radius={.045} castShadow receiveShadow>
          <meshStandardMaterial
            color={carbonColor}
            roughness={0.38}
            metalness={0.52}
            wireframe={wireframe}
          />
        </RoundedBox>

        {/* Cross-Frame Arms */}
        {ARM_CONFIGS.map((arm, idx) => (
          <RoundedBox
            args={[1.95,.11,.19]} radius={.045}
            key={idx}
            position={[arm.x * 0.5, 0, arm.z * 0.5]}
            rotation={[0, -Math.atan2(arm.z, arm.x), 0]}
            castShadow
          >
            <meshStandardMaterial
              color="#222831"
              roughness={0.42}
              metalness={0.48}
              wireframe={wireframe}
            />
          </RoundedBox>
        ))}

        {/* Landing Skids */}
        {[-0.62, 0.62].map((x, i) => (
          <group key={i} position={[x, -0.22, 0]}>
            <mesh castShadow>
              <boxGeometry args={[0.07, 0.34, 0.07]} />
              <meshStandardMaterial color="#2a313b" roughness={0.5} metalness={0.4} wireframe={wireframe} />
            </mesh>
            <mesh position={[0, -0.14, 0]}>
              <boxGeometry args={[0.08, 0.05, 1.5]} />
              <meshStandardMaterial color="#1e242d" roughness={0.6} wireframe={wireframe} />
            </mesh>
          </group>
        ))}

        {/* ESP32 Flight Controller PCB + IMU */}
        <group ref={mcuRef} position={[0, 0.18, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.92, 0.08, 1.24]} />
            <meshStandardMaterial
              color="#0e2c26"
              roughness={0.42}
              metalness={0.25}
              wireframe={wireframe}
            />
          </mesh>
          {/* Metallic RF Shield */}
          <mesh position={[0, 0.08, -0.18]} castShadow>
            <boxGeometry args={[0.56, 0.1, 0.56]} />
            <meshStandardMaterial
              color="#cfd6df"
              metalness={0.92}
              roughness={0.2}
              wireframe={wireframe}
            />
          </mesh>
          {/* Accent Status LED */}
          <mesh position={[0, 0.08, 0.42]}>
            <boxGeometry args={[0.14, 0.06, 0.08]} />
            <meshStandardMaterial
              color={accent}
              emissive={accent}
              emissiveIntensity={flying ? 2.4 : 1.0}
              toneMapped={false}
            />
          </mesh>
        </group>

        {/* Protective Upper Canopy */}
        <group ref={canopyRef} position={[0, 0.34, 0]}>
          <RoundedBox args={[1.05,.1,1.32]} radius={.045} castShadow>
            <meshStandardMaterial
              color="#313842"
              roughness={0.26}
              metalness={0.68}
              wireframe={wireframe}
            />
          </RoundedBox>
          {[-.43,.43].flatMap(x=>[-.56,.56].map(z=>
            <mesh key={x+"-"+z} position={[x,.055,z]}>
              <cylinderGeometry args={[.04,.046,.018,6]}/>
              <meshStandardMaterial color="#b3b5b8" metalness={.89} roughness={.25}/>
            </mesh>
          ))}
          {Array.from({length:6},(_,i)=>
            <mesh key={i} position={[0,.05,-.28+i*.121]}>
              <boxGeometry args={[.63,.008,.06]}/>
              <meshStandardMaterial color="#050607"/>
            </mesh>
          )}
          {/* Nose directional stripe */}
          <mesh position={[0, 0.055, -0.52]}>
            <boxGeometry args={[0.68, 0.02, 0.12]} />
            <meshStandardMaterial
              color={accent}
              emissive={accent}
              emissiveIntensity={1.1}
              toneMapped={false}
            />
          </mesh>
        </group>

        {/* Underslung Battery Pack */}
        <group ref={batteryRef} position={[0, -0.26, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.76, 0.28, 1.2]} />
            <meshStandardMaterial
              color="#263140"
              roughness={0.4}
              metalness={0.32}
              wireframe={wireframe}
            />
          </mesh>
          <mesh position={[0, 0.0, 0]}>
            <boxGeometry args={[0.78, 0.08, 0.22]} />
            <meshStandardMaterial color={accent} roughness={0.5} />
          </mesh>
        </group>

        {/* Four Motors + Opposing Propellers */}
        {ARM_CONFIGS.map((cfg, idx) => (
          <group
            key={cfg.label}
            ref={(el) => {
              motorRefs.current[idx] = el;
            }}
            position={[cfg.x, 0.12, cfg.z]}
          >
            {/* Motor Mount Flange */}
            <mesh castShadow>
              <cylinderGeometry args={[0.25, 0.28, 0.08, 24]} />
              <meshStandardMaterial
                color="#262d38"
                metalness={0.7}
                roughness={0.32}
                wireframe={wireframe}
              />
            </mesh>
            {/* Brushless Bell */}
            <mesh position={[0, 0.13, 0]} castShadow>
              <cylinderGeometry args={[0.22, 0.22, 0.2, 24]} />
              <meshStandardMaterial
                color="#3b4350"
                metalness={0.86}
                roughness={0.22}
                wireframe={wireframe}
              />
            </mesh>
            {/* Motor Ring LED */}
            <mesh position={[0,.08,0]}>
              <cylinderGeometry args={[.224,.224,.036,32]}/>
              <meshStandardMaterial color="#ca7948" roughness={.28} metalness={.78}/>
            </mesh>
            <mesh position={[0,.226,0]}>
              <cylinderGeometry args={[.12,.215,.06,32]}/>
              <meshStandardMaterial color="#17181a" roughness={.24} metalness={.62}/>
            </mesh>
            <mesh position={[0, -0.05, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.2, 0.26, 24]} />
              <meshBasicMaterial
                color={cfg.z < 0 ? accent : "#ff6b6b"}
                side={THREE.DoubleSide}
              />
            </mesh>

            {/* Shaft & Spinning Propeller */}
            <group
              ref={(el) => {
                propRefs.current[idx] = el;
              }}
              position={[0, 0.28, 0]}
            >
              <mesh>
                <cylinderGeometry args={[0.05, 0.07, 0.1, 16]} />
                <meshStandardMaterial color="#cfd5dd" metalness={0.95} roughness={0.18} />
              </mesh>
              {[0,Math.PI].map(angle=>
                <mesh key={angle} castShadow rotation={[0,angle,0]} geometry={blades[idx%2]}>
                  <meshStandardMaterial attach="material-0" color="#3c414b"
                    roughness={.32} metalness={.41} wireframe={wireframe}/>
                  <meshStandardMaterial attach="material-1" color={cfg.z<0?accent:"#ed7353"}
                    roughness={.3} wireframe={wireframe}/>
                </mesh>
              )}
              {/* Blur disc when spinning fast */}
              {!reduced && (flying || throttle > 25) && (
                <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
                  <ringGeometry args={[0.16, 0.84, 36]} />
                  <meshBasicMaterial
                    color={accent}
                    transparent
                    opacity={flying?.11:.045}
                    depthWrite={false}
                    side={THREE.DoubleSide}
                  />
                </mesh>
              )}
            </group>
          </group>
        ))}
      </group>
    </group>
  );
}
