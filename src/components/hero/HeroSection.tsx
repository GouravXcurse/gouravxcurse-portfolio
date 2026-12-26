"use client";

import {useState,useRef,useCallback} from "react";
import Image from "next/image";
import Link from "next/link";
import {AnimatePresence,motion,useMotionValue,useSpring,useScroll,useTransform} from "motion/react";
import {ArrowDown,ArrowUpRight,ArrowLeft,ArrowRight,Box,Pause,Play} from "lucide-react";
import {ProcessorControl} from "@/components/three/ProcessorControl";
import {Preloader} from "@/components/navigation/Preloader";
import {MagneticWrapper} from "@/components/animations/MagneticWrapper";
import {useReducedMotion} from "@/hooks/useReducedMotion";
import {usePortfolioStore} from "@/store/usePortfolioStore";

const exhibits=["Robotic hand","ESP32 Drone","Kiro robot"];
const routes=["/lab","/projects/esp32-drone","/projects/kiro"];
const ease=[.16,1,.3,1] as const;

export function HeroSection(){
  const [index,select]=useState(0);
  const [opening,setOpening]=useState<"auto"|"replay"|null>("auto");
  const finish=useCallback(()=>setOpening(null),[]);
  const replay=()=>{
    select(0);
    window.scrollTo({top:0,behavior:"instant"});
    setOpening("replay");
  };
  const reduced=useReducedMotion();
  const pause=usePortfolioStore(s=>s.setReducedMotionOverride);
  const section=useRef<HTMLElement>(null);
  const mx=useMotionValue(0),my=useMotionValue(0);
  const x=useSpring(mx,{damping:24,stiffness:100});
  const y=useSpring(my,{damping:24,stiffness:100});
  const {scrollYProgress}=useScroll({target:section,offset:["start start","end start"]});
  const travel=useTransform(scrollYProgress,[0,1],["0%","29%"]);
  const rotate=useTransform(scrollYProgress,[0,1],[0,-16]);
  const fade=useTransform(scrollYProgress,[0,.8],[1,0]);
  const tilt=useTransform(x,[-30,30],[-8,8]);
  return <>
    {opening && <Preloader replay={opening==="replay"} onFinish={finish}/>}
    <section ref={section} className="intro" id="home"
    onPointerMove={e=>{
      if(!opening&&!reduced&&e.pointerType==="mouse"){
        mx.set((e.clientX/innerWidth-.5)*52);my.set((e.clientY/innerHeight-.5)*36);
      }
    }} onPointerLeave={()=>{mx.set(0);my.set(0)}}>
    <motion.div className="intro-copy" style={reduced?{}:{opacity:fade}}>
      <div className="availability"><i/>Available for internships</div>
      <h1 aria-label="Gourav Koshti">{["Gourav","Koshti"].map((name,i)=>
        <span key={name} aria-hidden><b style={{animationDelay:i*.105+"s"}}>{name}{i===1&&<em>.</em>}</b></span>)}</h1>
      <p className="specialty">Embedded Systems <i/> IoT <i/> Robotics</p>
      <p className="statement">I design circuits and write firmware for connected devices, drones and robots.</p>
      <div className="actions">
        <MagneticWrapper><a href="#projects">View projects <ArrowDown size={18}/></a></MagneticWrapper>
        <MagneticWrapper><Link href="/lab"><Box size={18}/> Explore 3D lab</Link></MagneticWrapper>
      </div>
    </motion.div>
    <motion.div className="showpiece" style={reduced?{}:{y:travel,rotate,opacity:fade}}>
      <div className="energy" aria-hidden><i/><i/><i/></div>
      <div className="dial" aria-hidden><span/><span/><span/></div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div className="exhibit" key={index}
          initial={{opacity:0,y:reduced?0:55,scale:reduced?1:.84}}
          animate={{opacity:1,y:0,scale:1}}
          exit={{opacity:0,y:reduced?0:-35,transition:{duration:reduced?0:.2}}}
          transition={{duration:reduced?0:.85,ease}}>
          <motion.div className="object" style={reduced?{}:{x,y}}>
            {index===0 ? <>
              <Image priority className="arm" alt="Graphite robotic hand with illuminated joints" src="/images/arm.webp" width={1254} height={1254}/>
              <motion.div className="chip" style={reduced?{}:{x,y,rotate:tilt}}>
                <ProcessorControl/>
              </motion.div>
            </> : <Image className={index===1?"flight":"kiro"} src={index===1?"/images/flight.webp":"/images/kiro.webp"} fill alt={exhibits[index]}/>}
          </motion.div>
        </motion.div>
      </AnimatePresence>
    </motion.div>
    <div className="hero-base">
      <div className="base-left">
        <a href="#projects" className="scroll-cue"><ArrowDown size={16}/> Scroll to explore</a>
        <button className="replay" onClick={replay}><Play size={13}/> Replay intro</button>
      </div>
      <div className="exhibit-controls">
        <button aria-label={reduced?"Resume motion":"Pause motion"} onClick={()=>pause(!reduced)}>{reduced?<Play size={14}/>:<Pause size={14}/>}</button>
        <Link aria-live="polite" href={routes[index]}><span>0{index+1} / 03</span>{exhibits[index]}<ArrowUpRight size={13}/></Link>
        <button aria-label="Previous graphic" onClick={()=>select((index+2)%3)}><ArrowLeft size={17}/></button>
        <button aria-label="Next graphic" onClick={()=>select((index+1)%3)}><ArrowRight size={17}/></button>
      </div>
    </div>
  </section></>;
}
