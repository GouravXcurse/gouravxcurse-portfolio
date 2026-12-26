"use client";

import { useState } from "react";
import samples from "@/data/greenhouse.json";

// The first four instructions of programs/hazard_test.s
const chain = [
  ["addi x1, x0, 5", "0 + 5", 5],
  ["addi x2, x1, 3", "5 + 3", 8],
  ["add x3, x2, x1", "8 + 5", 13],
  ["sub x4, x3, x2", "13 − 8", 5],
] as const;

// QPSK benchmark samples at 2 dB intervals, 0–20 dB.
const awgn = [.157878,.102507,.057161,.023438,.006543,.000651,.000033,0,0,0,0];
const fading = [.215799,.18049,.134787,.098655,.065278,.046332,.03826,.017643,.012912,.005382,.005642];

function readout(slug: string, i: number) {
  if (slug === "rv32i-processor") {
    const [instruction, math, value] = chain[i];
    return {
      label: "Instruction", max: chain.length - 1, position: String(i + 1),
      title: instruction, note: math + " = " + value + (i ? " · Forwarded operands" : " · Register initialization"),
      meters: chain.map(([, , result], j) => ({
        name: "x" + (j + 1), value: j <= i ? String(result) : "—", width: j <= i ? result / 13 : 0,
      })),
    };
  }
  if (slug === "ofdm-simulator") {
    return {
      label: "Signal-to-noise ratio", max: awgn.length - 1, position: i * 2 + " dB",
      title: "Bit error rate", note: "QPSK · Logarithmic bars. Zero means no errors were observed in this run.",
      meters: [awgn[i], fading[i]].map((v,j) => ({
        name: j ? "Rayleigh fading" : "Gaussian noise", value: (v * 100).toFixed(4) + "%",
        width: v ? (5 + Math.log10(v)) / 5 : 0,
      })),
    };
  }
  const [temp, soil, fan, pump] = samples[i];
  return {
    label: "Elapsed time", max: samples.length - 1, position: i + " s",
    title: String(pump).replaceAll("_"," ").toLowerCase(), note: "Pump state · Try 60 s for watering, 103 s for low water and 145 s for sensor loss.",
    meters: [
      {name:"Temperature", value: temp == null ? "Sensor offline" : temp + " °C", width: Number(temp)/50},
      {name:"Soil moisture", value: soil + "%", width: Number(soil)/100},
      {name:"Fan", value: fan ? "On" : "Off", width: Number(fan)},
    ],
  };
}

export function StudyDemo({slug}: {slug: string}) {
  const [step, setStep] = useState(slug === "esp32-greenhouse" ? 103 : slug === "ofdm-simulator" ? 4 : 0);
  const demo = readout(slug, step);
  return <div className="rounded-3xl border border-white/15 bg-white/[.03] p-5 sm:p-10">
    <div className="grid gap-8 md:grid-cols-2" aria-live="polite">
      <div>
        <h3 className="font-mono text-2xl text-[var(--accent)] first-letter:uppercase">{demo.title}</h3>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-[var(--fg-secondary)]">{demo.note}</p>
      </div>
      <div className="space-y-5">
        {demo.meters.map(m => <div key={m.name}>
          <div className="flex justify-between gap-2 text-sm"><span>{m.name}</span><span className="font-mono">{m.value}</span></div>
          <div className="mt-2 h-1 rounded-full bg-white/10"><div className="h-full origin-left rounded-full bg-[var(--accent)] motion-safe:transition-transform" style={{transform:"scaleX("+m.width+")"}} /></div>
        </div>)}
      </div>
    </div>
    <label className="mt-10 block border-t border-white/10 pt-6 text-sm">
      <span className="flex justify-between">{demo.label}<strong>{demo.position}</strong></span>
      <input className="mt-2 h-10 w-full accent-[var(--accent)]" type="range" min={0} max={demo.max} value={step}
        aria-label={demo.label} aria-valuetext={demo.position} onChange={e => setStep(e.target.valueAsNumber)} />
    </label>
  </div>;
}
