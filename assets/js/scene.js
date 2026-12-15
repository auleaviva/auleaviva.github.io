/* ================================================================
   AULEA VIVA · auleaviva.com
   Una marca de Grupo Empresarial Guerrero Herrera S.A.S.
   Diseño y desarrollo: Grupo Empresarial Guerrero Herrera (GEGH).

   Escena 3D: 200 fichas, cada una un aula. Empiezan a la deriva como un mar,
   pasan por la auditoría (cada ficha toma su color de semáforo con su icono:
   ✓ verde, ▲ amarillo, ✖ rojo) y se ordenan en una formación por capítulo.
   Al final el mar vuelve, en calma y en verde.
   Three.js r160 y sus complementos van en un solo archivo local.
================================================================= */
import * as THREE from './three.r160.min.js';
const { RoundedBoxGeometry, EffectComposer, RenderPass, GTAOPass, UnrealBloomPass, ShaderPass, OutputPass } = THREE;

const st = window.__av;
const canvas = document.getElementById('gl');
const N = 200, FLOOR = -3.3, FOV = 33;
const V = (x,y,z)=>new THREE.Vector3(x,y,z), X = V(1,0,0), Y = V(0,1,0), Z = V(0,0,1);
const Q = (ax,a)=>new THREE.Quaternion().setFromAxisAngle(ax,a);
const UP = Q(X,-Math.PI/2);            /* ficha acostada, con la cara hacia arriba */
const HID = ()=>V(.001,.001,.001);     /* ficha que no se usa en una formación */
const rad = THREE.MathUtils.degToRad, lerp = THREE.MathUtils.lerp;
const clamp01 = x=>Math.min(Math.max(x,0),1), sm = x=>x*x*(3-2*x), ss = (a,b,x)=>sm(clamp01((x-a)/(b-a)));
const ease = x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
function rng(seed){let s=seed>>>0;return()=>(s=(s*1664525+1013904223)>>>0)/4294967296}

/* ---------- formaciones: 200 huecos. c = estado: 0 sin auditar, 1 verde, 2 amarillo, 3 rojo, 4 clara ---------- */
const slot=(p,s,q,c,ns)=>({p,s,q:q||new THREE.Quaternion(),c:c||0,m:1,ns:ns?1:0}); /* ns: ficha angosta, sin icono */

/* mar: 25 x 8 fichas que suben y bajan; por él pasa la auditoría como una ola */
const seaRes=(()=>{const r=rng(9);return[...Array(N)].map(()=>{const x=r();return x<.8?1:x<.93?2:3})})();
function seaAt(n,t,o,calm){
  const c=n%25,r=(n/25)|0,x=(c-12)*.64,z=(r-3.5)*.76;
  const a1=x*.5+t*.7+r*.35,a2=z*1.1-t*.9+c*.21,A=calm?.16:.42,B=calm?.08:.2;
  o.p.set(x,FLOOR+1.3+A*Math.sin(a1)+B*Math.sin(a2),z);
  o.q.setFromAxisAngle(Z,Math.atan(A*.5*Math.cos(a1))*.9).multiply(UP);
  o.s.set(.54,.54,.1);o.ns=0;
  if(calm){o.c=1;o.m=1}
  else{const ph=((t*.9-c*.24-r*.07)%13+13)%13;o.c=seaRes[n];o.m=ss(0,.7,ph)*(1-ss(3.4,4.6,ph))}
}
const dyn=(calm)=>{const f=[...Array(N)].map((_,n)=>{const o=slot(V(0,0,0),V(1,1,1));seaAt(n,0,o,calm);return o});f.wave=(n,t,o)=>seaAt(n,t,o,calm);return f};

/* el puntaje: un aro de 100 fichas (94 en verde, 4 en amarillo, 2 en rojo) y los cuatro criterios adentro */
function gauge(){
  const out=[],R=3.05,d=Math.PI*2/100,cy=.35,rows=[1,1,2,1];
  for(let i=0;i<100;i++){const th=Math.PI/2-(i+.5)*d;out.push(slot(V(R*Math.cos(th),cy+R*Math.sin(th),0),V(R*d*.84,.64,.12),Q(Z,th-Math.PI/2),i<94?1:i<98?2:3,1))}
  for(let r=0;r<4;r++)for(let j=0;j<25;j++)out.push(slot(V((j-12)*.158,cy+.96-r*.64,0),V(.132,.4,.1),null,rows[r],1));
  return out;
}
/* seguimiento: una fila por docente, una columna por semana; dos docentes necesitan atención */
function matrix(){
  const out=[],r=rng(31);
  for(let row=0;row<10;row++)for(let c=0;c<20;c++){
    const risk=row===2||row===6,x=r(),cst=risk?(x<.35?1:x<.75?2:3):(x<.84?1:x<.96?2:3),px=(c-9.5)*.47;
    out.push(slot(V(px,(4.5-row)*.47-.75,px*px*.045-.8),V(.42,.42,.1),Q(Y,-px*.09),cst));
  }
  return out;
}
/* auditoría: el semáforo */
function lights(){
  const out=[],cs=[3,2,1],ys=[3.9,1.15,-1.6];
  for(let d=0;d<3;d++){
    const add=(x,y)=>out.push(slot(V(x,ys[d]+y,0),V(.27,.27,.12),null,cs[d]));
    add(0,0);for(let j=1;j<=4;j++)for(let i=0;i<6*j;i++){const th=i/(6*j)*Math.PI*2+j*.26;add(j*.31*Math.cos(th),j*.31*Math.sin(th))}
  }
  while(out.length<N)out.push(slot(V(0,ys[1],-.4),HID(),null,0));
  return out;
}
/* capacitación: las gradas de un aula */
function theater(){
  const out=[],r=rng(41),cnt=[28,34,40,46,52],arc=rad(206);
  for(let k=0;k<5;k++){const R=2.1+.74*k,d=arc/cnt[k];
    for(let i=0;i<cnt[k];i++){const th=rad(-13)+(i+.5)*d,x=r();
      out.push(slot(V(R*Math.cos(th),FLOOR+.24+.4*k,-R*Math.sin(th)+1.3),V(.56,R*d*.86,.13),Q(Y,th).multiply(UP),x<.58?1:x<.8?2:0))}}
  return out;
}
/* docentes de apoyo: columnas claras (el equipo que llega) entre las de tu planta */
function colonnade(){
  const out=[];
  for(let k=0;k<8;k++){const th=k/8*Math.PI*2+.39,x=2.85*Math.cos(th),z=2.85*Math.sin(th)*.8;
    for(let l=0;l<25;l++)out.push(slot(V(x,FLOOR+.2+l*.19,z),V(.66,.66,.115),Q(Y,-th).multiply(UP),k%2?4:(l>21?1:0)))}
  return out;
}
/* contenidos: una escalera de páginas */
function stair(){
  const out=[];
  for(let i=0;i<100;i++){const th=i*.19,y=FLOOR+.35+i*.058;
    for(let j=0;j<2;j++){const R=1.25+j*.98;out.push(slot(V(R*Math.cos(th),y,R*Math.sin(th)),V(.92,.44,.085),Q(Y,-th).multiply(UP),j?4:(i%9===4?1:0)))}}
  return out;
}
/* plataforma: ocho pisos en orden, todo en verde */
function building(){
  const out=[];
  for(let l=0;l<8;l++)for(let ix=0;ix<5;ix++)for(let iz=0;iz<5;iz++)out.push(slot(V((ix-2)*.68,FLOOR+.3+l*.66,(iz-2)*.68),V(.6,.6,.1),UP.clone(),1));
  return out;
}
/* método: cuatro pasos; del aula sin revisar al aula en verde */
function steps(){
  const out=[],r=rng(61);
  for(let k=0;k<4;k++)for(let ix=0;ix<5;ix++)for(let iz=0;iz<10;iz++){const x=r(),c=k===0?0:k===1?(x<.5?1:x<.8?2:3):k===2?(x<.72?1:2):1;
    out.push(slot(V((k-1.5)*2.55+(ix-2)*.47,FLOOR+.25+k*.9,(iz-4.5)*.47),V(.42,.42,.1),UP.clone(),c))}
  return out;
}
/* informe de muestra: seis criterios, cada uno con su resultado al final de la fila */
function report(){
  const out=[],L=[24,19,21,17,18,25],C=[1,1,3,2,1,2];
  for(let j=0;j<20;j++)out.push(slot(V(-3.3+j*.2,2.62,0),V(.17,.46,.1),null,0,1));
  for(let r=0;r<6;r++){const y=1.75-r*.72;
    for(let j=0;j<26;j++)out.push(slot(V(-3.3+j*.2,y,0),j<L[r]?V(.17,.34,.09):HID(),null,0,1));
    for(let j=0;j<4;j++)out.push(slot(V(2.25+j*.4,y,.08),V(.36,.36,.12),null,C[r]))}
  return out;
}
const F=[dyn(false),gauge(),matrix(),lights(),theater(),colonnade(),stair(),building(),steps(),report(),dyn(true)];

/* qué ficha ocupa qué hueco en cada formación */
const perm=F.map((_,k)=>{
  const a=[...Array(N).keys()];
  if(k===0)return a;
  const r=rng(100+k);for(let i=N-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
  return a;
});
const rr=rng(3),seed=[...Array(N)].map(()=>({d:rr(),lift:.5+rr(),sx:rr()-.5,sz:rr()-.5,dir:rr()<.5?-1:1,ax:V(rr()-.5,rr()-.5,rr()-.5).normalize(),ph:rr()*6.28,
  dp:V((rr()-.5)*17,FLOOR+.8+rr()*6.5,(rr()-.5)*9),dq:new THREE.Quaternion().setFromEuler(new THREE.Euler(rr()*6.28,rr()*6.28,rr()*6.28))}));

/* ---------- dirección por capítulo ---------- */
const C=h=>new THREE.Color(h);
const STC=[null,C('#22A565'),C('#E9A60C'),C('#E4533F')];
const abyss=o=>Object.assign({bg:C('#04252B'),neu:C('#2B8C96'),lite:C('#EEF6F4'),hemi:.62,key:3,rim:C('#9BDCE2'),rimI:1.7,pool:.12,sh:.5,bloom:.34,glow:.5,ao:1,dust:C('#9BDCE2'),sc:1,ox:.16,fog:.019},o);
const tide=o=>Object.assign({bg:C('#0B4D56'),neu:C('#062F36'),lite:C('#F4FAF8'),hemi:1.05,key:3,rim:C('#C9F1F4'),rimI:1,pool:.16,sh:.42,bloom:.16,glow:.22,ao:.85,dust:C('#C9F1F4'),sc:1,ox:.16,fog:.015},o);
const foam=o=>Object.assign({bg:C('#E8F2F0'),neu:C('#0E5A63'),lite:C('#FFFFFF'),hemi:1.0,key:2.8,rim:C('#ffffff'),rimI:.5,pool:.5,sh:.26,bloom:0,glow:0,ao:.6,dust:C('#0B4D56'),sc:1,ox:.16,fog:.004},o);
const P=[
  abyss({cam:[0,4.2,20],tgt:[0,-1.9,0],rot:.42,ox:.1}),
  foam({cam:[0,.6,22],tgt:[0,.2,0],rot:-.32}),
  abyss({cam:[0,.4,24.5],tgt:[0,-.7,0],rot:-.36}),
  tide({cam:[0,1.2,22],tgt:[0,.35,0],rot:.42,sc:.8}),
  foam({cam:[0,6.2,20],tgt:[0,-3,-.3],rot:.25,sc:.82}),
  abyss({cam:[0,3.2,22],tgt:[0,-1.1,0],rot:.3}),
  tide({cam:[0,2.2,23],tgt:[0,-.3,0],rot:-.4}),
  foam({cam:[0,3.4,22],tgt:[0,-.9,0],rot:.62}),
  abyss({cam:[0,4.6,25.5],tgt:[0,-1.5,0],rot:-.5}),
  foam({cam:[0,.5,23],tgt:[0,.2,0],rot:-.34}),
  tide({cam:[0,4.6,21],tgt:[0,-1.9,0],rot:.3}),
];

function init(){
  let renderer;
  try{renderer=new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'})}catch(e){return}
  renderer.toneMapping=THREE.NoToneMapping;
  renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;

  const scene=new THREE.Scene(); scene.background=C('#04252B'); scene.fog=new THREE.FogExp2('#04252B',.019);
  const camera=new THREE.PerspectiveCamera(FOV,1,.1,220);

  const hemi=new THREE.HemisphereLight('#ffffff','#04252B',.6); scene.add(hemi);
  const key=new THREE.DirectionalLight('#fff8ee',3); key.position.set(7,11,8); key.castShadow=true;
  const big=window.innerWidth>=900; key.shadow.mapSize.set(big?4096:2048,big?4096:2048);
  const sc=key.shadow.camera; sc.left=-13;sc.right=13;sc.top=13;sc.bottom=-13;sc.near=1;sc.far=45; key.shadow.bias=-.0003; key.shadow.normalBias=.022;
  scene.add(key);
  const rim=new THREE.DirectionalLight('#9BDCE2',1.7); rim.position.set(-8,3,-9); scene.add(rim);

  /* iconos del semáforo: van dibujados en la cara de cada ficha, para que el estado nunca dependa solo del color */
  const ac=document.createElement('canvas'); ac.width=384; ac.height=128; const ag=ac.getContext('2d');
  ag.strokeStyle='#fff'; ag.fillStyle='#fff'; ag.lineWidth=17; ag.lineCap='round'; ag.lineJoin='round';
  ag.beginPath(); ag.moveTo(31,67); ag.lineTo(55,91); ag.lineTo(98,41); ag.stroke();
  ag.beginPath(); ag.moveTo(192,31); ag.lineTo(229,96); ag.lineTo(155,96); ag.closePath(); ag.fill(); ag.lineWidth=7; ag.stroke();
  ag.lineWidth=17; ag.beginPath(); ag.moveTo(294,38); ag.lineTo(346,90); ag.moveTo(346,38); ag.lineTo(294,90); ag.stroke();
  const atlas=new THREE.CanvasTexture(ac); atlas.anisotropy=4;

  const geo=new RoundedBoxGeometry(1,1,1,3,.07);
  const symArr=new Float32Array(N*3), symAttr=new THREE.InstancedBufferAttribute(symArr,3); symAttr.setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('aSym',symAttr);
  const mat=new THREE.MeshStandardMaterial({roughness:.58,metalness:0});
  const uni={uAtlas:{value:atlas},uGlow:{value:0}};
  mat.onBeforeCompile=sh=>{
    sh.uniforms.uAtlas=uni.uAtlas; sh.uniforms.uGlow=uni.uGlow;
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 aSym;\nvarying vec3 vSym;\nvarying vec3 vLocal;')
      .replace('#include <begin_vertex>','#include <begin_vertex>\nvLocal=position;vSym=aSym;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vSym;\nvarying vec3 vLocal;\nuniform sampler2D uAtlas;\nuniform float uGlow;')
      .replace('#include <color_fragment>','#include <color_fragment>\nif(vSym.y>0.003&&vLocal.z>0.42){vec2 uvS=clamp(vLocal.xy+0.5,0.0,1.0);float sa=texture2D(uAtlas,vec2((uvS.x+vSym.x-1.0)/3.0,uvS.y)).a;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.0),sa*vSym.y*0.94);}')
      .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*vSym.z*uGlow;');
  };
  const mesh=new THREE.InstancedMesh(geo,mat,N);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); mesh.castShadow=true; mesh.receiveShadow=true; mesh.frustumCulled=false;
  const col=new THREE.Color(), colA=new THREE.Color(), colB=new THREE.Color(), neu=new THREE.Color(), lite=new THREE.Color();
  for(let i=0;i<N;i++)mesh.setColorAt(i,col.set('#2B8C96'));
  mesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
  const rig=new THREE.Group(); rig.add(mesh); scene.add(rig);

  /* suelo sin horizonte: del color del fondo, solo recibe sombra y un charco de luz */
  const gc=document.createElement('canvas'); gc.width=gc.height=256; const g=gc.getContext('2d');
  const gr=g.createRadialGradient(128,128,0,128,128,128); gr.addColorStop(0,'rgba(255,255,255,1)'); gr.addColorStop(.35,'rgba(255,255,255,.42)'); gr.addColorStop(1,'rgba(255,255,255,0)');
  g.fillStyle=gr; g.fillRect(0,0,256,256);
  const pool=new THREE.Mesh(new THREE.PlaneGeometry(46,46),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(gc),transparent:true,opacity:.1,depthWrite:false,fog:false}));
  pool.rotation.x=-Math.PI/2; pool.position.y=FLOOR; scene.add(pool);
  const shadow=new THREE.Mesh(new THREE.PlaneGeometry(120,120),new THREE.ShadowMaterial({opacity:.5,depthWrite:false}));
  shadow.rotation.x=-Math.PI/2; shadow.position.y=FLOOR+.004; shadow.receiveShadow=true; scene.add(shadow);

  const dr=rng(55),dn=260,dp=new Float32Array(dn*3);
  for(let i=0;i<dn;i++){dp[i*3]=(dr()-.5)*38;dp[i*3+1]=FLOOR+dr()*14;dp[i*3+2]=(dr()-.5)*30}
  const dgeo=new THREE.BufferGeometry(); dgeo.setAttribute('position',new THREE.BufferAttribute(dp,3));
  const dust=new THREE.Points(dgeo,new THREE.PointsMaterial({size:.05,transparent:true,opacity:.45,depthWrite:false,color:'#9BDCE2'})); scene.add(dust);

  /* posproceso: oclusión ambiental, brillo suave, viñeta y grano */
  const rt=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:4});
  const composer=new EffectComposer(renderer,rt);
  composer.addPass(new RenderPass(scene,camera));
  let gtao=null;
  try{gtao=new GTAOPass(scene,camera,4,4,undefined,{radius:.6,distanceExponent:1.3,thickness:1.4,scale:1.2,samples:12,screenSpaceRadius:false});composer.addPass(gtao)}catch(e){gtao=null}
  const bloom=new UnrealBloomPass(new THREE.Vector2(4,4),.3,.55,1); composer.addPass(bloom);
  const fx=new ShaderPass({
    uniforms:{tDiffuse:{value:null},uTime:{value:0},uGrain:{value:.018},uVig:{value:.2}},
    vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader:`uniform sampler2D tDiffuse;uniform float uTime,uGrain,uVig;varying vec2 vUv;
      float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
      void main(){vec2 c=vUv-.5;float d=dot(c,c);vec3 col=texture2D(tDiffuse,vUv).rgb;
        col*=1.-uVig*smoothstep(.08,.6,d);
        col+=(hash(vUv*vec2(1733.,977.)+fract(uTime)*91.)-.5)*uGrain*(.35+col);
        gl_FragColor=vec4(max(col,0.),1.);}`
  });
  composer.addPass(fx); composer.addPass(new OutputPass());

  /* niveles de calidad: baja solo si el equipo no sostiene los cuadros */
  let W=1,H=1,distMul=1,narrow=false,tier=0;
  function resize(){
    W=window.innerWidth;H=window.innerHeight; narrow=!st.sticky;
    const cap=tier===0?1.75:tier===1?1.25:1, dpr=Math.min(window.devicePixelRatio||1,cap);
    renderer.setPixelRatio(dpr); renderer.setSize(W,H,false); composer.setPixelRatio(dpr); composer.setSize(W,H);
    if(gtao)gtao.enabled=tier===0&&!narrow;
    camera.aspect=W/H;
    distMul=narrow?1+Math.max(0,1.15-camera.aspect)*1.5:camera.aspect<1.75?1+(1.75-camera.aspect)*.55:1;
  }
  window.addEventListener('resize',resize); resize();

  /* puntero: paralaje, apartar fichas y arrastrar para girar */
  const mouse={x:0,y:0,sx:0,sy:0,on:0,k:0};
  const fine=window.matchMedia('(pointer:fine)').matches;
  let drag=null,rotU=0;
  window.addEventListener('pointermove',e=>{
    mouse.x=e.clientX/W-.5;mouse.y=e.clientY/H-.5;mouse.on=1;
    if(drag!==null){rotU+=(e.clientX-drag)*.0065;drag=e.clientX}
  },{passive:true});
  document.documentElement.addEventListener('pointerleave',()=>{mouse.on=0});
  window.addEventListener('pointerdown',e=>{
    if(e.pointerType!=='mouse'||e.button!==0||st.reduce)return;
    if(e.target.closest&&e.target.closest('a,button,input,label,.copy,.top,.idx,.ctl,.ftr,#gate'))return;
    drag=e.clientX;document.documentElement.classList.add('dragging');
  });
  const endDrag=()=>{drag=null;document.documentElement.classList.remove('dragging')};
  window.addEventListener('pointerup',endDrag);window.addEventListener('pointercancel',endDrag);window.addEventListener('blur',endDrag);

  /* ---------- cuadro ---------- */
  const a={p:V(0,0,0),s:V(1,1,1),q:new THREE.Quaternion(),c:0,m:1,ns:0},b={p:V(0,0,0),s:V(1,1,1),q:new THREE.Quaternion(),c:0,m:1,ns:0};
  const p=V(0,0,0),s=V(1,1,1),q=new THREE.Quaternion(),q2=new THREE.Quaternion(),M=new THREE.Matrix4(),inv=new THREE.Matrix4();
  const camP=V(0,0,0),camT=V(0,0,0),ro=V(0,0,0),rd=V(0,0,0),ndc=new THREE.Vector2(),ray=new THREE.Raycaster();
  function read(k,n,t,o){const f=F[k];if(f.wave){f.wave(n,t,o);return}const h=f[n];o.p.copy(h.p);o.s.copy(h.s);o.q.copy(h.q);o.c=h.c;o.m=1;o.ns=h.ns}
  function tint(o,out){if(o.c===0)out.copy(neu);else if(o.c===4)out.copy(lite);else out.copy(neu).lerp(STC[o.c],o.m)}

  function draw(sv,t,adrift){
    const k=Math.min(Math.floor(sv),F.length-2),f=clamp01(sv-k),f2=clamp01((f-.04)/.92);
    const A=P[k],B=P[k+1],e=sm(f),pulse=Math.sin(Math.PI*f);

    const scl=lerp(A.sc,B.sc,e); rig.scale.setScalar(scl); rig.position.y=FLOOR*(1-scl);
    rig.rotation.y=lerp(A.rot,B.rot,e)+Math.sin(t*.2)*.09+rotU;
    camP.set(lerp(A.cam[0],B.cam[0],e),lerp(A.cam[1],B.cam[1],e),(lerp(A.cam[2],B.cam[2],e)+pulse*2.2)*distMul);
    camT.set(lerp(A.tgt[0],B.tgt[0],e),lerp(A.tgt[1],B.tgt[1],e),lerp(A.tgt[2],B.tgt[2],e));
    camP.x+=mouse.sx*1.4; camP.y+=-mouse.sy*.8;
    camera.position.copy(camP); camera.lookAt(camT);
    /* en pantallas anchas la escena queda a la derecha del texto; en teléfonos, arriba */
    const ox=narrow?0:lerp(A.ox,B.ox,e)*Math.min(1,camera.aspect/1.6), oy=narrow?.2:.02;
    camera.setViewOffset(W,H,-ox*W,oy*H,W,H);
    camera.updateMatrixWorld(); rig.updateMatrixWorld();

    neu.lerpColors(A.neu,B.neu,e); lite.lerpColors(A.lite,B.lite,e);
    const repel=fine&&!narrow&&!st.reduce&&drag===null?mouse.k:0, R=1.6/scl;
    if(repel>.01){ndc.set(mouse.sx*2,-mouse.sy*2);ray.setFromCamera(ndc,camera);inv.copy(rig.matrixWorld).invert();ro.copy(ray.ray.origin).applyMatrix4(inv);rd.copy(ray.ray.direction).transformDirection(inv)}

    for(let i=0;i<N;i++){
      const sd=seed[i],na=perm[k][i],nb=perm[k+1][i];
      read(k,na,t,a); read(k+1,nb,t,b);
      const delay=.6*(nb/N)+.4*sd.d;
      const u=ease(clamp01((f2-delay*.42)/.58)),lift=Math.sin(Math.PI*u);
      p.lerpVectors(a.p,b.p,u); p.y+=lift*sd.lift*1.3; p.x+=lift*sd.sx*1.4; p.z+=lift*sd.sz*2;
      /* al cambiar de formación cada ficha da una vuelta completa: se voltea, y por detrás cambia de estado */
      q.slerpQuaternions(a.q,b.q,u); if(u>.001&&u<.999){q2.setFromAxisAngle(X,u*Math.PI*2*sd.dir);q.multiply(q2)}
      s.lerpVectors(a.s,b.s,u);
      let ma=a.m,mb=b.m;
      if(adrift>.001){ /* antes de entrar, las fichas flotan sueltas y sin auditar */
        const w=adrift*(1-clamp01(sv));
        p.lerp(sd.dp,w); q.slerp(sd.dq,w); ma*=1-w; mb*=1-w;
        p.y+=Math.sin(t*.5+sd.ph)*.25*w; q2.setFromAxisAngle(sd.ax,t*.25*w); q.multiply(q2);
      }
      if(repel>.01){
        const vx=p.x-ro.x,vy=p.y-ro.y,vz=p.z-ro.z,tt=vx*rd.x+vy*rd.y+vz*rd.z;
        const dx=vx-rd.x*tt,dy=vy-rd.y*tt,dz=vz-rd.z*tt,dist=Math.sqrt(dx*dx+dy*dy+dz*dz);
        if(dist<R){const kk=1-dist/R,push=kk*kk*.7*repel/(dist+1e-4);p.x+=dx*push;p.y+=dy*push;p.z+=dz*push}
      }
      if(p.y<FLOOR+.1)p.y=FLOOR+.1;
      M.compose(p,q,s); mesh.setMatrixAt(i,M);
      const am=a.m,bm=b.m; a.m=ma; b.m=mb; tint(a,colA); tint(b,colB); a.m=am; b.m=bm;
      mesh.setColorAt(i,col.copy(colA).lerp(colB,u));
      const first=u<.5,o=first?a:b,on=o.c>=1&&o.c<=3?(first?ma*(1-ss(.3,.5,u)):mb*ss(.5,.7,u)):0;
      symArr[i*3]=o.c; symArr[i*3+1]=o.ns?0:on; symArr[i*3+2]=on;
    }
    mesh.instanceMatrix.needsUpdate=true; mesh.instanceColor.needsUpdate=true; symAttr.needsUpdate=true;

    scene.background.lerpColors(A.bg,B.bg,e); scene.fog.color.copy(scene.background); scene.fog.density=lerp(A.fog,B.fog,e)/distMul; hemi.groundColor.copy(scene.background);
    const lum=scene.background.r*.2126+scene.background.g*.7152+scene.background.b*.0722, darkness=1-Math.min(lum/.2,1);
    uni.uGlow.value=lerp(A.glow,B.glow,e)+pulse*.25*darkness;
    bloom.strength=lerp(A.bloom,B.bloom,e)+pulse*.12*darkness;
    if(gtao)gtao.blendIntensity=lerp(A.ao,B.ao,e);
    hemi.intensity=lerp(A.hemi,B.hemi,e); key.intensity=lerp(A.key,B.key,e);
    rim.color.lerpColors(A.rim,B.rim,e); rim.intensity=lerp(A.rimI,B.rimI,e);
    pool.material.opacity=lerp(A.pool,B.pool,e); pool.material.color.copy(rim.color); shadow.material.opacity=lerp(A.sh,B.sh,e);
    dust.material.color.lerpColors(A.dust,B.dust,e); dust.rotation.y=t*.012;
    fx.uniforms.uTime.value=t; fx.uniforms.uVig.value=lerp(.3,.1,Math.min(lum/.5,1));
    composer.render();
  }

  /* el reloj de la escena solo avanza si el movimiento no está en pausa */
  let intro=(!st.reduce&&st.target<.02)?0:1;
  let cur=st.target,last=performance.now(),clock=0,acc=0,frames=0;
  function loop(now){
    const raw=(now-last)/1000,dt=Math.min(raw,.05); last=now;
    if(!st.paused)clock+=dt;
    if(intro<1){if(st.entered)intro=Math.min(1,intro+dt/2.4);if(st.target>.06)intro=1}
    cur=st.reduce?st.target:cur+(st.target-cur)*(1-Math.exp(-dt*5.5));
    mouse.sx+=(mouse.x-mouse.sx)*.06; mouse.sy+=(mouse.y-mouse.sy)*.06; mouse.k+=(mouse.on-mouse.k)*.06;
    if(drag===null)rotU*=Math.exp(-dt*1.4);
    draw(cur,clock,1-ease(intro));
    if(raw<.25){acc+=raw;frames++;if(frames>=90){if(acc/frames>.027&&tier<2){tier++;resize()}acc=0;frames=0}}
    requestAnimationFrame(loop);
  }

  /* modo de prueba: con window.__AV_MANUAL no arranca el bucle y se dibuja a mano con __av.draw */
  st.draw=draw; st.resize=resize;
  draw(window.__AV_MANUAL?st.target:cur,0,window.__AV_MANUAL?0:1-ease(intro));
  document.documentElement.classList.add('gl');
  if(!window.__AV_MANUAL)requestAnimationFrame(loop);
}
init();
