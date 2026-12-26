import { processor, wireless, greenhouse } from "./engineering";

export type ProjectSlug =
  | "rv32i-processor"
  | "ofdm-simulator"
  | "esp32-greenhouse"
  | "esp32-drone"
  | "kiro"
  | "smart-solar-monitor"
  | "ai-home-automation";

export interface ProjectComponentItem {
  name: string;
  role: string;
  confirmed: boolean;
  specNote?: string;
}

export interface ProjectData {
  demoTitle?: string;
  simulation?: {
    circuit?: string;
    figure: string;
    caption: string;
    results: string[];
    evidence: string;
  };
  index: string;
  slug: ProjectSlug;
  title: string;
  shortTitle: string;
  category: string;
  tags: string[];
  status: string;
  isConceptSimulation: boolean;
  accent: string;
  accentMuted: string;
  bgTint: string;
  coverImage: string;
  tagline: string;
  overview: string;
  problemStatement: string;
  hardwareArchitecture: string[];
  softwareArchitecture: string[];
  components: ProjectComponentItem[];
  challenges: string[];
  lessonsLearned: string[];
  futureImprovements: string[];
  repoUrl: string | null;
  docsUrl: string | null;
  relatedSkillIds: string[];
  route: string;
  simulationNotice: string;
  heroMetrics: { label: string; value: string }[];
}

/**
 * Portfolio projects data.
 * Hardware specs that are not yet confirmed are marked with confirmed: false
 * and clearly labeled as conceptual simulation models in the UI.
 */
const models: ProjectData[] = [
  {
    index: "01",
    slug: "esp32-drone",
    title: "ESP32 Drone",
    shortTitle: "ESP32 Drone",
    category: "Embedded & Robotics",
    tags: ["ESP32", "Quadcopter", "Flight Control", "Simulation"],
    status: "In Development — Conceptual 3D Model",
    isConceptSimulation: true,
    accent: "#4878FF",
    accentMuted: "rgba(72, 120, 255, 0.12)",
    bgTint: "#090909",
    coverImage: "/images/project-drone.jpg",
    tagline:
      "A quadcopter platform exploring ESP32-based flight stabilization, motor control, and telemetry architecture.",
    overview:
      "An ongoing embedded systems exploration focused on designing a lightweight quadcopter architecture around an ESP32 flight controller. The interactive 3D showcase presents a conceptual quadcopter assembly with simulated takeoff, attitude visualization, throttle animation, and exploded-view inspection.",
    problemStatement:
      "Commercial flight controllers hide low-level control loops behind closed firmware. Building a custom ESP32-centered platform helps explore real-time sensor reading, PWM motor modulation, PID attitude stability, and wireless telemetry from first principles.",
    hardwareArchitecture: [
      "Central ESP32 flight controller handling stabilization logic and wireless telemetry",
      "Cross-frame quadcopter chassis distributing thrust symmetrically across four arms",
      "Four motor and propeller assemblies arranged in opposing rotational pairs (CW/CCW)",
      "Motor driver / ESC stage bridging low-current GPIO signals to high-current motor loads",
      "On-board battery pack supplying propulsion and regulated controller power rails",
      "Conceptual IMU / motion sensor placement near the center of gravity for pitch, roll, and yaw sensing",
    ],
    softwareArchitecture: [
      "Conceptual real-time control loop structured around sensor sampling and attitude estimation",
      "Motor mixing layer converting throttle, pitch, roll, and yaw targets into four channel commands",
      "Safe arming / disarming state machine concept for bench testing",
      "Interactive browser-based 3D kinematic simulation (disconnected from physical hardware)",
    ],
    components: [
      {
        name: "ESP32 Flight Controller",
        role: "Core microcontroller for control loop and wireless communication",
        confirmed: true,
      },
      {
        name: "Quadcopter Frame",
        role: "Lightweight structural X-frame mounting motors and electronics",
        confirmed: false,
        specNote: "Conceptual carbon-style geometry",
      },
      {
        name: "4× Motors & Propellers",
        role: "Differential thrust generation for lift and attitude control",
        confirmed: false,
        specNote: "Motor class / KV to be finalized",
      },
      {
        name: "Motor Driver / ESC Stage",
        role: "Power modulation between controller PWM and motors",
        confirmed: false,
        specNote: "Conceptual representation",
      },
      {
        name: "Battery Pack",
        role: "Primary energy storage for propulsion and logic rails",
        confirmed: false,
        specNote: "Chemistry / capacity to be finalized",
      },
      {
        name: "Motion Sensor (IMU)",
        role: "Angular velocity and acceleration feedback",
        confirmed: false,
        specNote: "Optional / target configuration",
      },
    ],
    challenges: [
      "Isolating high-frequency motor vibrations from motion sensor readings",
      "Managing power distribution noise between propulsion current spikes and ESP32 logic supply",
      "Balancing responsive attitude stabilization with safe, predictable bench testing",
      "Maintaining deterministic loop timing alongside wireless telemetry tasks",
    ],
    lessonsLearned: [
      "Hardware specs and thrust-to-weight calculations must precede final frame and motor selection.",
      "Separating simulation validation from physical flight hardware keeps testing safe and repeatable.",
    ],
    futureImprovements: [
      "Finalize confirmed bill of materials (motors, drivers/ESCs, frame dimensions, battery)",
      "Add custom PCB power distribution and controller carrier design",
      "Validate sensor calibration and PID tuning steps on a tethered test rig",
      "Log structured telemetry profiles for post-run analysis",
    ],
    repoUrl: null,
    docsUrl: null,
    relatedSkillIds: ["esp32", "c-cpp", "embedded-c", "i2c", "spi", "sensors", "pcb-design", "robotics"],
    route: "/projects/esp32-drone",
    simulationNotice:
      "SIMULATION — Interactive flight telemetry, altitude, battery, and orientation readings are generated locally for demonstration and do not connect to a physical drone.",
    heroMetrics: [
      { label: "PLATFORM", value: "ESP32" },
      { label: "MODE", value: "3D SIM" },
      { label: "VIEW", value: "EXPLODED" },
      { label: "STATUS", value: "CONCEPT" },
    ],
  },
  {
    index: "02",
    slug: "kiro",
    title: "Kiro AI Desktop Robot",
    shortTitle: "Kiro Robot",
    category: "Robotics & AI",
    tags: ["ESP32-C3 Mini", "OLED", "MPU6050", "DHT11", "Touch"],
    status: "Active Hardware Concept & Prototype",
    isConceptSimulation: true,
    accent: "#C8C9CC",
    accentMuted: "rgba(200, 201, 204, 0.12)",
    bgTint: "#0C0C0E",
    coverImage: "/images/project-kiro.jpg",
    tagline:
      "A compact expressive desktop companion combining ESP32-C3 Mini, animated OLED eyes, touch, motion, and ambient sensing.",
    overview:
      "Kiro is a compact desktop robot built around the ESP32-C3 Mini, an OLED face display, a capacitive touch sensor, an MPU6050 inertial sensor, and a DHT11 temperature/humidity sensor. This interactive showcase lets you preview eight expressive OLED eye states, pointer tracking, virtual tilt responses, ambient readouts, and an exploded internal hardware view.",
    problemStatement:
      "Desktop electronics prototypes often look like bare jumper wires and breadboards. Kiro explores how compact sensor integration and expressive screen graphics can turn a tiny microcontroller into an approachable, responsive companion object.",
    hardwareArchitecture: [
      "ESP32-C3 Mini acting as the compact primary compute and wireless node",
      "Front-mounted OLED display driving high-contrast animated eye expressions",
      "Capacitive touch sensor enabling tap and interaction gestures",
      "MPU6050 motion sensor detecting desk tilt, nudges, and orientation changes",
      "DHT11 sensor reading ambient temperature and relative humidity",
    ],
    softwareArchitecture: [
      "Expression state machine supporting Idle, Happy, Curious, Sleepy, Surprised, Thinking, Listening, and Confused states",
      "Procedural eye rendering with natural blink intervals and smooth gaze interpolation",
      "Sensor polling loop mapping touch events and tilt thresholds to emotional reactions",
      "Simulated browser preview distinguishing conceptual interactions from physical firmware",
    ],
    components: [
      {
        name: "ESP32-C3 Mini",
        role: "Ultra-compact RISC-V microcontroller with Wi-Fi and BLE",
        confirmed: true,
      },
      {
        name: "OLED Display",
        role: "Expressive face graphics and compact status readouts",
        confirmed: true,
      },
      {
        name: "Touch Sensor",
        role: "Detects direct user taps and pet interactions",
        confirmed: true,
      },
      {
        name: "MPU6050",
        role: "6-axis accelerometer/gyroscope for tilt and shake detection",
        confirmed: true,
      },
      {
        name: "DHT11",
        role: "Ambient temperature and humidity monitoring",
        confirmed: true,
      },
    ],
    challenges: [
      "Fitting the microcontroller, sensors, wiring, and OLED into a clean compact enclosure",
      "Keeping OLED animations smooth while polling I2C and digital sensors",
      "Preventing false triggers on the touch sensor during gentle handling",
      "Designing expressive facial transitions with minimal monochrome display resolution",
    ],
    lessonsLearned: [
      "Simple geometric eye shapes with good easing convey personality far better than complex icons.",
      "Sensor debouncing and state cooldowns keep interactive robots feeling calm rather than jittery.",
    ],
    futureImprovements: [
      "Design a custom 3D-printable shell with dedicated sensor vents for the DHT11",
      "Integrate a miniature speaker or haptic cue for subtle interaction feedback",
      "Explore lightweight AI dialogue integration via wireless companion service",
      "Add rechargeable battery management for untethered desk placement",
    ],
    repoUrl: null,
    docsUrl: null,
    relatedSkillIds: ["esp32-c3", "c-cpp", "embedded-c", "i2c", "sensors", "robotics", "ai-integration"],
    route: "/projects/kiro",
    simulationNotice:
      "SIMULATION — Interactive expressions, eye tracking, tilt reactions, and DHT11 temperature/humidity values are simulated in-browser for demonstration.",
    heroMetrics: [
      { label: "MCU", value: "ESP32-C3" },
      { label: "DISPLAY", value: "OLED" },
      { label: "SENSORS", value: "IMU + DHT" },
      { label: "STATES", value: "8 MOODS" },
    ],
  },
  {
    index: "06",
    slug: "smart-solar-monitor",
    title: "Smart Solar Power Monitor",
    shortTitle: "Solar Monitor",
    category: "IoT & Energy",
    tags: ["ESP32", "Dual INA219", "LCD", "HW-736", "Dashboard"],
    status: "ESP32 firmware · Simulated 3D demo",
    isConceptSimulation: true,
    accent: "#D9B472",
    accentMuted: "rgba(217, 180, 114, 0.12)",
    bgTint: "#0B0A08",
    coverImage: "/images/project-solar.jpg",
    tagline:
      "Dual-channel solar energy monitoring using a 30-pin ESP32, dual INA219 current sensors, LCD readout, and web dashboard.",
    overview:
      "A renewable energy monitoring concept centered on measuring solar generation, battery storage, and electrical load behavior with a 30-pin ESP32 development board, two INA219 current/voltage sensors, an LCD display, and an HW-736 module. The interactive 3D environment models sunlight intensity, day/night cycles, animated energy flow paths, and an internally consistent simulated dashboard.",
    problemStatement:
      "Small off-grid solar setups rarely offer transparent real-time visibility into both source generation and downstream consumption. Using dual current sensors enables clear side-by-side tracking of incoming solar energy and load draw.",
    hardwareArchitecture: [
      "30-pin ESP32 development board coordinating sensor acquisition and web dashboard serving",
      "Two INA219 voltage/current sensor modules tracking separate power paths over I2C",
      "Local LCD display presenting glanceable voltage, current, and power readings",
      "Solar panel feeding rechargeable battery storage via power management stage",
      "HW-736 module integrated into the conceptual monitoring/power assembly",
      "Switchable electrical load allowing consumption experiments and energy balance checks",
    ],
    softwareArchitecture: [
      "Consistent simulated power model deriving current, voltage, power, and battery state-of-charge",
      "ESP32-hosted dashboard with one-second samples, a 300-point history and CSV exports",
      "LCD screen canvas mirroring live simulated readings inside the 3D scene",
      "Day/night and sunlight slider controls for testing generation vs. load scenarios",
    ],
    components: [
      {
        name: "30-Pin ESP32 Dev Board",
        role: "Core controller, I2C host, and local web dashboard server",
        confirmed: true,
      },
      {
        name: "2× INA219 Current Sensors",
        role: "Dual-channel high-side voltage and current sensing",
        confirmed: true,
      },
      {
        name: "LCD Display",
        role: "Direct on-device power and battery readout",
        confirmed: true,
      },
      {
        name: "Solar Panel",
        role: "Photovoltaic energy generation source",
        confirmed: true,
        specNote: "Wattage / open-circuit rating not finalized",
      },
      {
        name: "Rechargeable Battery",
        role: "Energy buffer between solar input and electrical load",
        confirmed: true,
        specNote: "Cell chemistry / Ah rating not finalized",
      },
      {
        name: "HW-736 Module",
        role: "Included in project hardware assembly",
        confirmed: true,
        specNote: "Exact wiring topology kept conceptual",
      },
      {
        name: "Electrical Load",
        role: "Demonstrates active consumption and net power balance",
        confirmed: true,
      },
    ],
    challenges: [
      "Reading two INA219 sensors on independent I2C buses, including identical device addresses",
      "Verifying safe voltage limits and common grounding across solar, battery, and logic sections",
      "Keeping LCD updates legible without blocking periodic telemetry logging",
    ],
    lessonsLearned: [
      "Visualizing net energy balance (Generation − Load) immediately clarifies charging vs. discharging states.",
      "Exact wiring schematics must always follow verified module datasheets rather than assumptions.",
    ],
    futureImprovements: [
      "Document verified I2C address map and complete wiring diagram",
      "Extend the seven-day energy ledger with longer-term time-series storage",
      "Integrate over-discharge / thermal threshold alerting on the dashboard",
      "Explore enclosure weatherproofing for outdoor panel monitoring trials",
    ],
    repoUrl: "https://github.com/GouravXcurse/Smart-Solar-Monitor",
    docsUrl: "https://github.com/GouravXcurse/Smart-Solar-Monitor#quick-start",
    relatedSkillIds: ["esp32", "i2c", "sensors", "iot", "circuit-design", "python", "embedded-c"],
    route: "/projects/smart-solar-monitor",
    simulationNotice:
      "DEMO DATA — All voltage, current, wattage, battery percentage, and chart values are internally consistent simulations for demonstration, not live sensor telemetry.",
    heroMetrics: [
      { label: "MCU", value: "ESP32-30P" },
      { label: "SENSING", value: "2× INA219" },
      { label: "READOUT", value: "LCD + WEB" },
      { label: "DATA", value: "DEMO SIM" },
    ],
  },
  {
    index: "04",
    slug: "ai-home-automation",
    title: "AI Voice Assistant & Home Automation",
    shortTitle: "AI Smart Home",
    category: "AI & IoT",
    tags: ["ESP32-S3", "Voice AI", "Home Automation", "Wake Word"],
    status: "Under Development — Concept Demo",
    isConceptSimulation: true,
    accent: "#7AA4F5",
    accentMuted: "rgba(122, 164, 245, 0.12)",
    bgTint: "#080A0F",
    coverImage: "/images/project-home.jpg",
    tagline:
      "An ESP32-S3 connected-home concept exploring voice commands, assistant personalities, and online/offline appliance automation.",
    overview:
      "This project investigates combining an ESP32-S3 controller with voice-based interaction, wake-word detection concepts, multiple assistant personalities, and room-level home automation. The interactive architectural cutaway lets you click simulated voice commands, switch room lighting, vary fan speed, open virtual doors, inspect wireless signal paths, and toggle day/night ambience — without needing microphone permissions or real appliance relays.",
    problemStatement:
      "Many smart home setups rely entirely on proprietary cloud ecosystems. Exploring an ESP32-S3 architecture with both online and offline capability pathways highlights how local responsiveness and intelligent voice interaction can coexist.",
    hardwareArchitecture: [
      "ESP32-S3 central node selected for enhanced compute, audio interfaces, and wireless connectivity",
      "Room-by-room virtual node architecture controlling lighting, fans, door state, and appliances",
      "Conceptual wireless mesh / Wi-Fi packet paths radiating from the central controller",
      "Architectural cutaway separating living, workspace, bedroom, and utility zones",
    ],
    softwareArchitecture: [
      "Clickable command dispatcher simulating natural-language voice intent parsing",
      "Switchable assistant personality modes demonstrating tone variations",
      "Simulated energy draw calculator responding to lights, fan speed, and appliance states",
      "Online / Offline mode concept showing cloud AI vs. local command handling paths",
    ],
    components: [
      {
        name: "ESP32-S3",
        role: "Central controller for voice pipeline and home automation logic",
        confirmed: true,
      },
      {
        name: "Wake-Word Interaction",
        role: "Hands-free activation pathway (under development)",
        confirmed: false,
        specNote: "Simulated via clickable commands",
      },
      {
        name: "Audio / Voice Stage",
        role: "Voice capture and response playback concept",
        confirmed: false,
        specNote: "Exact mic/amp modules pending confirmation",
      },
      {
        name: "Appliance Switching Layer",
        role: "Isolated relay / smart-node interface for room devices",
        confirmed: false,
        specNote: "Virtual appliances only in portfolio",
      },
    ],
    challenges: [
      "Designing reliable wake-word detection within constrained microcontroller memory",
      "Ensuring safe electrical isolation whenever interfacing logic with real AC home loads",
      "Providing graceful offline command fallback when internet connectivity is unavailable",
    ],
    lessonsLearned: [
      "Button-driven intent simulation allows instant exploration of voice UX without requiring mic access.",
      "Clear room zoning makes energy feedback and automation status intuitive at a glance.",
    ],
    futureImprovements: [
      "Benchmark lightweight offline command recognition options on ESP32-S3",
      "Add opt-in Web Speech microphone test strictly behind explicit user trigger",
      "Finalize safe low-voltage prototype relay board specifications",
      "Implement customizable assistant personality prompt profiles",
    ],
    repoUrl: null,
    docsUrl: null,
    relatedSkillIds: [
      "esp32-s3",
      "iot",
      "wifi",
      "bluetooth",
      "ai-integration",
      "prompt-engineering",
      "python",
      "uart",
    ],
    route: "/projects/ai-home-automation",
    simulationNotice:
      "SIMULATION — All lights, fan speeds, doors, appliances, voice intents, and energy readings operate virtually inside this cutaway model. No physical appliances are controlled.",
    heroMetrics: [
      { label: "MCU", value: "ESP32-S3" },
      { label: "MODES", value: "ON / OFFLINE" },
      { label: "VOICE", value: "SIMULATED" },
      { label: "CONTROL", value: "VIRTUAL" },
    ],
  },
];

const [drone, kiro, solar, home] = models;
export const featuredProjects = [drone, kiro, processor, home];
export const moreProjects = [wireless, solar, greenhouse];
export const projects = [...featuredProjects, ...moreProjects];

export const projectCategories = [
  "All",
  "Digital Design",
  "Wireless DSP",
  "Embedded IoT",
  "Embedded & Robotics",
  "Robotics & AI",
  "IoT & Energy",
  "AI & IoT",
] as const;

export function getProjectBySlug(slug: string): ProjectData | undefined {
  return projects.find((p) => p.slug === slug);
}

export function getNextProject(slug: ProjectSlug): ProjectData {
  const index = projects.findIndex((p) => p.slug === slug);
  return projects[(index + 1) % projects.length];
}
