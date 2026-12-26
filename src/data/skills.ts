export type SkillStatus = "Applied in Projects" | "Exploring" | "Learning";

export interface SkillGroup {
  id: string;
  code: string;
  title: string;
  shortTitle: string;
  accent: string;
  description: string;
  boardPosition: [number, number, number];
  skills: SkillItem[];
}

export interface SkillItem {
  id: string;
  name: string;
  status: SkillStatus;
  summary: string;
  groupId: string;
  relatedProjects: string[];
}

export const skillGroups: SkillGroup[] = [
  {
    id: "programming",
    code: "GRP-01",
    title: "Programming",
    shortTitle: "Programming",
    accent: "var(--accent)",
    description:
      "Core systems and scripting languages used for firmware logic, automation tooling, and hardware experimentation.",
    boardPosition: [-2.1, 0.28, -1.25],
    skills: [
      {
        id: "c-cpp",
        name: "C / C++",
        status: "Applied in Projects",
        summary: "Structured programming for memory-conscious microcontroller firmware and robotics logic.",
        groupId: "programming",
        relatedProjects: ["esp32-drone", "kiro", "smart-solar-monitor"],
      },
      {
        id: "python",
        name: "Python",
        status: "Exploring",
        summary: "Scripting, telemetry visualization concepts, AI integration workflows, and rapid prototyping.",
        groupId: "programming",
        relatedProjects: ["smart-solar-monitor", "ai-home-automation"],
      },
      {
        id: "embedded-c",
        name: "Embedded C",
        status: "Applied in Projects",
        summary: "Direct peripheral access, timing-sensitive loops, interrupts, and hardware register concepts.",
        groupId: "programming",
        relatedProjects: ["esp32-drone", "kiro", "smart-solar-monitor"],
      },
      {
        id: "c-lang",
        name: "C",
        status: "Applied in Projects",
        summary: "Foundational procedural programming underpinning embedded toolchains and digital control.",
        groupId: "programming",
        relatedProjects: ["esp32-drone", "kiro"],
      },
    ],
  },
  {
    id: "microcontrollers",
    code: "GRP-02",
    title: "Microcontrollers",
    shortTitle: "MCUs",
    accent: "var(--accent)",
    description:
      "Primary embedded compute platforms powering IoT nodes, robotics prototypes, and connected automation concepts.",
    boardPosition: [0, 0.36, 0],
    skills: [
      {
        id: "esp32",
        name: "ESP32",
        status: "Applied in Projects",
        summary: "Dual-core wireless microcontroller used for solar monitoring and drone architecture concepts.",
        groupId: "microcontrollers",
        relatedProjects: ["esp32-drone", "smart-solar-monitor"],
      },
      {
        id: "esp32-s3",
        name: "ESP32-S3",
        status: "Exploring",
        summary: "Vector-capable Wi-Fi/BLE MCU targeted for voice assistant and smart home automation.",
        groupId: "microcontrollers",
        relatedProjects: ["ai-home-automation"],
      },
      {
        id: "esp32-c3",
        name: "ESP32-C3",
        status: "Applied in Projects",
        summary: "Compact RISC-V wireless MCU driving the Kiro desktop robot hardware concept.",
        groupId: "microcontrollers",
        relatedProjects: ["kiro"],
      },
      {
        id: "arduino",
        name: "Arduino",
        status: "Applied in Projects",
        summary: "Rapid sensor prototyping, breadboard testing, and modular library workflows.",
        groupId: "microcontrollers",
        relatedProjects: ["kiro", "smart-solar-monitor"],
      },
    ],
  },
  {
    id: "electronics",
    code: "GRP-03",
    title: "Electronics",
    shortTitle: "Electronics",
    accent: "var(--accent)",
    description:
      "Hands-on circuit fundamentals, sensing hardware, PCB layout study, and physical prototyping.",
    boardPosition: [2.1, 0.28, -1.2],
    skills: [
      {
        id: "sensors",
        name: "Sensors & Actuators",
        status: "Applied in Projects",
        summary: "Integrating INA219, MPU6050, DHT11, touch sensors, OLED/LCD displays, and motor stages.",
        groupId: "electronics",
        relatedProjects: ["esp32-drone", "kiro", "smart-solar-monitor"],
      },
      {
        id: "pcb-design",
        name: "PCB Design",
        status: "Learning",
        summary: "Schematic capture, trace routing fundamentals, grounding strategy, and compact board layout.",
        groupId: "electronics",
        relatedProjects: ["esp32-drone"],
      },
      {
        id: "digital-electronics",
        name: "Digital Electronics",
        status: "Learning",
        summary: "Logic gates, combinational/sequential circuits, timing, and binary state machines.",
        groupId: "electronics",
        relatedProjects: [],
      },
      {
        id: "circuit-design",
        name: "Circuit Design",
        status: "Exploring",
        summary: "Power rails, voltage regulation, pull-up/pull-down networks, and sensor interfacing.",
        groupId: "electronics",
        relatedProjects: ["smart-solar-monitor"],
      },
      {
        id: "hardware-prototyping",
        name: "Hardware Prototyping",
        status: "Applied in Projects",
        summary: "Iterative breadboard assembly, continuity verification, and bench-level debugging.",
        groupId: "electronics",
        relatedProjects: ["kiro", "smart-solar-monitor"],
      },
    ],
  },
  {
    id: "communication",
    code: "GRP-04",
    title: "Communication",
    shortTitle: "Protocols",
    accent: "var(--accent)",
    description:
      "Wired serial buses and wireless networking standards connecting microcontrollers, sensors, and dashboards.",
    boardPosition: [-1.85, 0.26, 1.45],
    skills: [
      {
        id: "uart",
        name: "UART",
        status: "Applied in Projects",
        summary: "Asynchronous serial debugging, flashing, and module-to-module communication.",
        groupId: "communication",
        relatedProjects: ["ai-home-automation", "smart-solar-monitor"],
      },
      {
        id: "i2c",
        name: "I2C",
        status: "Applied in Projects",
        summary: "Two-wire bus interfacing OLED displays, MPU6050 IMUs, and dual INA219 sensors.",
        groupId: "communication",
        relatedProjects: ["kiro", "smart-solar-monitor", "esp32-drone"],
      },
      {
        id: "spi",
        name: "SPI",
        status: "Exploring",
        summary: "High-speed synchronous peripheral bus for displays, memory modules, and sensors.",
        groupId: "communication",
        relatedProjects: ["esp32-drone"],
      },
      {
        id: "wifi",
        name: "Wi-Fi",
        status: "Applied in Projects",
        summary: "Local telemetry dashboards, smart home control, and wireless firmware workflows.",
        groupId: "communication",
        relatedProjects: ["smart-solar-monitor", "ai-home-automation"],
      },
      {
        id: "bluetooth",
        name: "Bluetooth",
        status: "Exploring",
        summary: "Low-energy proximity control, device provisioning, and companion app links.",
        groupId: "communication",
        relatedProjects: ["ai-home-automation"],
      },
      {
        id: "iot",
        name: "IoT",
        status: "Exploring",
        summary: "End-to-end connected devices uniting sensors, embedded logic, and visual dashboards.",
        groupId: "communication",
        relatedProjects: ["smart-solar-monitor", "ai-home-automation"],
      },
    ],
  },
  {
    id: "advanced",
    code: "GRP-05",
    title: "Advanced Learning",
    shortTitle: "Advanced",
    accent: "var(--accent)",
    description:
      "Emerging areas of study bridging silicon-level design, intelligent software, and autonomous machines.",
    boardPosition: [1.85, 0.26, 1.45],
    skills: [
      {
        id: "vlsi",
        name: "VLSI",
        status: "Learning",
        summary: "Exploring integrated circuit architecture, digital design flows, and silicon fundamentals.",
        groupId: "advanced",
        relatedProjects: [],
      },
      {
        id: "hdl",
        name: "HDL",
        status: "Learning",
        summary: "Studying hardware description languages for modeling and simulating digital logic.",
        groupId: "advanced",
        relatedProjects: [],
      },
      {
        id: "robotics",
        name: "Robotics",
        status: "Exploring",
        summary: "Motion sensing, expressive desktop companions, and quadcopter stabilization principles.",
        groupId: "advanced",
        relatedProjects: ["esp32-drone", "kiro"],
      },
      {
        id: "ai-integration",
        name: "Artificial Intelligence",
        status: "Exploring",
        summary: "Integrating language models and voice intent workflows with embedded hardware.",
        groupId: "advanced",
        relatedProjects: ["kiro", "ai-home-automation"],
      },
      {
        id: "prompt-engineering",
        name: "Prompt Engineering",
        status: "Exploring",
        summary: "Structuring reliable assistant personalities, tool instructions, and voice response prompts.",
        groupId: "advanced",
        relatedProjects: ["ai-home-automation"],
      },
    ],
  },
];

export const allSkills: SkillItem[] = skillGroups.flatMap((g) => g.skills);
