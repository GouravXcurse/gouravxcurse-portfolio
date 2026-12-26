import type { Metadata } from "next";
import { SolarShowcase } from "@/components/projects/SolarShowcase";

export const metadata: Metadata = {
  title: "Smart Solar Power Monitor — Interactive 3D Demo",
  description:
    "Conceptual dual-INA219 solar energy monitoring system with ESP32, animated energy flow, sunlight slider, day/night simulation, and demo dashboard.",
};

export default function SolarProjectPage() {
  return <SolarShowcase />;
}
