import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

// Studio lights are analytic softboxes, evaluated in view space. The same
// package is used for the camera pass and the interactive, transparent hero.
export function makeProcessor() {
  const group = new T.Group();
  const carrier = new T.Group(), core = new T.Group(), lid = new T.Group();
  group.add(carrier, core, lid);
  const power = { value: 1 };
  const accent = { value: new T.Color(.60, 1, .16) };
  const vertexShader = `
    varying vec3 N, V, P;
    varying vec2 vUv;
    void main(){
      vUv=uv;
      vec4 pos=vec4(position,1.);
      vec3 n=normal;
      #ifdef USE_INSTANCING
        pos=instanceMatrix*pos;
        n=mat3(instanceMatrix)*n;
      #endif
      P=(modelMatrix*pos).xyz;
      vec4 view=modelViewMatrix*pos;
      V=-view.xyz;
      N=normalMatrix*n;
      gl_Position=projectionMatrix*view;
    }`;
  const fragmentShader = `
    varying vec3 N,V,P;
    varying vec2 vUv;
    uniform vec3 base, accent;
    uniform float power, metal, emission;
    #ifdef PRINT
      uniform sampler2D engraving;
    #endif
    float lum(vec3 a, vec3 b, float p){return pow(max(0.,dot(a,normalize(b))),p);}
    void main(){
      vec3 n=normalize(N),v=normalize(V);
      vec3 r=reflect(-v,n);
      float edge=pow(1.-max(0.,dot(v,n)),3.);
      float bar=smoothstep(.89,.97,abs(dot(normalize(r.xy+0.0001),vec2(.8,.6))));
      float key=lum(r,vec3(-.74,.48,-.4),9.)+lum(r,vec3(.56,.37,.7),18.);
      float line=exp(-abs(r.x+.31*r.y-.46)*40.)+.62*exp(-abs(r.x-.3*r.y+.5)*28.);
      float light=.09+.28*max(dot(n,normalize(vec3(-.38,.72,.3))),0.);
      float spec=.14*bar+key*.66+line*.92+.54*edge;
      vec3 rgb=base*(light+.035)+mix(vec3(.93,.97,1.),base,metal)*spec*(.23+.8*metal);
      rgb+=accent*(.056*power*exp(-length(P.xz)*.28))*(.3+spec);
      #ifdef PRINT
        vec3 ink=texture2D(engraving,vUv).rgb;
        float logo=max(0.,ink.g-ink.r);
        rgb=rgb*(.76+ink.r*.68)+vec3(max(ink.r-.55,0.)*.88);
        rgb=mix(rgb,accent*(.12+power*1.04),logo);
      #endif
      rgb+=emission*accent*power;
      gl_FragColor=vec4(rgb,1.);
    }`;
  function surface(hex:number,metal=.5,emission=0,texture?:T.Texture){
    return new T.ShaderMaterial({
      uniforms:{base:{value:new T.Color(hex).convertLinearToSRGB()},accent,power,metal:{value:metal},emission:{value:emission},engraving:{value:texture}},
      defines:texture?{PRINT:1}:{},vertexShader,fragmentShader
    });
  }
  const black=surface(0x26282c,.23),nickel=surface(0xb2bcc4,.88);
  const brass=surface(0xf6bf58,.93), graphite=surface(0x4c4c4f,.53);
  const glow=surface(0x232920,.12,1.35);
  function slab(parent:T.Object3D,w:number,h:number,d:number,y:number,mat:T.Material,r=.024){
    const m=new T.Mesh(new RoundedBoxGeometry(w,h,d,3,r),mat);
    m.position.y=y;parent.add(m);return m;
  }
  slab(carrier,3.92,.135,3.92,.11,black,.045);
  slab(carrier,3.85,.026,3.85,.178,brass);
  slab(carrier,3.91,.095,3.91,.23,graphite);
  slab(carrier,3.71,.055,3.71,.293,black);
  slab(core,3.13,.072,3.13,.358,nickel);
  slab(core,3.07,.088,3.07,.432,glow);
  slab(core,2.97,.055,2.97,.5,black);
  slab(core,2.53,.058,2.53,.536,glow);
  slab(lid,3.28,.15,3.28,.65,nickel,.069);
  slab(lid,3.19,.065,3.19,.74,black,.032);
  const face=document.createElement("canvas"); face.width=face.height=1024;
  const g=face.getContext("2d")!;
  g.fillStyle="#484848";g.fillRect(0,0,1024,1024);
  for(let i=0;i<4096;i++){
    g.fillStyle="rgba(220,220,220,"+(.012+.05*Math.sin(i*376.8)**2)+")";
    g.fillRect((i*227)%1024,(i*.25)|0,((i*197)%560)+32,1);
  }
  g.strokeStyle="#909090";g.lineWidth=2;g.strokeRect(24,24,976,976);
  g.fillStyle="#eee";g.font="bold 24px monospace";g.fillText("GK    /    ENGINEERING",62,88);
  g.font="20px monospace";g.fillText("EMBEDDED SYSTEMS     •     ROBOTICS",64,953);
  for(let i=0;i<43;i++)g.fillRect(782+i*4,925,1+i%3,34);
  g.fillStyle="#00ff00";g.save();g.translate(193,352);g.scale(7.35,7.35);
  g.fill(new Path2D("M17 2H46L36 12H20L10 22 20 32H32V27H21L29 19H42V34L34 42H16L0 26V18ZM46 12L56 2V20L74 2H87L67 22 87 42H73L56 25V36L46 44Z"));g.restore();
  for(let i=0;i<5;i++)g.fillRect(813+i*31,68,18,18);
  const texture=new T.CanvasTexture(face);texture.anisotropy=4;
  const plate=new T.Mesh(new T.PlaneGeometry(3.125,3.125),surface(0x45484d,.42,0,texture));
  plate.rotation.x=-Math.PI/2;plate.position.y=.774;lid.add(plate);
  function pins(w:number,h:number,d:number,y:number,offset:number,mat:T.Material,parent:T.Object3D){
    const mesh=new T.InstancedMesh(new RoundedBoxGeometry(w,h,d,1,.012),mat,112);
    for(let i=0;i<112;i++){
      const m=new T.Matrix4().makeRotationY(Math.floor(i/28)*Math.PI*.5);
      m.multiply(new T.Matrix4().makeTranslation((i%28-13.5)*.126,y,offset));
      mesh.setMatrixAt(i,m);
    }
    parent.add(mesh);
  }
  pins(.079,.062,.39,.265,1.91,brass,carrier);
  pins(.08,.25,.089,.15,2.058,brass,carrier);
  pins(.084,.036,.244,.034,2.14,nickel,carrier);
  pins(.04,.02,.19,.316,1.74,brass,carrier);
  const dies=new T.InstancedMesh(new T.BoxGeometry(.267,.022,.267),graphite,64);
  for(let i=0;i<64;i++)dies.setMatrixAt(i,new T.Matrix4().makeTranslation(((i%8)-3.5)*.297,.567,(Math.floor(i/8)-3.5)*.297));
  core.add(dies);
  function expand(value:number){
    carrier.position.y=-value*.96;
    core.position.y=-value*.04;
    lid.position.y=value*1.07;
  }
  function dispose(){
    group.traverse(obj=>{
      if(obj instanceof T.Mesh){
        obj.geometry.dispose();obj.material.dispose();
        if(obj instanceof T.InstancedMesh)obj.dispose();
      }
    });
    texture.dispose();
  }
  return {group,expand,dispose,power,accent,black,graphite,nickel,brass,glow,surface};
}
