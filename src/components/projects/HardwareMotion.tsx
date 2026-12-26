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
      {src.includes("drone")&&<Drone/>}
      {src.includes("kiro")&&<Display/>}
      {src.includes("solar")&&<Solar id={id}/>}
      {src.includes("home")&&<Home/>}
    </>}
  </svg>;
}
