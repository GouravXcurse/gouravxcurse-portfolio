"use client";

import {useEffect} from "react";
import Link from "next/link";
import {usePathname} from "next/navigation";
import {ArrowUpRight,Menu,X,SlidersHorizontal} from "lucide-react";
import {usePortfolioStore} from "@/store/usePortfolioStore";
import {useScrollProgress} from "@/hooks/useScrollProgress";

const links = [
  ["Home","home"],["Projects","projects"],["About","about"],
  ["Skills","skills"],["Journey","journey"],["Contact","contact"]
];

export function FloatingNavbar(){
  const path=usePathname();
  const {scrollY,progress}=useScrollProgress();
  const open=usePortfolioStore(s=>s.menuOpen);
  const setOpen=usePortfolioStore(s=>s.setMenuOpen);
  const settings=usePortfolioStore(s=>s.setSettingsOpen);
  const section=usePortfolioStore(s=>s.activeSection);
  const current=path==="/lab"?"lab-preview":path.startsWith("/projects")?"projects":section;
  useEffect(()=>{
    const esc=(e:KeyboardEvent)=>{if(e.key==="Escape")setOpen(false)};
    window.addEventListener("keydown",esc);
    return ()=>window.removeEventListener("keydown",esc);
  },[setOpen]);
  return <header className={"mast "+(scrollY>28||open||path!=="/"?"solid":"")}>
    <div className="mast-inner">
      <Link className="mark" href="/#home" aria-label="Gourav Koshti home" onClick={()=>setOpen(false)}>
        <svg viewBox="0 0 88 44" fill="currentColor" aria-hidden>
          <path d="M17 2H46L36 12H20L10 22 20 32H32V27H21L29 19H42V34L34 42H16L0 26V18Z"/>
          <path d="M46 12L56 2V20L74 2H87L67 22 87 42H73L56 25V36L46 44Z"/>
        </svg>
      </Link>
      <nav className={open?"expanded":""} aria-label="Primary navigation" id="navigation">
        {links.map(([title,id])=><Link key={id} href={"/#"+id}
          aria-current={current===id?"location":undefined} onClick={()=>setOpen(false)}>
          {title}
        </Link>)}
      </nav>
      <div className="mast-end">
        <button aria-label="Appearance, sound and motion settings" onClick={()=>{setOpen(false);settings(true)}}><SlidersHorizontal size={18}/></button>
        <Link className="talk" href="/#contact" onClick={()=>setOpen(false)}>Let’s talk <ArrowUpRight size={17}/></Link>
        <button className="drawer-toggle" aria-label={open?"Close menu":"Open menu"} aria-controls="navigation" aria-expanded={open} onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button>
      </div>
    </div>
    <div className="read-line" style={{transform:"scaleX("+progress+")"}}/>
  </header>;
}
