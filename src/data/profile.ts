export type ThemeId = "signal" | "blueprint" | "quantum-vortex" | "studio-3d";
export type QualityMode = "performance" | "cinematic" | "ultra";

export interface ProfileConfig {
  name: string;
  firstName: string;
  lastName: string;
  monogram: string;
  tagline: string;
  shortBio: string;
  introParagraphs: string[];
  roles: string[];
  identities: string[];
  interests: string[];
  tools: string[];
  currentLearning: string[];
  careerObjectives: string;
  /** Leave empty/null to hide from production UI until real details are added */
  location: string | null;
  timezone: string | null;
  availabilityLabel: string;
  resumeUrl: string | null;
  portraitUrl: string | null;
  college: string | null;
  graduationYear: string | null;
  siteUrl: string;
}

/**
 * Centralized personal configuration for Gourav Koshti.
 * Edit this file to update personal information across the entire portfolio.
 * Fields set to null are automatically hidden from the production interface.
 */
export const profile: ProfileConfig = {
  name: "Gourav Koshti",
  firstName: "GOURAV",
  lastName: "KOSHTI",
  monogram: "GK",
  tagline: "I build embedded systems, connected devices and interactive machines.",
  shortBio:
    "Electronics & Communication Engineering student exploring the intersection of microcontrollers, sensors, robotics, renewable energy monitoring, and AI-powered automation.",
  introParagraphs: [
    "I'm Gourav Koshti, an electronics and communication engineering student interested in bringing hardware and software together.",
    "My interests include embedded systems, robotics, connected devices, renewable energy monitoring and AI-powered automation.",
    "I enjoy exploring how microcontrollers, sensors and intelligent software can work together to solve practical problems.",
  ],
  roles: [
    "Embedded Systems Developer",
    "IoT & ESP32 Builder",
    "Robotics Enthusiast",
    "Hardware & Firmware Explorer",
    "AI & Automation Explorer",
  ],
  identities: [
    "Electronics & Communication Engineering Student",
    "Embedded Systems Developer",
    "IoT Developer",
    "Hardware Enthusiast",
    "Robotics Enthusiast",
    "AI and Automation Explorer",
  ],
  interests: [
    "Embedded Systems",
    "Electronics Engineering",
    "Internet of Things",
    "Robotics",
    "Artificial Intelligence",
    "Microcontrollers",
    "Home Automation",
    "PCB Design",
    "Drone Development",
    "Hardware Programming",
    "Renewable Energy Monitoring",
    "Firmware Development",
  ],
  tools: [
    "ESP-IDF / Arduino Core",
    "VS Code & PlatformIO",
    "C / C++ / Python Toolchains",
    "PCB CAD & Schematic Design",
    "Serial Monitors & Logic Debugging",
    "Web Dashboards & Telemetry UIs",
  ],
  currentLearning: [
    "VLSI & Digital IC Concepts",
    "Hardware Description Languages (HDL)",
    "Real-Time Firmware & Sensor Fusion",
    "Edge AI & Voice Assistant Architectures",
    "Power Electronics & Energy Monitoring",
  ],
  careerObjectives:
    "Seeking opportunities to deepen practical experience in embedded systems engineering, IoT product development, robotics prototyping, and hardware-software co-design.",
  location: null, // Set to your city/country when ready
  timezone: "Asia/Kolkata",
  availabilityLabel: "Open to engineering collaborations & internships",
  resumeUrl: null, // Set to "/documents/resume.pdf" once an actual PDF is placed in public/documents/
  portraitUrl: null, // Set to "/images/portrait.webp" once a real portrait is added
  college: null, // Intentionally left null — do not invent college details
  graduationYear: null,
  siteUrl: process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "https://gouravxcurse-portfolio.vercel.app",
};

export interface ThemeDefinition {
  id: ThemeId;
  name: string;
  label: string;
  description: string;
  swatches: [string, string, string];
  isDark: boolean;
}

export const themes: ThemeDefinition[] = [
  {id:"signal",name:"Signal",label:"01",description:"Graphite and electric lime",swatches:["#080909","#1b2014","#c2fc45"],isDark:true},
  {id:"blueprint",name:"Blueprint",label:"02",description:"Navy and drafting blue",swatches:["#071222","#0f223b","#5b9eff"],isDark:true},
  {id:"quantum-vortex",name:"Glacier",label:"03",description:"Midnight and arctic cyan",swatches:["#05070d","#102235","#22d3ee"],isDark:true},
  {id:"studio-3d",name:"Iris",label:"04",description:"Obsidian and periwinkle",swatches:["#06060a","#151824","#7c9bff"],isDark:true},
];
