import type { Metadata } from "next";
import { VirtualLab } from "@/components/laboratory/VirtualLab";

export const metadata: Metadata = {
  title: "Virtual Engineering Lab",
  description:
    "Explore a 3D electronics workbench with ESP32 hardware, mini drone, Kiro robot, solar rig, live simulated oscilloscope, and safe local terminal.",
};

export default function LabPage() {
  return <VirtualLab />;
}
