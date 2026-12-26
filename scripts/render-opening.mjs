// Offline cinematic camera pass. Run with "node scripts/render-opening.mjs"
// from the project root using Playwright, Chrome and FFmpeg on PATH.
import fs from "node:fs";
import {spawn,execFileSync} from "node:child_process";
import os from "node:os";
import path from "node:path";
import {once} from "node:events";
import ts from "typescript";
import {chromium} from "playwright";

const preview=process.argv.includes("--preview");
const width=preview?1280:2560;
const folder=preview?(process.env.REVIEW_DIR||"opening-preview"):"public/motion";
fs.mkdirSync(folder,{recursive:true});
const browser=await chromium.launch({channel:"chrome",headless:true});
try {
  const page=await browser.newPage();
  page.on("pageerror",e=>console.error(e));
  const modules={
    "/":'<script type="importmap">'+JSON.stringify({imports:{three:"/three.js"}})+'</script>',
    "/three.js":fs.readFileSync("node_modules/three/build/three.module.js"),
    "/three.core.js":fs.readFileSync("node_modules/three/build/three.core.js"),
    "/round.js":fs.readFileSync("node_modules/three/examples/jsm/geometries/RoundedBoxGeometry.js"),
    "/processor.js":ts.transpile(fs.readFileSync("src/components/three/processor.ts","utf8").replace("three/examples/jsm/geometries/RoundedBoxGeometry.js","/round.js"),{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}),
    "/board.js":fs.readFileSync("scripts/board.mjs")
  };
  await page.route("**/*",route=>{
    const path=new URL(route.request().url()).pathname;
    return path in modules?route.fulfill({contentType:path==="/"?"text/html":"text/javascript",body:modules[path]}):route.abort();
  });
  await page.goto("http://localhost/");
  await page.evaluate(async w=>{window.frame=(await import("/board.js")).setup(w)},width);
  const frame=async t=>Buffer.from(await page.evaluate(t=>window.frame(t),t),"base64");
  if(preview){
    for(const i of [0,1,2,3,4,5]){
      fs.writeFileSync(path.join(folder,"take"+i+".jpg"),await frame([.02,.2,.39,.55,.73,.999][i]));
    }
  }else{
    const master=path.join(os.tmpdir(),"gk-opening-"+process.pid+".mp4");
    const out=spawn("ffmpeg",["-loglevel","error","-y","-f","image2pipe","-framerate","40","-vcodec","mjpeg","-i","-","-an","-c:v","libx264","-crf","10","-pix_fmt","yuv444p","-preset","veryfast","-movflags","+faststart",master],{stdio:["pipe","inherit","inherit"]});
    const done=once(out,"exit");
    for(let i=0;i<140;i++){
      const bytes=await frame(i/139);
      if(i===0)execFileSync("ffmpeg",["-loglevel","error","-y","-i","pipe:0","-vf","scale=1920:-2:flags=lanczos","-quality","94",path.join(folder,"first.webp")],{input:bytes});
      if(!out.stdin.write(bytes))await once(out.stdin,"drain");
      if(i%20===0)console.log(i,"of 140 frames");
    }
    out.stdin.end();
    if((await done)[0]!==0)throw new Error("Encoding failed");
    for(const [file,size] of [["intro",2560],["compact",1920]]){
      execFileSync("ffmpeg",["-loglevel","error","-y","-i",master,"-vf","scale="+size+":-2:flags=lanczos","-an","-c:v","libx264","-crf","17","-pix_fmt","yuv420p","-movflags","+faststart",path.join(folder,file+".mp4")]);
    }
    fs.unlinkSync(master);
  }
} finally { await browser.close(); }

