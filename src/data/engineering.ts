import type { ProjectData } from "./projects";

const base = {
  bgTint: "#090909", accentMuted: "rgba(255,255,255,.1)",
  repoUrl: null, docsUrl: null, relatedSkillIds: [], heroMetrics: [],
  isConceptSimulation: false, challenges: [], lessonsLearned: [], futureImprovements: [],
};

export const processor: ProjectData = {
  ...base, index: "01", slug: "rv32i-processor", route: "/projects/rv32i-processor",
  title: "32-bit RISC-V Processor", shortTitle: "RV32I Processor", category: "Digital Design",
  tags: ["Verilog", "RTL", "Verilator", "Yosys", "Icarus Verilog"], accent: "#b6fb48", coverImage: "/images/rv32i.webp",
  status: "Simulation-based · RV32I RTL",
  repoUrl: "https://github.com/GouravXcurse/RV32I-Processor",
  simulation: {
    thumbnail: "/images/studies/hazard_waveform.png",
    figure: "/images/studies/hazard_waveform.png",
    caption: "Icarus Verilog waveform from the pipeline hazard test. The traces show stalls, flushes and forwarded operands.",
    results: [
      "23 checks passed locally. Icarus Verilog ran six programs on each core, covering 12 RTL simulations.",
      "Yosys reported 176 generic cells for the single-cycle core and 271 for the pipeline. These counts describe the synthesized logic.",
      "The archived Verilator logs record 12 passes. The pipeline hazard test recorded 3 stalls and 16 forwarding events.",
    ],
    evidence: "tree/main/results",
  },
  demoTitle: "Follow a forwarding chain",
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
  title: "OFDM Communication Simulator", shortTitle: "OFDM Simulator", category: "Wireless DSP",
  tags: ["Python", "DSP", "NumPy", "SciPy", "Streamlit"], accent: "#68cffa", coverImage: "/images/ofdm.webp",
  status: "Simulation-based · Baseband DSP",
  repoUrl: "https://github.com/GouravXcurse/OFDM-Simulator",
  simulation: {
    thumbnail: "/images/studies/ber_curve.png",
    figure: "/images/studies/ber_curve.png",
    caption: "QPSK bit error rate versus signal-to-noise ratio. The plot compares Monte Carlo samples with theoretical curves.",
    results: [
      "44 Python tests passed locally. Regenerating the benchmark reproduced every value in the saved JSON.",
      "At 8 dB, QPSK produced a bit error rate of 0.6543% in Gaussian noise and 6.5278% under flat Rayleigh fading.",
      "The 16-QAM snapshot at 15 dB measured 23.684% error vector magnitude.",
    ],
    evidence: "blob/main/assets/benchmark_results.json",
  },
  demoTitle: "Compare channel errors",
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
  tags: ["Embedded C++", "FreeRTOS", "MQTT", "Wokwi", "Node-RED"], accent: "#83ecae", coverImage: "/images/greenhouse.webp",
  status: "Simulation-based · ESP32 control",
  repoUrl: "https://github.com/GouravXcurse/ESP32-Greenhouse",
  simulation: {
    thumbnail: "/images/studies/Wokwi.png",
    figure: "/images/studies/sim_soil_water_pump.png",
    caption: "Simulated soil moisture, reservoir level and pump activity over 180 seconds. The red interval marks the low-water lockout.",
    results: [
      "Six Python checks passed locally. Replaying the behavioral model reproduced all 181 telemetry samples.",
      "The pump started at 60 s and completed watering at 70 s. A second cycle began at 95 s and stopped at 103 s when the reservoir ran low.",
      "The Wokwi diagram shows the simulated circuit. These readings come from the Python model. Live MQTT, Node-RED and physical hardware were outside this test.",
    ],
    evidence: "blob/main/docs/simulation/simulation_telemetry.csv",
  },
  demoTitle: "Replay the greenhouse",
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
