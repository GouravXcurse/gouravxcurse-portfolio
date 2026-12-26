import type { Metadata } from "next";
import { KiroShowcase } from "@/components/projects/KiroShowcase";

export const metadata: Metadata = {
  title: "Kiro AI Desktop Robot — Interactive 3D Demo",
  description:
    "Interactive ESP32-C3 Mini desktop robot featuring 8 animated OLED eye expressions, pointer tracking, virtual tilt response, and internal hardware exploded view.",
};

export default function KiroProjectPage() {
  return <KiroShowcase />;
}
