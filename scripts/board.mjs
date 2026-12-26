import * as T from "three";
import {RoundedBoxGeometry} from "/round.js";
import {makeProcessor} from "/processor.js";

export function setup(width){
  const height=width*9/16;
  const renderer=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});
  renderer.setSize(width,height);
  renderer.setClearColor(0x080909);
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(42,16/9,.08,75);
  const chip=makeProcessor(),board=new T.Group();
  // Reserve the render target's alpha channel for a sharp subject matte.
  // Board components reuse the chip materials, so isolate the chip variants.
  const sharp=new Map();
  chip.group.traverse(mesh=>{
    if(!mesh.isMesh)return;
    const source=mesh.material;
    if(!sharp.has(source)){
      const mat=source.clone();
      mat.uniforms=source.uniforms;
      mat.fragmentShader=source.fragmentShader.replace("vec4(rgb,1.)","vec4(rgb,0.)");
      sharp.set(source,mat);
    }
    mesh.material=sharp.get(source);
  });
  scene.add(chip.group,board);
  let seed=987;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  // A repeatable layout of passive components, solder joints and packages.
  const instances=new Map();
  const add=(mat,x,z,w,d,h,b=0)=>{
    if(!instances.has(mat))instances.set(mat,[]);
    instances.get(mat).push(new T.Matrix4().makeScale(w,h,d).setPosition(x,b+h/2,z));
  };
  const {black,graphite,brass,nickel,glow}=chip;
  const ceramic=chip.surface(0x292b2f,.2);
  const copper=chip.surface(0xb8986d,.76);
  for(let ix=-8;ix<=8;ix++)for(let iz=-8;iz<=8;iz++){
    const x=ix*1.52,z=iz*1.52;
    if(Math.abs(x)<2.5&&Math.abs(z)<2.5)continue;
    if(Math.abs(x)<1.8||Math.abs(z)<1.8)continue;
    const k=rand();
    if(k<.44){
      const top=.21+rand()*.28;
      add(black,x,z,1.06,1.21,top);
      add(graphite,x,z,.91,1.1,.018,top);
      for(const s of [-1,1])for(let j=-4;j<=4;j++){
        add(nickel,x+s*.57,z+j*.12,.22,.062,.12);
      }
      add(copper,x-.36,z-.4,.06,.06,.019,top+.018);
    }else if(k<.72){
      for(let i=-2;i<=2;i++)for(const side of [-1,1]){
        const u=x+side*.345,v=z+i*.262;
        add(ceramic,u,v,.45,.185,.14);
        for(const s of [-1,1])add(nickel,u+s*.21,v,.1,.2,.15);
      }
    }else if(k<.87){
      add(black,x,z,1.28,1.28,.75);
      add(nickel,x,z,1.17,1.17,.045,.75);
      add(graphite,x,z,1.15,1.15,.032,.795);
      for(let j=-1;j<2;j++)add(black,x+j*.28,z,.12,.94,.02,.827);
    }
  }
  for(let s=0;s<4;s++)for(let i=-8;i<=8;i++){
    const u=2.48,v=i*.25;
    const x=s<2?(s?-u:u):v,z=s>=2?(s===2?-u:u):v;
    add(i%6===0?glow:graphite,x,z,s<2?.22:.12,s<2?.12:.22,.075);
    add(brass,x,z,.08,.08,.012,.076);
  }
  // Matched terminating resistors and plated feed-throughs on each side.
  for(let row=0;row<4;row++){
    for(let n=-15;n<16;n++){
      for(let i=0;i<2;i++){
        const radius=2.85+i*.32, tangent=n*.168;
        const x=row%2?tangent:radius*(row===0?1:-1);
        const z=row%2?radius*(row===1?1:-1):tangent;
        if(Math.abs(tangent)<1.3 && n%4!==0) continue;
        add(i===0?black:copper,x,z,.116,.116,.065);
        add(n%4===0&&i===0?glow:nickel,x,z,.063,.063,.017,.068);
      }
    }
  }
  for(const [material,list] of instances){
    const m=new T.InstancedMesh(new RoundedBoxGeometry(1,1,1,1,.09),material,list.length);
    list.forEach((mat,i)=>m.setMatrixAt(i,mat));board.add(m);
  }
  // Encode the traces as a mask. Red = base luminance, blue = conducting lanes.
  const pcb=document.createElement("canvas");pcb.width=pcb.height=4096;
  const g=pcb.getContext("2d");
  g.fillStyle="#120000";g.fillRect(0,0,4096,4096);g.translate(2048,2048);
  for(let q=0;q<4;q++){
    g.rotate(Math.PI/2);
    for(let i=-40;i<=40;i++){
      const x=i*21,y=389+rand()*380,dir=Math.sign(i);
      if(x===0)continue;
      g.lineWidth=3+rand()*2;
      g.strokeStyle=Math.abs(i)<15&&rand()>.28?"#5700ff":"#480011";
      g.beginPath();g.moveTo(x,365);g.lineTo(x,y);
      g.lineTo(x+dir*106,y+106);g.lineTo(x+dir*106,1200);
      g.lineTo(x+dir*200,1294);g.lineTo(x+dir*200,2048);g.stroke();
      for(let j=0;j<4;j++){
        const v=382+rand()*(y-390);
        g.strokeStyle="#910002";g.lineWidth=2;
        g.beginPath();g.arc(x,v,4,0,7);g.stroke();
      }
    }
    g.fillStyle="#ac0000";g.font="20px monospace";g.fillText("GK   //   BOARD   01",365,395);
    g.strokeStyle="#b30000";g.lineWidth=2;g.beginPath();g.moveTo(-348,385);g.lineTo(-383,385);g.lineTo(-383,347);g.stroke();
    for(let i=-18;i<=18;i++)g.fillRect(i*16,343,3,11);
    for(let j=0;j<500;j++){
      const x=rand()*3300-1650,y=450+rand()*1580;
      g.fillStyle="#460000";g.fillRect(x,y,4,4);
    }
  }
  const map=new T.CanvasTexture(pcb);map.anisotropy=8;
  const clock={value:0};
  const plane=new T.Mesh(new T.PlaneGeometry(24.58,24.58),new T.ShaderMaterial({
    uniforms:{map:{value:map},clock},
    vertexShader:`varying vec2 coord;void main(){coord=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform sampler2D map;uniform float clock;varying vec2 coord;
    void main(){
      vec2 p=(coord-.5)*24.58;
      vec3 mask=texture2D(map,coord).rgb;
      float d=max(abs(p.x),abs(p.y));
      float s=min(abs(p.x),abs(p.y));
      float phase=d-10.3+clock*36.+.62*sin(41.*s);
      float packet=exp(-abs(phase)*1.4)+.65*exp(-abs(phase-3.)*.8);
      float power=smoothstep(.14,.36,clock);
      vec3 color=vec3(.66,.75,.84)*mask.r*(.34+.52*exp(-abs(p.x+.42*p.y)));
      color+=vec3(.57,1.,.10)*(mask.b*(.14+.63*power+packet*2.)+.06*packet+.15*exp(-abs(d-2.)*1.95)*power);
      gl_FragColor=vec4(color,1.);
    }`
  }));
  plane.rotation.x=-Math.PI/2;board.add(plane);
  const target=new T.WebGLRenderTarget(width,height,{samples:4,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,depthTexture:new T.DepthTexture(width,height)});
  const screen=new T.Scene(),flat=new T.OrthographicCamera(-1,1,1,-1,0,2);
  const focus={value:5};
  screen.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms:{image:{value:target.texture},depth:{value:target.depthTexture},clock,focus},
    vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`varying vec2 v;uniform sampler2D image,depth;uniform float clock,focus;
    void main(){
      float z=texture2D(depth,v).x;
      float depthV=6./(75.-z*74.92);
      vec4 source=textureLod(image,v,0.);
      float board=smoothstep(.92,1.,source.a);
      float coc=clamp(abs(1.-focus/depthV)*3.4-.78,0.,3.2);
      vec3 rgb=mix(source.rgb,textureLod(image,v,coc).rgb,board);
      vec3 haze=textureLod(image,v,3.6).rgb*.35+textureLod(image,v,5.1).rgb*.65;
      rgb+=haze*vec3(.22,.45,.16)*max(0.,haze.g-haze.b)*mix(.38,1.6,board);
      rgb*=1.-.74*dot(v-.5,v-.5);
      rgb=mix(rgb,vec3(.026,.033,.031),smoothstep(8.,26.,depthV)*.95*board);
      gl_FragColor=vec4(rgb,1.);
    }`
  })));
  const smooth=(t,a,b)=>T.MathUtils.smootherstep(t,a,b);
  return t=>{
    clock.value=t;
    const rise=smooth(t,.14,.71),release=smooth(t,.5,.96);
    const angle=-.27+.93*rise+.16*release;
    const pitch=.235+.485*rise+.25*release;
    const dist=10.5-5.27*smooth(t,-.09,.43)+1.24*smooth(t,.39,.57)+2.45*release;
    const altitude=.38+1.65*smooth(t,.27,.72);
    const aim=3.7*(1-smooth(t,-.13,.42));
    const center=new T.Vector3(0,altitude,aim);
    camera.position.set(Math.sin(angle)*Math.cos(pitch),Math.sin(pitch),Math.cos(angle)*Math.cos(pitch)).multiplyScalar(dist).add(center);
    camera.lookAt(center);camera.rotateZ(.13*(1-rise)-.064*release);
    chip.power.value=.05+smooth(t,.18,.34)+.28*Math.exp(-Math.abs(t-.33)*34);
    chip.group.position.y=altitude-.38;
    chip.expand(smooth(t,.32,.56)*(1-smooth(t,.59,.76))*.74);
    board.position.y=-smooth(t,.6,.91)*21;
    focus.value=dist+aim*Math.cos(angle)*Math.cos(pitch);
    renderer.setRenderTarget(target);renderer.render(scene,camera);
    renderer.setRenderTarget(null);renderer.render(screen,flat);
    return renderer.domElement.toDataURL("image/jpeg",1).split(",")[1];
  };
}
