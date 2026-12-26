import type { Metadata } from "next";
import { HomeShowcase } from "@/components/projects/HomeShowcase";

export const metadata: Metadata = {
  title: "AI Voice Assistant & Home Automation — 3D Cutaway Demo",
  description:
    "Interactive ESP32-S3 connected-home cutaway exploring virtual voice commands, room lighting, fan speed, online/offline modes, and assistant personalities.",
};

export default function HomeAutomationProjectPage() {
  return <HomeShowcase />;
}
