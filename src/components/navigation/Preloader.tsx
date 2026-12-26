"use client";

import { useEffect, useRef } from "react";
import { SkipForward } from "lucide-react";
import { usePortfolioStore } from "@/store/usePortfolioStore";

type IntroProps = {
  replay: boolean;
  onFinish: () => void;
};

// The initial document can include a fragment or a restored scroll position.
// Preserve it when fading back to the page.
export function Preloader({replay,onFinish}:IntroProps) {
  const dialog=useRef<HTMLDialogElement>(null);
  const film=useRef<HTMLVideoElement>(null);
  const stop=useRef(onFinish);

  useEffect(()=>{
    const el=dialog.current!;
    const video=film.current!;
    const html=document.documentElement;
    const prefs=usePortfolioStore.getState();
    const reduced=prefs.reducedMotionOverride ?? matchMedia("(prefers-reduced-motion: reduce)").matches;
    let active=true,transitioning=false,frame=0,timer=0;
    const finish=()=>{
      if(!active)return;
      active=false;
      video.pause();
      el.close();
      delete html.dataset.opening;
      delete html.dataset.introPending;
      prefs.setHasSeenPreloader(true);
      onFinish();
    };
    stop.current=finish;
    const navigation=performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming|undefined;
    const isHome=!location.hash||location.hash==="#home";
    const initialVisit=navigation?.type!=="back_forward"&&
      (html.dataset.introPending==="true"||isHome&&scrollY<4);
    const canPlay=replay||(!prefs.hasSeenPreloader&&!reduced&&prefs.qualityMode!=="performance"
      &&(navigation?.type==="reload"||initialVisit));
    if(!canPlay){
      queueMicrotask(finish);
      return ()=>{active=false};
    }
    function handoff(){
      if(!active||transitioning)return;
      transitioning=true;
      const dest=document.querySelector(".intro .chip")?.getBoundingClientRect();
      if(!dest||reduced){finish();return}
      // Preserve the reader's place when reloading further down the page.
      if(scrollY>4||!isHome&&!replay){
        el.animate([{opacity:1},{opacity:0}],{duration:420,fill:"forwards"}).onfinish=finish;
        return;
      }
      html.dataset.opening="handoff";
      el.classList.add("docking");
      const dx=dest.left+dest.width*.5-innerWidth*.5;
      const dy=dest.top+dest.height*.5-innerHeight*.5;
      // Both cameras use the same vertical FOV. Align before crossing over.
      const scale=dest.width/video.clientHeight;
      const landing=`translate(${dx}px,${dy}px) scale(${scale})`;
      video.animate([
        {transform:getComputedStyle(video).transform,opacity:1},
        {transform:landing,opacity:1,offset:.89},
        {transform:landing,opacity:0}
      ],{duration:860,easing:"cubic-bezier(.65,0,.18,1)",fill:"forwards"}).onfinish=finish;
    }
    function track(){
      if(!active||transitioning)return;
      const fraction=video.duration ? video.currentTime/video.duration : 0;
      el.style.setProperty("--fraction",String(fraction));
      // Frame portrait screens by chip width instead of enlarging a narrow crop.
      const ratio=innerWidth/video.clientHeight;
      const start=Math.min(1,ratio*1.5);
      const fit=Math.min(1,ratio/1.2);
      const k=Math.min(1,Math.max(0,(fraction-.12)/.42));
      video.style.transform="scale("+(start+(fit-start)*k*k*(3-2*k))+")";
      if(fraction>=1)handoff();
      else frame=requestAnimationFrame(track);
    }
    const skipKeys=(e:KeyboardEvent)=>{
      if(["Escape","ArrowDown","PageDown"," ","End"].includes(e.key)){
        e.preventDefault();finish();
      }
    };
    html.dataset.opening="playing";
    delete html.dataset.introPending;
    el.showModal();
    window.addEventListener("keydown",skipKeys);
    window.addEventListener("wheel",finish,{passive:true});
    window.addEventListener("touchmove",finish,{passive:true});
    video.muted=true;
    video.src=innerWidth<=760?"/motion/compact.mp4?v=2":"/motion/intro.mp4?v=2";
    video.onended=handoff;
    video.onerror=finish;
    video.play().then(()=>{
      if(!active)return;
      window.clearTimeout(timer);
      timer=window.setTimeout(finish,9000);
    }).catch(finish);
    // Decode can take longer than the original 540p preview on cold starts.
    timer=window.setTimeout(finish,8000);
    track();
    return ()=>{
      active=false;
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      video.onended=video.onerror=null;
      video.pause();
      el.close();
      delete html.dataset.opening;
      window.removeEventListener("keydown",skipKeys);
      window.removeEventListener("wheel",finish);
      window.removeEventListener("touchmove",finish);
    };
  },[replay,onFinish]);

  return <dialog ref={dialog} className="boot" aria-label="Gourav Koshti portfolio introduction" onCancel={()=>stop.current()}>
    <video ref={film} aria-hidden="true" poster="/motion/first.webp?v=2" playsInline muted
      onPlaying={()=>dialog.current?.classList.add("started")}/>
    <div className="boot-bar">
      <span>Gourav Koshti</span>
      <button onClick={()=>stop.current()}>Skip intro <SkipForward size={15}/></button>
    </div>
    <div className="boot-track" aria-hidden><i/></div>
  </dialog>;
}
