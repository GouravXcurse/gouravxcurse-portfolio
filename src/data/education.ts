export type JourneyCategory =
  | "Education"
  | "Engineering Focus"
  | "Project Exploration"
  | "Workshop"
  | "Internship"
  | "Training";

export interface JourneyEntry {
  id: string;
  phase: string;
  period: string;
  category: JourneyCategory;
  title: string;
  subtitle: string;
  description: string;
  highlights: string[];
  confirmed: boolean;
}

/**
 * Editable Engineering Journey & Education timeline.
 * Contains only truthful, confirmed direction and project tracks —
 * no invented college names, GPAs, employment history, or dates.
 * Add your institution, workshops, or internships as they are confirmed.
 */
export const journeyEntries: JourneyEntry[] = [
  {
    id: "ece-studies",
    phase: "01",
    period: "CURRENT TRACK",
    category: "Education",
    title: "Electronics & Communication Engineering",
    subtitle: "Undergraduate Engineering Student",
    description:
      "Building a strong foundation across analog and digital electronics, communication protocols, microcontrollers, VLSI concepts, and hardware description languages.",
    highlights: [
      "Digital Electronics & Circuit Fundamentals",
      "Communication Buses: UART, I2C, SPI",
      "Introductory VLSI & HDL Exploration",
    ],
    confirmed: true,
  },
  {
    id: "embedded-foundations",
    phase: "02",
    period: "HANDS-ON STUDY",
    category: "Engineering Focus",
    title: "Embedded Systems & Microcontrollers",
    subtitle: "C / C++ / Embedded C & ESP32 Ecosystem",
    description:
      "Moving from foundational C programming into real hardware interaction using Arduino workflows and ESP32, ESP32-C3, and ESP32-S3 microcontrollers.",
    highlights: [
      "Sensor & Actuator Interfacing (OLED, LCD, INA219, MPU6050, DHT11)",
      "PCB Design & Hardware Prototyping Study",
      "Wireless Telemetry over Wi-Fi & Bluetooth",
    ],
    confirmed: true,
  },
  {
    id: "project-lab",
    phase: "03",
    period: "ACTIVE LAB",
    category: "Project Exploration",
    title: "Robotics, Energy & Connected Systems",
    subtitle: "Concept Prototyping & Interactive Demos",
    description:
      "Applying hardware and software knowledge across four focus areas: quadcopter flight control concepts, the Kiro desktop robot, dual-sensor solar monitoring, and AI-assisted home automation.",
    highlights: [
      "ESP32 Drone — Conceptual Quadcopter Architecture",
      "Kiro AI Desktop Robot — ESP32-C3 Mini & OLED Expressions",
      "Smart Solar Power Monitor — Dual INA219 Monitoring",
      "AI Voice Assistant & Home Automation — ESP32-S3 Concept",
    ],
    confirmed: true,
  },
  {
    id: "ai-hardware",
    phase: "04",
    period: "EXPLORING NEXT",
    category: "Engineering Focus",
    title: "AI Integration & Intelligent Automation",
    subtitle: "Python, Voice Workflows & Edge Concepts",
    description:
      "Exploring how modern AI tooling, prompt engineering, and voice-first interfaces can pair cleanly with reliable local microcontroller hardware.",
    highlights: [
      "Online & Offline Voice Assistant Pathways",
      "Structured Prompt Engineering for Hardware Assistants",
      "Human-Centered Robotics Interactions",
    ],
    confirmed: true,
  },
];
