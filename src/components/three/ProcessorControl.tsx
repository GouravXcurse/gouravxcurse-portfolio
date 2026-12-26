"use client";

import {useEffect,useRef,useState} from "react";
import Image from "next/image";
import {Layers, Rotate3D, X} from "lucide-react";
import {useReducedMotion} from "@/hooks/useReducedMotion";
import {useDevicePerformance} from "@/hooks/useDevicePerformance";
import {usePortfolioStore} from "@/store/usePortfolioStore";

function Silicon({expanded=false,inspection=false,azimuth=0}:{
  expanded?:boolean;inspection?:boolean;azimuth?:number
}){
  const ref=useRef<HTMLDivElement>(null);
  const controls=useRef({expanded,azimuth});
  const invalidate=useRef<(()=>void)|null>(null);
  const reduced=useReducedMotion();
  const {enableShaders,maxDpr}=useDevicePerformance();
  const theme=usePortfolioStore(s=>s.theme);
  const [failed,setFailed]=useState(false);
  useEffect(()=>{
    controls.current={expanded,azimuth};
    invalidate.current?.();
  },[expanded,azimuth]);

  useEffect(()=>{
    if(!enableShaders||failed||!ref.current)return;
    const root=ref.current;
    let destroyed=false,cleanup=()=>{};
    async function start(){
      const [T,{makeProcessor}]=await Promise.all([import("three"),import("./processor")]);
      if(destroyed)return;
      const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:"low-power"});
      const chip=makeProcessor();
      const scene=new T.Scene();
      const camera=new T.PerspectiveCamera(42,1,.1,30);
      scene.add(chip.group);
      renderer.setPixelRatio(Math.min(inspection?2:3,Math.max(maxDpr,devicePixelRatio,inspection?1.5:2)));
      const lose=()=>setFailed(true);
      renderer.domElement.addEventListener("webglcontextlost",lose);
      let frame=0,last=0,t=0,visible=false;
      let open=0,spin=0;
      const angles={signal:0,"quantum-vortex":110,blueprint:136,"studio-3d":166};
      if(inspection)renderer.domElement.style.filter="hue-rotate("+angles[theme]+"deg)";
      function schedule(){
        if(!destroyed && visible && !frame)frame=requestAnimationFrame(tick);
      }
      function tick(now:number){
        frame=0;
        if(destroyed||!visible)return;
        const playing=!inspection&&!!document.documentElement.dataset.opening;
        if(!reduced&&!playing)schedule();
        const delta=Math.min(.08,(now-last)*.001);
        if(!playing&&!reduced&&delta<.014)return;
        last=now;
        const target=Number(controls.current.expanded);
        const mix=reduced?1:1-Math.exp(-delta*7.6);
        t=playing?0:t+delta;
        open+=(target-open)*mix;
        spin+=(controls.current.azimuth-spin)*mix;
        const phase=reduced?0:t;
        const angle=.30+spin+(reduced?0:(inspection?.24:.52)*Math.cos(phase*.74));
        const pitch=.97-.36*open-.15*Math.sin(phase*1.31);
        const d=(inspection?9.75:8.92)+open*.83;
        camera.position.set(d*Math.sin(angle)*Math.cos(pitch),.38+d*Math.sin(pitch),d*Math.cos(angle)*Math.cos(pitch));
        camera.lookAt(0,.38,0);camera.rotateZ(-.064+.075*Math.sin(phase));
        chip.expand(open);
        chip.power.value=1+.13*Math.sin(phase*3.3);
        renderer.render(scene,camera);
      }
      invalidate.current=schedule;
      const size=()=>{
        renderer.setSize(Math.max(1,root.clientWidth),Math.max(1,root.clientHeight),false);
        schedule();
      };
      const resize=new ResizeObserver(size);
      resize.observe(root);
      size();
      const opening=new MutationObserver(schedule);
      if(!inspection)opening.observe(document.documentElement,{attributeFilter:["data-opening"]});
      const visibility=new IntersectionObserver(entries=>{
        visible=entries[0].isIntersecting;
        schedule();
      });
      visibility.observe(root);
      root.appendChild(renderer.domElement);
      cleanup=()=>{
        invalidate.current=null;
        opening.disconnect();
        visibility.disconnect();resize.disconnect();cancelAnimationFrame(frame);
        renderer.domElement.removeEventListener("webglcontextlost",lose);
        renderer.domElement.remove();chip.dispose();renderer.dispose();renderer.forceContextLoss();
      };
    }
    start().catch(()=>{if(!destroyed)setFailed(true)});
    return ()=>{destroyed=true;cleanup()};
  },[enableShaders,failed,inspection,maxDpr,reduced,theme]);
  return <div className="silicon" ref={ref} aria-hidden>
    <Image src="/images/processor.webp" alt="" width={640} height={640} priority/>
  </div>;
}

const layers=[
  ["Heat spreader","A metal lid distributes heat away from the silicon."],
  ["Silicon die","This layer contains the circuits that process instructions."],
  ["Package substrate","Conductive paths connect the die to the board through the pins."],
];

export function ProcessorControl(){
  const [show,setShow]=useState(false);
  const [angle,setAngle]=useState(0);
  const [open,setOpen]=useState(true);
  const dialog=useRef<HTMLDialogElement>(null);
  const drag=useRef<number|null>(null);
  const {enableShaders}=useDevicePerformance();
  const [hover,setHover]=useState(false);
  useEffect(()=>{
    const el=dialog.current;
    if(!show||!el)return;
    el.showModal();
    return ()=>el.close();
  },[show]);
  return <>
    <button className="inspect-trigger" data-plain="true" aria-label="Inspect the GK processor" aria-haspopup="dialog"
      onMouseEnter={()=>setHover(true)} onMouseLeave={()=>setHover(false)} onClick={()=>{setHover(false);setShow(true)}}>
      <Silicon expanded={hover}/>
      <span><Layers size={13}/> Inspect</span>
    </button>
    {show&&<dialog className="chip-dialog" ref={dialog} aria-labelledby="chip-title"
      onCancel={()=>setShow(false)} onClick={e=>{if(e.target===e.currentTarget)setShow(false)}}>
      <div className="chip-inside" data-lenis-prevent>
        <button className="close-chip" data-plain="true" aria-label="Close processor" onClick={()=>setShow(false)}><X size={18}/></button>
        <div className="model-stage" onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);drag.current=e.clientX}}
          onLostPointerCapture={()=>{drag.current=null}}
          onPointerMove={e=>{
            if(drag.current===null)return;
            const change=(e.clientX-drag.current)/125;
            setAngle(a=>a-change);drag.current=e.clientX;
          }}>
          <Silicon inspection expanded={open} azimuth={angle}/>
        </div>
        <div className="chip-info">
          <p>Concept model</p><h2 id="chip-title">GK processor</h2>
          {layers.map(([name,info],i)=><div key={name}>
            <strong><i>0{i+1}</i>{name}</strong><p>{info}</p>
          </div>)}
          {enableShaders&&<footer>
            <button onClick={()=>setOpen(v=>!v)}><Layers size={15}/>{open?"Assemble":"Separate layers"}</button>
            <button onClick={()=>setAngle(a=>a+Math.PI/2)}><Rotate3D size={16}/> Rotate</button>
          </footer>}
        </div>
      </div>
    </dialog>}
  </>;
}
