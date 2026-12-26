"use client";

import { Environment, Lightformer } from "@react-three/drei";
import { useDevicePerformance } from "@/hooks/useDevicePerformance";

// Bake reflections once. All sources are local, with no remote HDR download.
export function ProductLighting(){
  const {enableShaders,isLowEnd}=useDevicePerformance();
  if(!enableShaders||isLowEnd)return null;
  return (
    <Environment frames={1} resolution={128} environmentIntensity={.62}>
      <Lightformer target position={[-4,4,2]} scale={[2.5,6,1]} intensity={5} color="#fff5e7"/>
      <Lightformer target position={[2,5,-2]} scale={[6,2,1]} intensity={5} />
      <Lightformer target position={[4,0,-3]} scale={[.8,6,1]} intensity={6} color="#cde0ff"/>
      <Lightformer target position={[5,2,4]} scale={[1.4,5,1]} intensity={2.4} />
      <Lightformer target position={[-2,-2,4]} scale={[6,1,1]} intensity={.75} />
    </Environment>
  );
}
