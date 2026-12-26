import type { ProjectData } from "./projects";

const base = {
  bgTint: "#090909", accentMuted: "rgba(255,255,255,.1)",
  repoUrl: null, docsUrl: null, relatedSkillIds: [], heroMetrics: [],
  isConceptSimulation: false, challenges: [], lessonsLearned: [], futureImprovements: [],
};

export const processor: ProjectData = {
  ...base, index: "01", slug: "rv32i-processor", route: "/projects/rv32i-processor",
  title: "RV32I Processor", shortTitle: "RV32I Processor", category: "Digital Design",
  tags: ["Verilog", "RISC-V", "Python"], accent: "#b6fb48", coverImage: "/images/rv32i.webp",
  status: "RTL implementation", demoTitle: "Follow a forwarding chain",
  tagline: "Two 32-bit RISC-V cores, from a single-cycle datapath to a five-stage pipeline with hazard detection.",
  overview: "Both cores execute the same assembly programs. The single-cycle design provides a baseline for checking what changes when instructions overlap in the pipeline.",
  problemStatement: "An instruction can need a register before the previous instruction writes it. Forwarding handles arithmetic dependencies, but a load can still require a stall.",
  hardwareArchitecture: ["Fetch, decode, execute, memory and write-back stages", "EX/MEM and MEM/WB forwarding with a write-back bypass", "Load-use interlock and branch flushing in the execute stage"],
  softwareArchitecture: ["A two-pass Python assembler produces memory images.", "Self-checking Verilog testbenches exercise both cores against expected results."],
  components: [
    { name: "ALU", role: "Processes integer arithmetic, comparisons and shifts.", confirmed: true },
    { name: "Hazard unit", role: "Holds dependent instructions until operands are available.", confirmed: true },
    { name: "ISA simulator", role: "Provides a Python reference for instruction behavior.", confirmed: true },
  ],
  simulationNotice: "Illustrated trace from hazard_test.s. The chip artwork represents the design. Original reference material © 2025 EE-VLSI (MIT).",
};

export const wireless: ProjectData = {
  ...base, index: "03", slug: "ofdm-simulator", route: "/projects/ofdm-simulator",
  title: "OFDM Transceiver Simulator", shortTitle: "OFDM Simulator", category: "Wireless DSP",
  tags: ["Python", "NumPy", "Streamlit"], accent: "#68cffa", coverImage: "/images/ofdm.webp",
  status: "Baseband simulation", demoTitle: "Compare channel errors",
  tagline: "A Python signal chain that measures how noise and fading affect data recovery across OFDM subcarriers.",
  overview: "The transmitter maps bits to symbols and combines them into a time-domain waveform. The receiver removes the cyclic prefix, separates the carriers and estimates the transmitted bits.",
  problemStatement: "A high average signal level can hide deep fades. Comparing two channels at the same signal-to-noise ratio shows why error rates differ.",
  hardwareArchitecture: ["QPSK and 16, 64 or 256-QAM modulation", "IFFT, cyclic prefix and comb pilots", "Frequency-domain equalization using ZF or MMSE"],
  softwareArchitecture: ["NumPy models the baseband signal path and channel impairments.", "Streamlit and Plotly expose constellation, spectrum and error measurements."],
  components: [
    { name: "Channel", role: "Models Gaussian noise, fading and multipath.", confirmed: true },
    { name: "Receiver", role: "Estimates channel response and recovers symbols.", confirmed: true },
    { name: "Metrics", role: "Tracks bit errors, symbol errors and error vector magnitude.", confirmed: true },
  ],
  simulationNotice: "Recorded QPSK results from benchmark_results.json. Baseband study only. Original simulator © 2026 Sohan (MIT).",
};

export const greenhouse: ProjectData = {
  ...base, index: "04", slug: "esp32-greenhouse", route: "/projects/esp32-greenhouse",
  title: "ESP32 Smart Greenhouse", shortTitle: "Smart Greenhouse", category: "Embedded IoT",
  tags: ["FreeRTOS", "MQTT", "Node-RED"], accent: "#83ecae", coverImage: "/images/greenhouse.webp",
  status: "Firmware simulation", demoTitle: "Replay the greenhouse",
  tagline: "An ESP32 controller that manages irrigation, ventilation and lighting while guarding the pump against low water.",
  overview: "Separate FreeRTOS tasks handle sensor readings, control decisions and MQTT traffic. The controller can keep making local decisions when the dashboard disconnects.",
  problemStatement: "Dry soil calls for irrigation, but an empty reservoir can damage the pump. At 103 seconds the simulated controller interrupts watering and locks out the pump.",
  hardwareArchitecture: ["DHT22 climate readings, soil moisture input and light sensing", "Ultrasonic water sensing, pump and fan relays", "Servo window, PWM lighting and OLED status"],
  softwareArchitecture: ["A C++ state machine manages watering, cooldown and lockout.", "Wokwi simulates the ESP32. Mosquitto and Node-RED provide optional local monitoring."],
  components: [
    { name: "Sensor task", role: "Publishes a snapshot of environmental readings.", confirmed: true },
    { name: "Control task", role: "Checks safety conditions before driving outputs.", confirmed: true },
    { name: "Network task", role: "Handles Wi-Fi and MQTT separately from control.", confirmed: true },
  ],
  simulationNotice: "Behavioral simulation from simulation_telemetry.csv. Original greenhouse project © 2025 Nima Taraghi (MIT).",
};

export const engineeringStudies = [processor, wireless, greenhouse];
