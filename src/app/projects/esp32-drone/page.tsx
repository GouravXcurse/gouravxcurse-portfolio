import type { Metadata } from "next";
import { DroneShowcase } from "@/components/projects/DroneShowcase";

export const metadata: Metadata = {
  title: "ESP32 Drone — Interactive 3D Simulation",
  description:
    "Conceptual ESP32 quadcopter 3D simulation featuring virtual takeoff, attitude visualization, throttle controls, and exploded-view inspection.",
};

export default function DroneProjectPage() {
  return <DroneShowcase />;
}
