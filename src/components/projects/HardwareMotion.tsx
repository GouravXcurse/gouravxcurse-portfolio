"use client";

import {useId, useRef} from "react";
import {useInView} from "motion/react";
import {useReducedMotion} from "@/hooks/useReducedMotion";
import {usePortfolioStore} from "@/store/usePortfolioStore";

// Each drawing shares the cover's 16:9 coordinate space and object-fit crop.
// The rotor plane is projected into an ellipse before the blade trails spin.
function Drone(){
  return <>
    {[[85,74,56,-14],[219,42,55,8],[319,89,56,23],[183,141,73,5]].map(([x,y,r,angle],i)=>
      <g key={x} transform={`translate(${x} ${y}) rotate(${angle}) scale(${r/50} ${r/195})`}>
        <ellipse rx="48" ry="48" fill="#c7e4ff" opacity=".045"/>
        <g className="rotor" style={{animationDirection:i%2?"reverse":"normal",animationDelay:(-i*.32)+"s"}} fill="none">
          <circle r="46" stroke="#bdddff" strokeWidth="1.1" strokeDasharray="60 84.51" opacity=".63"/>
          <circle r="41" stroke="#ccedff" strokeWidth="5" strokeDasharray="33 95.8" opacity=".15"/>
          <circle r="49" stroke="#fff" strokeWidth="1.3" strokeDasharray="13 140.94" opacity=".86"/>
        </g>
      </g>
    )}
    <circle cx="226" cy="127" r="1.75" fill="#b5edff" className="tx-light"/>
  </>;
}

function Display(){
  return <g transform="translate(169.5 106.6) skewY(8)">
    {[-19.7,19.7].map(x=>
      <g key={x} transform={`translate(${x} 0)`}>
        <rect x="-9" y="-14" width="18" height="28" rx="8" fill="#141415"/>
        <g className="oled-look">
          <rect className="oled-blink" x="-5.8" y="-11" width="11.6" height="22" rx="5.8" fill="#fff9e9"/>
        </g>
      </g>
    )}
  </g>;
}

function Solar({id}:{id:string}){
  return <>
    <defs>
      <clipPath id={id}><path d="M54 146 136 57 272 79 197 180Z"/></clipPath>
      <linearGradient id={id+"-light"}>
        <stop stopColor="#ffdca5" stopOpacity="0"/>
        <stop offset=".67" stopColor="#fff0c6" stopOpacity=".32"/>
        <stop offset="1" stopColor="#fff" stopOpacity="0"/>
      </linearGradient>
    </defs>
    <g clipPath={`url(#${id})`}>
      <path className="sun-pass" d="M-30 20H50L-90 210H-170Z" fill={`url(#${id}-light)`}/>
    </g>
    <path className="power-flow" d="M251 152C300 152 213 196 234 198S270 167 283 172"
      stroke="#ffdc92" strokeWidth="1.6" fill="none" strokeLinecap="round" pathLength="100"/>
  </>;
}

function Home(){
  return <>
    {["M126 58 206 80V97L126 113Z","M132 137 222 118V215L132 204Z","M231 119 298 108 342 122V214L298 222 231 215Z"].map((d,i)=>
      <path d={d} key={d} fill="#ffbf70" className="room-light" style={{animationDelay:(-i*1.7)+"s"}}/>
    )}
    {[0,1,2].map(i=><circle key={i} className="home-signal" cx="250" cy="187" r="16"
      fill="none" stroke="#aad8ff" strokeWidth=".8" style={{animationDelay:(i*.34)+"s"}}/>)}
  </>;
}

// Trace the same board geometry as the 800 × 450 processor illustration.
function DataBus(){
  return <g fill="none" stroke="#deff86" strokeLinecap="round">
    {[0,90,180,270].map(angle => <g key={angle} transform={`rotate(${angle} 200 112.5)`}>
      {[-10,-5,0,5,10].map((lane,i) => {
        const x = 217.5 + Math.abs(lane)*3.5;
        const y = 112.5 + lane*4.5;
        return <path key={lane} className="bus-pulse" pathLength="100"
          style={{animationDelay: -(i*.61+angle/120)+"s"}}
          d={`M${280-Math.abs(lane)*4.5} ${y} H${x} l27.5 ${lane} h100`}/>;
      })}
    </g>)}
  </g>;
}

function RadioWave(){
  return <g fill="none" strokeLinejoin="round">
    {[5,19,33,47].map(row => {
      const points = Array.from({length:281}, (_,i) => {
        const x = i*880/280-40;
        let y = 357-row*2.6;
        for(let carrier=0;carrier<7;carrier++){
          const d = (x-288-carrier*53+row*1.7)/15;
          y -= (85+60*Math.sin(carrier*.92+row*.06))*(d ? Math.sin(d)/d : 1)**2;
        }
        return (x/2).toFixed(1)+","+(y/2).toFixed(1);
      });
      return <polyline key={row} points={points.join(" ")} stroke="#adfbff" pathLength="100"
        className="radio-sweep" style={{animationDelay:-row*.17+"s"}}/>;
    })}
  </g>;
}

function GreenhouseScan(){
  return <g stroke="#95ffd1" fill="none">
    <g className="canopy-scan">
      <path d="M167.25 29.59 118.8 23.74 70.35 78.89 70.35 130.89 167.25 81.59Z"
        fill="#61ffd0" fillOpacity=".13" strokeWidth=".85"/>
      <path d="M70.35 104.89 167.25 55.59" strokeDasharray="2 2"/>
    </g>
    {[[133,90],[217,137],[261,98]].map(([x,y],i) =>
      <g key={x} transform={`translate(${x} ${y})`}>
        <path d="M0 0v-25l8-8h11" strokeWidth=".6" opacity=".7"/>
        <circle cx="19" cy="-33" r="1.7" fill="#e3ffab"/>
        <circle r="4" className="sensor-ring" style={{animationDelay:-i*.84+"s"}}/>
      </g>
    )}
  </g>;
}

export function HardwareMotion({src}:{src:string}){
  const ref=useRef<SVGSVGElement>(null);
  const id=useId();
  const visible=useInView(ref);
  const reduced=useReducedMotion();
  const performance=usePortfolioStore(s=>s.qualityMode==="performance");
  const wide=src.includes("solar")||src.includes("home");
  return <svg ref={ref} aria-hidden="true" className="hardware-motion"
    viewBox={wide?"0 0 450 253.125":"0 0 400 225"} preserveAspectRatio="xMidYMid slice">
    {visible&&!reduced&&!performance&&<>
      {src.includes("rv32i")&&<DataBus/>}
      {src.includes("ofdm")&&<RadioWave/>}
      {src.includes("greenhouse")&&<GreenhouseScan/>}
      {src.includes("drone")&&<Drone/>}
      {src.includes("kiro")&&<Display/>}
      {src.includes("solar")&&<Solar id={id}/>}
      {src.includes("home")&&<Home/>}
    </>}
  </svg>;
}
