"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { usePortfolioStore } from "@/store/usePortfolioStore";
import { useTheme } from "@/hooks/useTheme";

// A perspective field of sampled waveforms. Pointer displacement and the
// scroll offset share a single paint loop, without React updates per frame.
export function AnimatedBackground() {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();
  const quality = usePortfolioStore(s => s.qualityMode);
  const {activeTheme} = useTheme();
  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const color=activeTheme.swatches[2];
    const low = quality === "performance";
    let width=0,height=0,frame=0,last=0,px=.73,py=.5,tx=px,ty=py;
    const pointer = (e:PointerEvent) => {tx=e.clientX/width;ty=e.clientY/height};
    const pulse=document.createElement("canvas");
    pulse.width=pulse.height=48;
    const glow=pulse.getContext("2d")!;
    const light=glow.createRadialGradient(24,24,0,24,24,24);
    light.addColorStop(0,"#fff");
    light.addColorStop(.1,color);
    light.addColorStop(1,"transparent");
    glow.fillStyle=light;
    glow.fillRect(0,0,48,48);
    function draw(time:number) {
      const c=ctx!;
      const t=time*.00045;
      px+=(tx-px)*.07; py+=(ty-py)*.07;
      c.clearRect(0,0,width,height);
      const yShift=reduced?0:Math.min(scrollY/height,1)*.18;
      c.fillStyle=color;
      c.strokeStyle=color;
      const rows=low?24:48, cols=low?85:156;
      for(let row=0;row<rows;row++){
        const z=row/rows;
        const carrier=!low&&row%7===2;
        const head=(t*(.25+z*.11)+row*.328)%1.18;
        let lastY=0;
        c.beginPath();
        for(let j=0;j<=cols;j++){
          const x=j/cols;
          const crest=Math.sin(7*x+z*3-t*.9)*.09+Math.cos(11*x-z*2+t)*.06;
          const lift=Math.exp(-14*(x-px)**2)*(py-.5)*.32;
          const y=(.85-.37*x+crest+lift+(.15+.13*Math.sin(5*x+t))*z-yShift)*height;
          if(j===0)c.moveTo(0,y);else c.lineTo(x*width,y);
          // Interpolate between samples so the packet travels smoothly at any resolution.
          if(carrier&&j>0&&x>=head&&x-head<1/cols){
            const cy=y+(lastY-y)*(x-head)*cols;
            c.globalAlpha=.64;
            c.drawImage(pulse,head*width-8,cy-8,16,16);
          }
          lastY=y;
          if((j+row)%3===0){
            c.globalAlpha=.15+.3*Math.pow(Math.sin(j*.08-t+z*5),8);
            c.fillRect(x*width,y,1.3,1.3);
          }
        }
        c.globalAlpha=.042+.12*Math.pow(Math.cos(z*4-t),10);
        c.lineWidth=.7;c.stroke();
        if(carrier){
          const trail=c.createLinearGradient((head-.16)*width,0,head*width,0);
          trail.addColorStop(0,"transparent");
          trail.addColorStop(.98,color);
          trail.addColorStop(1,"transparent");
          c.globalAlpha=.49;c.strokeStyle=trail;c.lineWidth=1.25;c.stroke();
          c.strokeStyle=color;
        }
      }
      for(let i=0;i<(low?54:154);i++){
        const x=((i*.618033+t*.003*(1+i%4))%1)*width;
        const y=((i*.37271+1-(t*.015*(1+i%3))%1)%1)*height;
        c.globalAlpha=.13+.65*Math.pow(Math.sin(t+i*7),6);
        const r=i%13===0?2.5:1.25;
        c.fillRect(x,y,r,r);
        if(i%13===0){c.fillRect(x-3,y+1,9,.5);c.fillRect(x+1,y-3,.5,9)}
      }
    }
    function resize(){
      const dpr=Math.min(devicePixelRatio,low?1:1.5);
      width=canvas.clientWidth;height=canvas.clientHeight;
      canvas.width=width*dpr;canvas.height=height*dpr;
      ctx!.setTransform(dpr,0,0,dpr,0,0);draw(0);
    }
    function tick(now:number){
      if(now-last>(low?48:22)){draw(now);last=now}
      frame=requestAnimationFrame(tick);
    }
    function sync(){
      cancelAnimationFrame(frame);
      if(!document.hidden&&!reduced&&document.documentElement.dataset.opening!=="playing")frame=requestAnimationFrame(tick);
    }
    resize();sync();
    const intro=new MutationObserver(sync);
    intro.observe(document.documentElement,{attributeFilter:["data-opening"]});
    window.addEventListener("resize",resize);
    if(!reduced)window.addEventListener("pointermove",pointer);
    document.addEventListener("visibilitychange",sync);
    return ()=>{
      cancelAnimationFrame(frame);
      intro.disconnect();
      window.removeEventListener("resize",resize);
      window.removeEventListener("pointermove",pointer);
      document.removeEventListener("visibilitychange",sync);
    };
  },[quality,reduced,activeTheme]);
  return <div className="field" aria-hidden><canvas ref={ref}/></div>;
}
