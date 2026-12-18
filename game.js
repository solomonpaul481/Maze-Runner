import * as THREE from 'three';
/* AKSHAY – THE NIGHTMARE MAZE */
const $=i=>document.getElementById(i),R=Math.random,rr=(a,b)=>a+R()*(b-a),cl=(v,a,b)=>Math.max(a,Math.min(b,v));
const T=4,D4=[[1,0],[-1,0],[0,1],[0,-1]];
const STAGES=[
 {name:'The Haunted Entrance',n:7,keys:1,sp:[15,24],w:[.85,.15]},
 {name:"The Witch's Territory",n:9,keys:2,sp:[12,20],w:[.6,.3]},
 {name:"Jatin's Hunting Ground",n:11,keys:2,sp:[10,17],w:[.3,.55]},
 {name:'The Darkest Labyrinth',n:13,keys:3,sp:[8,14],w:[.3,.4]},
 {name:'The Final Escape',n:15,keys:3,sp:[6,11],w:[.2,.4]}];
const FACES={
 akshay:{src:'assets/akshay.jpg',crop:[120,300,620,780],tint:null},
 akhil:{src:'assets/akhil.jpg',crop:[20,170,450,440],tint:'rgba(130,40,220,.28)'},
 jatin:{src:'assets/jatin.jpg',crop:[130,330,520,600],tint:'rgba(200,10,10,.28)'}};
const LONG={akhil:'AKHIL (THE WITCH)',jatin:'JATIN (THE MAIN VILLAIN)'};
const touch='ontouchstart' in window||navigator.maxTouchPoints>0;
let coarse=window.matchMedia?.('(pointer: coarse)').matches||false;
if(coarse)document.body.classList.add('touch');

/* ================= AUDIO (fully synthesized) ================= */
let AC,master,noiseBuf,droneG,tenG,windG,dist;
function initAudio(){
 try{
  if(AC){AC.resume();return}
  AC=new(window.AudioContext||window.webkitAudioContext)();
  const comp=AC.createDynamicsCompressor();comp.connect(AC.destination);
  master=AC.createGain();master.gain.value=.85;master.connect(comp);
  noiseBuf=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);
  const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  dist=AC.createWaveShaper();const c=new Float32Array(256);for(let i=0;i<256;i++){const x=i/128-1;c[i]=Math.tanh(x*4)}dist.curve=c;dist.connect(master);
  const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=240;lp.connect(master);
  droneG=AC.createGain();droneG.gain.value=.08;droneG.connect(lp);
  [55,55.8,82.4].forEach((f,i)=>{const o=AC.createOscillator();o.type=i<2?'sawtooth':'sine';o.frequency.value=f;o.connect(droneG);o.start()});
  const lp2=AC.createBiquadFilter();lp2.type='lowpass';lp2.frequency.value=900;lp2.connect(master);
  tenG=AC.createGain();tenG.gain.value=0;tenG.connect(lp2);
  [233,246.9,349].forEach(f=>{const o=AC.createOscillator();o.type='sawtooth';o.frequency.value=f;o.connect(tenG);o.start()});
  const ws=AC.createBufferSource();ws.buffer=noiseBuf;ws.loop=true;
  const bp=AC.createBiquadFilter();bp.type='bandpass';bp.frequency.value=450;bp.Q.value=.7;
  windG=AC.createGain();windG.gain.value=.06;ws.connect(bp);bp.connect(windG);windG.connect(master);ws.start();
  const lfo=AC.createOscillator();lfo.frequency.value=.11;const lg=AC.createGain();lg.gain.value=.045;lfo.connect(lg);lg.connect(windG.gain);lfo.start();
 }catch(e){AC=null}
}
function tone(f,f2,d,type='sine',v=.3,t0=0,dest){
 if(!AC)return;const t=AC.currentTime+t0,o=AC.createOscillator(),g=AC.createGain();
 o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(f2,1),t+d);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+d);
 o.connect(g);g.connect(dest||master);o.start(t);o.stop(t+d+.05)}
function nz(d,v,ft,f1,f2,t0=0,Q=1,dest){
 if(!AC)return;const t=AC.currentTime+t0,s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();
 s.buffer=noiseBuf;f.type=ft;f.Q.value=Q;f.frequency.setValueAtTime(f1,t);f.frequency.exponentialRampToValueAtTime(Math.max(f2,20),t+d);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+Math.min(.05,d/3));g.gain.exponentialRampToValueAtTime(.001,t+d);
 s.connect(f);f.connect(g);g.connect(dest||master);s.start(t,R());s.stop(t+d+.05)}
const sfx={
 scream(big=1){tone(650,1900,1.3,'sawtooth',.9*big,0,dist);tone(1100,2500,1.2,'square',.5*big,.03,dist);tone(900,300,.9,'sawtooth',.5*big,.5,dist);
  nz(1.3,.8*big,'bandpass',1500,3500,0,2);tone(70,30,.9,'sine',1,0)},
 sting(){tone(180,60,.5,'sawtooth',.5,0,dist);nz(.5,.5,'highpass',2000,500);tone(2400,2000,.4,'sine',.2)},
 laugh(){for(let i=0;i<5;i++){tone(520+i*30,380+i*20,.18,'square',.22,i*.2,dist)}nz(1,.12,'bandpass',2000,1200,0,3)},
 growl(){tone(75,45,1.1,'sawtooth',.5,0,dist);nz(1,.25,'lowpass',400,120)},
 whisper(){nz(1.4,.22,'bandpass',2600,4200,0,5);nz(1.2,.15,'bandpass',3800,2200,.3,6)},
 vanish(p){nz(.9,.5,'highpass',5000,300);tone(p?900:120,p?150:40,.9,'sine',.4)},
 thunder(){nz(2.8,.9,'lowpass',700,50);tone(45,25,2,'sine',.6)},
 step(r){nz(.09,r?.35:.2,'lowpass',600,150)},
 key(){[880,1320,1760].forEach((f,i)=>tone(f,f*1.01,.35,'triangle',.25,i*.08))},
 beat(){tone(62,38,.13,'sine',.7);tone(55,36,.16,'sine',.55,.17)},
 shock(){tone(90,25,.7,'sawtooth',.7,0,dist);nz(.6,.6,'lowpass',900,60)},
 hide(){nz(.25,.25,'lowpass',900,300)},
 win(){[261,329,392,523,659,784,1046].forEach((f,i)=>tone(f,f,.9,'triangle',.28,i*.16));[130,196].forEach(f=>tone(f,f,3,'sine',.3,0))}
};

/* ================= RENDERER / SCENE ================= */
const scene=new THREE.Scene();
scene.fog=new THREE.FogExp2(0x07070d,.05);scene.background=scene.fog.color;
const cam=new THREE.PerspectiveCamera(70,1,.1,300);
const ren=new THREE.WebGLRenderer({antialias:false,powerPreference:'high-performance'});
ren.setPixelRatio(Math.min(devicePixelRatio,1.5));$('game').appendChild(ren.domElement);
function resize(){ren.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
addEventListener('resize',resize);resize();
const hemi=new THREE.HemisphereLight(0x5a5a9a,0x1a1018,.9);scene.add(hemi);
const moonL=new THREE.DirectionalLight(0x8899ff,.7);moonL.position.set(-30,60,-20);scene.add(moonL);
const spot=new THREE.SpotLight(0xfff0cc,150,40,.5,.6,1.4);scene.add(spot,spot.target);
const moon=new THREE.Mesh(new THREE.SphereGeometry(6,16,12),new THREE.MeshBasicMaterial({color:0xdde6ff,fog:false}));scene.add(moon);

function ctex(w,h,fn,rep){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep,rep)}return t}
const stoneT=ctex(128,128,(x,w,h)=>{x.fillStyle='#4e4f55';x.fillRect(0,0,w,h);
 for(let i=0;i<500;i++){const s=R()*60+30;x.fillStyle=`rgba(${s},${s},${s+8},.35)`;x.fillRect(R()*w,R()*h,R()*14+2,R()*10+2)}
 x.strokeStyle='#17171b';x.lineWidth=3;for(let y=0;y<=h;y+=32){x.beginPath();x.moveTo(0,y);x.lineTo(w,y);x.stroke();
  for(let xx=(y/32%2)*32;xx<w;xx+=64){x.beginPath();x.moveTo(xx,y);x.lineTo(xx,y+32);x.stroke()}}
 x.fillStyle='rgba(30,80,30,.3)';for(let i=0;i<22;i++)x.fillRect(R()*w,h-R()*34,R()*30,R()*34)});
const floorT=ctex(128,128,(x,w,h)=>{x.fillStyle='#2a2a2c';x.fillRect(0,0,w,h);
 for(let i=0;i<600;i++){const s=R()*40+15;x.fillStyle=`rgba(${s},${s},${s},.5)`;x.fillRect(R()*w,R()*h,R()*10+2,R()*10+2)}
 x.strokeStyle='#0c0c0e';x.lineWidth=2;for(let i=0;i<=w;i+=32){x.strokeRect(i,0,1,h);x.strokeRect(0,i,w,1)}},60);
const M=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.9,...o});
const wallMat=new THREE.MeshStandardMaterial({map:stoneT,roughness:.95});
const floor=new THREE.Mesh(new THREE.PlaneGeometry(480,480),new THREE.MeshStandardMaterial({map:floorT,roughness:1}));
floor.rotation.x=-Math.PI/2;scene.add(floor);
const glowT=ctex(64,64,(x,w,h)=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,w,h)});
function label(txt,col){const c=document.createElement('canvas');c.width=256;c.height=64;const x=c.getContext('2d');
 x.font='bold 42px Georgia';x.textAlign='center';x.fillStyle=col;x.shadowColor=col;x.shadowBlur=14;x.fillText(txt,128,46);
 const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthTest:false}));s.scale.set(2,.5,1);s.renderOrder=10;return s}

/* ================= CHARACTERS (3D models + photo faces) ================= */
function faceTex(k){
 const f=FACES[k],c=document.createElement('canvas');c.width=256;c.height=320;
 const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;
 const img=new Image();img.onload=()=>{
  const x=c.getContext('2d');x.clearRect(0,0,256,320);x.drawImage(img,...f.crop,0,0,256,320);
  if(f.tint){x.globalCompositeOperation='source-atop';x.fillStyle=f.tint;x.fillRect(0,0,256,320)}
  x.globalCompositeOperation='destination-in';x.save();x.translate(128,160);x.scale(1,1.25);
  const g=x.createRadialGradient(0,0,0,0,0,128);g.addColorStop(0,'#fff');g.addColorStop(.68,'#fff');g.addColorStop(1,'rgba(255,255,255,0)');
  x.fillStyle=g;x.fillRect(-128,-128,256,256);x.restore();x.globalCompositeOperation='source-over';tex.needsUpdate=true};
 img.src=f.src;return tex}
function makeChar(k){
 const g=new THREE.Group(),inner=new THREE.Group(),head=new THREE.Group();g.add(inner);
 const skin={akshay:0xb9835a,akhil:0xa8704c,jatin:0x7a4d32}[k],hair=M(0x0b0b0e);
 head.add(new THREE.Mesh(new THREE.SphereGeometry(.28,20,16),M(skin)));
 head.add(new THREE.Mesh(new THREE.SphereGeometry(.3,16,12,Math.PI/2+1,Math.PI*2-2),hair));
 head.add(new THREE.Mesh(new THREE.SphereGeometry(.3,16,8,0,Math.PI*2,0,.75),hair));
 const ft=faceTex(k);
 head.add(new THREE.Mesh(new THREE.SphereGeometry(.292,24,16,Math.PI/2-.65,1.3,Math.PI/2-.8,1.6),
  new THREE.MeshStandardMaterial({map:ft,emissiveMap:ft,emissive:0xffffff,emissiveIntensity:.5,transparent:true,roughness:.8})));
 const pv=(x,y,z)=>{const p=new THREE.Group();p.position.set(x,y,z);inner.add(p);return p};
 const bx=(w,h,d,m,y)=>{const e=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);e.position.y=y;return e};
 const arms=[],legs=[],eyes=[];let top=2.3,lab,col;
 if(k=='akshay'){
  const cl1=M(0x1c2540),jn=M(0x23242a);
  inner.add(bx(.52,.7,.3,cl1,1.05));inner.add(bx(.4,.1,.32,M(0xdddddd),1.42));
  for(const s of[-1,1]){const a=pv(s*.35,1.38,0);a.add(bx(.14,.62,.16,cl1,-.3));arms.push(a);
   const l=pv(s*.14,.72,0);l.add(bx(.2,.72,.22,jn,-.36));legs.push(l)}
  head.position.y=1.72;lab='AKSHAY';col='#8fd8ff';top=2.35;
 }else if(k=='akhil'){
  const rb=M(0x14041f,{emissive:0x1a0030});
  const robe=new THREE.Mesh(new THREE.CylinderGeometry(.22,.85,1.6,16),rb);robe.position.y=.8;inner.add(robe);
  const brim=new THREE.Mesh(new THREE.CylinderGeometry(.5,.5,.04,16),rb);brim.position.y=2.05;inner.add(brim);
  const hat=new THREE.Mesh(new THREE.ConeGeometry(.3,.75,12),rb);hat.position.set(0,2.42,-.04);hat.rotation.x=-.15;inner.add(hat);
  inner.add(Object.assign(bx(.5,1,.1,hair,1.35),{}));inner.children[inner.children.length-1].position.z=-.2;
  for(const s of[-1,1]){const a=pv(s*.3,1.5,0);a.add(bx(.1,.7,.1,rb,-.35));a.rotation.x=-1.1;arms.push(a)}
  head.position.y=1.78;lab='AKHIL';col='#c58bff';top=3;
 }else{
  const cm=M(0x120404,{emissive:0x200000});
  const cloak=new THREE.Mesh(new THREE.CylinderGeometry(.38,.65,1.6,16),cm);cloak.position.y=.8;inner.add(cloak);
  inner.add(bx(.95,.22,.42,cm,1.55));
  for(const s of[-1,1]){const sp=new THREE.Mesh(new THREE.ConeGeometry(.09,.4,6),M(0x300000));sp.position.set(s*.5,1.8,0);inner.add(sp);
   const a=pv(s*.55,1.5,0);a.add(bx(.16,.85,.16,cm,-.42));a.rotation.x=-1;arms.push(a)}
  head.position.y=1.88;lab='JATIN';col='#ff4040';top=2.6;
 }
 if(k!='akshay'){const ec=k=='akhil'?0xcc44ff:0xff1111;
  for(const s of[-1,1]){const m=new THREE.MeshBasicMaterial({color:ec});const e=new THREE.Mesh(new THREE.SphereGeometry(.024,8,6),m);e.position.set(s*.075,.06,.285);head.add(e);eyes.push(m)}
  const gl=new THREE.Sprite(new THREE.SpriteMaterial({map:glowT,color:ec,transparent:true,opacity:.5,blending:THREE.AdditiveBlending,depthWrite:false}));
  gl.scale.set(4,4.5,1);gl.position.y=1.3;inner.add(gl)}
 inner.add(head);const L=label(lab,col);L.position.y=top;g.add(L);
 g.scale.setScalar(k=='jatin'?1.15:k=='akhil'?1.05:1);
 scene.add(g);return{g,inner,head,arms,legs,eyes,k}}
const chars={akshay:makeChar('akshay'),akhil:makeChar('akhil'),jatin:makeChar('jatin')};
chars.akhil.g.visible=chars.jatin.g.visible=false;

/* ================= WORLD / MAZE ================= */
let mz,W,world,S,sIdx=0,opens=[],lockers=[],keysArr=[],statues=[],flick=[],symbols=[],bats=[],parts,portal,exitP,lights=[];
function genMaze(n){const w=2*n+1,g=Array.from({length:w},()=>Array(w).fill(1)),st=[[1,1]];g[1][1]=0;
 while(st.length){const[x,y]=st[st.length-1];
  const d=[[2,0],[-2,0],[0,2],[0,-2]].filter(([a,b])=>{const X=x+a,Y=y+b;return X>0&&Y>0&&X<w-1&&Y<w-1&&g[Y][X]});
  if(!d.length){st.pop();continue}const[a,b]=d[Math.floor(R()*d.length)];g[y+b/2][x+a/2]=0;g[y+b][x+a]=0;st.push([x+a,y+b])}
 for(let y=1;y<w-1;y++)for(let x=1;x<w-1;x++)if(g[y][x]&&(x+y)%2==1&&R()<.1&&((!g[y][x-1]&&!g[y][x+1])||(!g[y-1][x]&&!g[y+1][x])))g[y][x]=0;
 return{g,W:w}}
const wall=(wx,wz)=>{const x=Math.round(wx/T),y=Math.round(wz/T);return x<0||y<0||x>=W||y>=W||mz.g[y][x]===1};
const blocked=(x,z,r)=>wall(x-r,z-r)||wall(x+r,z-r)||wall(x-r,z+r)||wall(x+r,z+r);
const mv=(p,dx,dz,r)=>{if(!blocked(p.x+dx,p.z,r))p.x+=dx;if(!blocked(p.x,p.z+dz,r))p.z+=dz};
const tileOf=p=>({x:Math.round(p.x/T),y:Math.round(p.z/T)});
function bfs(sx,sy){const d=new Int16Array(W*W).fill(-1),q=[sx+sy*W];d[q[0]]=0;
 for(let i=0;i<q.length;i++){const c=q[i],x=c%W,y=(c/W)|0;for(const[a,b]of D4){const X=x+a,Y=y+b;
  if(X>=0&&Y>=0&&X<W&&Y<W&&!mz.g[Y][X]&&d[X+Y*W]<0){d[X+Y*W]=d[c]+1;q.push(X+Y*W)}}}return d}
const nOpen=(x,y)=>D4.filter(([a,b])=>!mz.g[y+b][x+a]).length;
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const trunkG=new THREE.CylinderGeometry(.15,.32,1,6),treeM=M(0x120e0c);

function buildWorld(){
 if(world){scene.remove(world);world.traverse(o=>{if(o.isInstancedMesh)o.dispose()})}
 world=new THREE.Group();scene.add(world);
 mz=genMaze(S.n);W=mz.W;const ctr=(W-1)/2*T,size=W*T;
 flick=[];lockers=[];keysArr=[];statues=[];symbols=[];bats=[];opens=[];lights=[];
 const wl=[];for(let y=0;y<W;y++)for(let x=0;x<W;x++){
  if(mz.g[y][x]){let adj=x==0||y==0||x==W-1||y==W-1;for(const[a,b]of D4){const X=x+a,Y=y+b;if(X>=0&&Y>=0&&X<W&&Y<W&&!mz.g[Y][X])adj=true}if(adj)wl.push([x,y])}
  else opens.push([x,y])}
 const im=new THREE.InstancedMesh(new THREE.BoxGeometry(T,3.6,T),wallMat,wl.length),m4=new THREE.Matrix4(),co=new THREE.Color();
 wl.forEach(([x,y],i)=>{m4.makeTranslation(x*T,1.8+rr(-.1,.1),y*T);im.setMatrixAt(i,m4);const s=rr(.55,1);im.setColorAt(i,co.setRGB(s,s,s*1.05))});
 im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;world.add(im);
 let free=shuffle(opens.filter(([x,y])=>!(x==1&&y==1)&&!(x==W-2&&y==W-2)&&Math.abs(x-1)+Math.abs(y-1)>3));
 const dead=free.filter(([x,y])=>nOpen(x,y)==1),take=(arr,n)=>arr.splice(0,n);
 // hiding wardrobes
 take(dead,2+S.n/4|0).forEach(([x,y])=>{const o=D4.find(([a,b])=>!mz.g[y+b][x+a]);
  const m=new THREE.Mesh(new THREE.BoxGeometry(1.5,2.7,1.1),M(0x3a2414,{emissive:0x0a0400}));m.position.set(x*T,1.35,y*T);
  m.rotation.y=Math.atan2(o[0],o[1]);world.add(m);const dr=new THREE.Mesh(new THREE.BoxGeometry(.06,2.2,.05),M(0x111));dr.position.set(0,0,.56);m.add(dr);
  lockers.push({x:x*T,z:y*T,m});free.splice(free.findIndex(f=>f[0]==x&&f[1]==y),1)});
 // keys
 const far=free.filter(([x,y])=>x+y>W*.6);const kp=shuffle(far.length>=S.keys?far:free).slice(0,S.keys);
 kp.forEach(([x,y])=>{const m=new THREE.Mesh(new THREE.OctahedronGeometry(.4),new THREE.MeshBasicMaterial({color:0xffd84a}));
  m.position.set(x*T,1.3,y*T);const gl=new THREE.Sprite(new THREE.SpriteMaterial({map:glowT,color:0xffcc33,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));gl.scale.set(3,3,1);m.add(gl);
  world.add(m);keysArr.push(m)});
 free=free.filter(f=>!kp.includes(f));
 // statues
 take(free,4).forEach(([x,y])=>{const g=new THREE.Group(),sm=M(0x555560);
  const pd=new THREE.Mesh(new THREE.BoxGeometry(1,.6,1),sm);pd.position.y=.3;const bd=new THREE.Mesh(new THREE.CylinderGeometry(.3,.45,1.5,8),sm);bd.position.y=1.35;
  const hd=new THREE.Mesh(new THREE.SphereGeometry(.3,10,8),sm);hd.position.y=2.35;g.add(pd,bd,hd);g.position.set(x*T+rr(-.8,.8),0,y*T+rr(-.8,.8));world.add(g);statues.push({g,hd})});
 // glowing symbols
 take(free,5).forEach(([x,y])=>{const g=new THREE.Group(),c=R()<.5?0xaa33ff:0xff2222,mt=new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.7,blending:THREE.AdditiveBlending,side:2,depthWrite:false});
  g.add(new THREE.Mesh(new THREE.RingGeometry(.9,1.05,24),mt),new THREE.Mesh(new THREE.RingGeometry(.3,.4,3),mt));g.rotation.x=-Math.PI/2;g.position.set(x*T,.03,y*T);world.add(g);symbols.push(mt)});
 // streetlights (flickering) – 3 real lights
 [0xffaa55,0xaa44ff,0xff2a2a].forEach((c,i)=>{const p=free[i];if(!p)return;const[x,y]=p;
  const pole=new THREE.Mesh(new THREE.CylinderGeometry(.06,.08,3.2,6),M(0x111));pole.position.set(x*T,1.6,y*T);
  const lamp=new THREE.Mesh(new THREE.SphereGeometry(.18,8,6),new THREE.MeshBasicMaterial({color:c}));lamp.position.y=1.7;pole.add(lamp);world.add(pole);
  const pl=new THREE.PointLight(c,30,18,2);pl.position.set(x*T,3,y*T);world.add(pl);flick.push({pl,b:30,lamp})});
 // exit portal
 exitP={x:(W-2)*T,z:(W-2)*T};
 portal=new THREE.Group();const pm=new THREE.MeshBasicMaterial({color:0x555566,transparent:true,opacity:.85,blending:THREE.AdditiveBlending,side:2});
 portal.add(new THREE.Mesh(new THREE.TorusGeometry(1.4,.14,8,28),pm),new THREE.Mesh(new THREE.CircleGeometry(1.3,24),pm.clone()));
 portal.position.set(exitP.x,1.6,exitP.z);world.add(portal);
 const ptl=new THREE.PointLight(0x666677,20,14,2);ptl.position.set(exitP.x,2,exitP.z);world.add(ptl);portal.userData={pm,ptl};
 // outside: dead trees, buildings
 for(let i=0;i<60;i++){let x,z;do{x=rr(-40,size+40);z=rr(-40,size+40)}while(x>-8&&x<size+4&&z>-8&&z<size+4);
  const h=rr(4,8),t=new THREE.Mesh(trunkG,treeM);t.scale.set(1,h,1);t.position.set(x,h/2,z);world.add(t);
  for(let j=0;j<4;j++){const b=new THREE.Mesh(trunkG,treeM);b.scale.set(.5,rr(1.5,3),.5);b.position.set(x,h*rr(.55,.95),z);b.rotation.set(rr(-1,1),0,rr(-1.2,1.2));world.add(b)}}
 for(let i=0;i<4;i++){const a=i*Math.PI/2+.6,r=size/2+rr(26,36),b=new THREE.Mesh(new THREE.BoxGeometry(rr(8,12),rr(8,14),rr(8,12)),M(0x17171c));
  b.position.set(ctr+Math.cos(a)*r,5,ctr+Math.sin(a)*r);b.rotation.y=rr(0,3);world.add(b);
  for(let j=0;j<3;j++){const w=new THREE.Mesh(new THREE.PlaneGeometry(1.2,1.6),new THREE.MeshBasicMaterial({color:R()<.5?0x665522:0x220033}));w.position.set(rr(-3,3),rr(-2,3),b.geometry.parameters.depth/2+.02);b.add(w)}}
 // bats + particles
 for(let i=0;i<8;i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(.7,.3),new THREE.MeshBasicMaterial({color:0x1a1020,side:2}));
  m.userData={a:rr(0,6.28),r:rr(.2,.9)*size*.6,y:rr(5,9),s:rr(.4,1)*(R()<.5?-1:1)};world.add(m);bats.push(m)}
 const pg=new THREE.BufferGeometry(),pa=new Float32Array(300*3);for(let i=0;i<300;i++){pa[i*3]=rr(0,size);pa[i*3+1]=rr(.2,6);pa[i*3+2]=rr(0,size)}
 pg.setAttribute('position',new THREE.BufferAttribute(pa,3));
 parts=new THREE.Points(pg,new THREE.PointsMaterial({color:0xb99cff,size:.14,transparent:true,opacity:.6,depthWrite:false}));world.add(parts);
 floor.position.set(ctr,0,ctr);
}

/* ================= STATE ================= */
const P={x:T,z:T,yaw:0,face:0,hp:100,st:100,bt:100,tired:false,hidden:false,hideT:0,hideCD:0,slowT:0,slowF:1,fearT:0,lightOn:true,phase:0,lastS:0,locker:null};
const en={akhil:mkEn('akhil'),jatin:mkEn('jatin')};
function mkEn(k){return{k,c:chars[k],on:false,life:0,max:0,p:{x:0,z:0},ap:0,pt:0,dashW:0,dashT:0,shockW:0,field:null,ft:0,wt:null,wtT:0}}
let state='menu',cyaw=0,cpit=.35,shake=0,spT=0,warnT=0,pend=null,fogB=0,tens=0,hbT=0,ltT=8,keysGot=0,tTime=0,enc=0,recent=[],fx=[],puffs=[],msgT=0,wt=0,ct=0,killer=null,miniT=0,explored,hurtV=0,flashV=0,sprintBtn=false,overlayLock=false;
const K={},joy={x:0,y:0};
const save=()=>{try{return JSON.parse(localStorage.getItem('akshay_nm'))||{stage:0,best:0}}catch(e){return{stage:0,best:0}}};
const store=o=>{try{localStorage.setItem('akshay_nm',JSON.stringify(o))}catch(e){}};

function startStage(i,keepMenu){
 sIdx=i;S=STAGES[i];buildWorld();
 Object.assign(P,{x:T,z:T,hp:100,st:100,bt:100,tired:false,hidden:false,hideT:0,hideCD:0,slowT:0,fearT:0,lightOn:true,locker:null});
 chars.akshay.g.visible=true;chars.akshay.g.scale.setScalar(1);
 for(const k in en)despawn(en[k],true);
 fx.forEach(f=>scene.remove(f.m));fx=[];keysGot=0;tTime=0;enc=0;recent=[];spT=rr(8,12);warnT=0;pend=null;fogB=0;
 explored=new Uint8Array(W*W);cyaw=0;cpit=.35;
 ['menu','pause','over','win'].forEach(id=>$(id).classList.add('hide'));$('hud').classList.remove('hide');if(coarse)$('mobile').classList.remove('hide');
 $('stageName').textContent=`STAGE ${i+1}: ${S.name.toUpperCase()}`;banner(`STAGE ${i+1}\n${S.name}`,3200);
 const s=save();s.stage=Math.max(s.stage,i);store(s);
 clearKeys();document.activeElement?.blur?.();
 state='play';overlayLock=false;lockPointer();
}
function banner(t,ms){const b=$('banner');b.textContent=t.replace('\n',' – ');b.style.opacity=1;clearTimeout(banner.t);banner.t=setTimeout(()=>b.style.opacity=0,ms)}

/* ================= EFFECTS ================= */
function smoke(p,cols,n=26,s=1){for(let i=0;i<n;i++){
 const m=new THREE.Mesh(new THREE.SphereGeometry(.5,6,5),new THREE.MeshBasicMaterial({color:cols[i%cols.length],transparent:true,opacity:.7,depthWrite:false}));
 m.position.set(p.x+rr(-.6,.6),rr(.2,2.4),p.z+rr(-.6,.6));m.userData={v:new THREE.Vector3(rr(-1,1),rr(.3,1.6),rr(-1,1)),l:1.5};m.scale.setScalar(rr(.4,.9)*s);scene.add(m);puffs.push(m)}}
function addFx(m,life,o={}){scene.add(m);fx.push({m,life,max:life,...o})}
function hurt(n){P.hp-=n;hurtV=1;shake=Math.max(shake,.6);if(P.hp<=0&&state=='play')caught(killer||en.jatin)}
function flashScreen(v){flashV=v}

/* ================= ENEMIES ================= */
function pickSpawn(minD,maxD,pref){
 const pt=tileOf(P),d=bfs(pt.x,pt.y),fx_=-Math.sin(cyaw),fz_=-Math.cos(cyaw);let c=[];
 const run=(a,b)=>{c=[];for(const[x,y]of opens){const v=d[x+y*W];if(v>=a&&v<=b&&!recent.some(r=>Math.hypot(r[0]-x,r[1]-y)<3))c.push([x,y])}};
 run(minD,maxD);if(!c.length)run(2,40);if(!c.length)return null;
 if(pref){const f=c.filter(([x,y])=>{const dx=x*T-P.x,dz=y*T-P.z,l=Math.hypot(dx,dz)||1,dt=(dx*fx_+dz*fz_)/l;return pref=='front'?dt>.45:dt<-.3});if(f.length)c=f}
 const t=c[Math.floor(R()*c.length)];recent.push(t);if(recent.length>6)recent.shift();return{x:t[0]*T,z:t[1]*T}}
const inFront=p=>{const dx=p.x-P.x,dz=p.z-P.z,l=Math.hypot(dx,dz)||1;return(dx*-Math.sin(cyaw)+dz*-Math.cos(cyaw))/l>.4};
function spawn(k,pos){
 const e=en[k];e.on=true;e.max=e.life=rr(5,10);e.p.x=pos.x;e.p.z=pos.z;e.ap=0;e.pt=rr(2,3.5);e.dashW=e.dashT=e.shockW=0;e.ft=0;e.wt=null;
 e.c.g.visible=true;e.c.g.position.set(pos.x,0,pos.z);e.c.g.scale.setScalar(.01);enc++;killer=e;
 smoke(pos,k=='akhil'?[0x8a2be2,0x3a0a66]:[0x000000,0x8a0000],30,1.1);sfx[k=='akhil'?'laugh':'growl']()}
function despawn(e,quiet){
 if(!e.on&&!quiet)return;if(e.on&&!quiet){smoke(e.p,e.k=='akhil'?[0x9b3bff,0x4a0a88,0xddaaff]:[0x000000,0x000000,0xaa0000],34,1.2);sfx.vanish(e.k=='akhil')}
 e.on=false;e.c.g.visible=false}
function doSpawn(kinds){
 let scared=false;
 for(const k of kinds){if(en[k].on)continue;
  const pos=pickSpawn(k=='akhil'?4:3,k=='akhil'?9:8,k=='jatin'&&R()<.5?'behind':'front');if(!pos)continue;
  spawn(k,pos);
  if(!scared&&inFront(pos)){scared=true;scareFlash(k)}else if(!scared){sfx.sting();shake=.8}}}
function scareFlash(k){const s=$('scare'),im=$('scareImg');im.src=FACES[k].src;im.className=k;s.className='on mini';
 im.style.animation='none';void im.offsetWidth;im.style.animation='';sfx.scream(1);shake=1.2;
 clearTimeout(scareFlash.t);scareFlash.t=setTimeout(()=>{if(state!='caught')s.className=''},650)}
function updEn(e,dt){
 const k=e.k,c=e.c;e.life-=dt;if(e.life<=0){despawn(e);return}
 e.ap=Math.min(1,e.ap+dt*3);c.g.scale.setScalar((k=='jatin'?1.15:1.05)*(.01+.99*e.ap));
 const pt=tileOf(P),dxp=P.x-e.p.x,dzp=P.z-e.p.z,dP=Math.hypot(dxp,dzp);
 // target tile
 let tt=pt;if(P.hidden){e.wtT-=dt;if(!e.wt||e.wtT<=0){const o=opens[Math.floor(R()*opens.length)];e.wt={x:o[0],y:o[1]};e.wtT=3}tt=e.wt}
 e.ft-=dt;if(!e.field||e.ft<=0||e.ftt!=tt.x+','+tt.y){e.field=bfs(tt.x,tt.y);e.ft=.4;e.ftt=tt.x+','+tt.y}
 const ex=Math.round(e.p.x/T),ey=Math.round(e.p.z/T);let tx,tz;
 if(!P.hidden&&ex==pt.x&&ey==pt.y){tx=P.x;tz=P.z}else{let best=e.field[ex+ey*W],bx=ex,by=ey;
  for(const[a,b]of D4){const X=ex+a,Y=ey+b;if(X<0||Y<0||X>=W||Y>=W)continue;const v=e.field[X+Y*W];if(v>=0&&v<best){best=v;bx=X;by=Y}}tx=bx*T;tz=by*T}
 // powers
 e.pt-=dt;let spd=(k=='akhil'?3.4:4.5)*(1+sIdx*.06);
 if(e.pt<=0){e.pt=rr(4,7);
  if(k=='akhil'){const r=R();
   if(r<.3){P.fearT=3;hurt(6);sfx.laugh();sfx.whisper();banner('FEAR SPELL!',900)}
   else if(r<.55){const m=new THREE.Mesh(new THREE.CircleGeometry(2.3,24),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.9,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(P.x,.05,P.z);addFx(m,4.5,{trap:1});sfx.whisper();banner('SHADOW TRAP!',900)}
   else if(r<.8){fogB=6;sfx.whisper();banner('DARK FOG',900)}
   else{const pos=pickSpawn(3,5);if(pos){smoke(e.p,[0x8a2be2,0x3a0a66],18);e.p.x=pos.x;e.p.z=pos.z;smoke(pos,[0x8a2be2,0x3a0a66],18);sfx.laugh()}}
  }else{if(dP>4.5&&R()<.65){e.dashW=.7;sfx.growl();flashScreen(.3)}else{e.shockW=.7;sfx.growl()}}}
 if(e.dashW>0){e.dashW-=dt;spd*=.2;if(e.dashW<=0)e.dashT=.8}
 if(e.dashT>0){e.dashT-=dt;spd=13}
 if(e.shockW>0){spd*=.1;e.shockW-=dt;if(e.shockW<=0){const m=new THREE.Mesh(new THREE.RingGeometry(.5,1,32),new THREE.MeshBasicMaterial({color:0xff2200,transparent:true,opacity:.9,side:2,blending:THREE.AdditiveBlending,depthWrite:false}));
   m.rotation.x=-Math.PI/2;m.position.set(e.p.x,.1,e.p.z);addFx(m,.8,{grow:14});sfx.shock();shake=Math.max(shake,1);
   if(dP<7){P.slowT=3;P.slowF=.45;hurt(12)}}}
 const dx=tx-e.p.x,dz=tz-e.p.z,l=Math.hypot(dx,dz);
 if(l>.05){const s=Math.min(l,spd*dt);e.p.x+=dx/l*s;e.p.z+=dz/l*s;
  let a=Math.atan2(dxp,dzp),cur=c.g.rotation.y,df=Math.atan2(Math.sin(a-cur),Math.cos(a-cur));c.g.rotation.y=cur+df*Math.min(1,dt*8)}
 c.g.position.set(e.p.x,k=='akhil'?.25+Math.sin(tTime*2)*.12:0,e.p.z);
 const sw=Math.sin(tTime*(k=='jatin'?9:3))*.25;c.arms.forEach((a,i)=>{a.rotation.x=-1.2+(i?sw:-sw);if(e.dashT>0)a.rotation.x=-2.2});
 c.eyes.forEach(m=>m.color.setScalar(.6+.4*Math.sin(tTime*20)).multiply(new THREE.Color(k=='akhil'?0xdd55ff:0xff2222)));
 if(dP<1.15&&!P.hidden&&state=='play')caught(e);
}
function caught(e){if(state!='play')return;state='caught';ct=0;killer=e;clearKeys();document.exitPointerLock?.();
 e.c.g.visible=true;e.on=true;e.p.x=P.x-Math.sin(cyaw)*-1.2*0+(-Math.sin(cyaw))*1.3;e.p.z=P.z+(-Math.cos(cyaw))*1.3;e.c.g.position.set(e.p.x,0,e.p.z);
 shake=2;sfx.scream(1.2);const im=$('scareImg'),s=$('scare');im.src=FACES[e.k].src;im.className=e.k;s.className='on';im.style.animation='none';void im.offsetWidth;im.style.animation='';
 setTimeout(()=>{s.className='';$('hud').classList.add('hide');$('mobile').classList.add('hide');
  $('overTxt').textContent=`${LONG[e.k]} got you after ${fmt(tTime)} – Stage ${sIdx+1}`;$('over').classList.remove('hide');state='over'},1900)}

/* ================= PLAYER / GAME UPDATE ================= */
const fmt=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(Math.floor(t%60)).padStart(2,'0');
function nearLocker(){let b=null,bd=3.2;for(const l of lockers){const d=Math.hypot(l.x-P.x,l.z-P.z);if(d<bd){bd=d;b=l}}return b}
function interact(){if(state!='play')return;
 if(P.hidden){P.hidden=false;chars.akshay.g.visible=true;P.hideCD=2;sfx.hide();return}
 const l=nearLocker();if(l&&P.hideCD<=0){P.hidden=true;P.hideT=0;P.hx=P.x;P.hz=P.z;P.x=l.x;P.z=l.z;P.lightOn=false;chars.akshay.g.visible=false;sfx.hide()}}
function toggleLight(){if(P.bt>0&&!P.hidden)P.lightOn=!P.lightOn}
function play(dt){
 tTime+=dt;P.hideCD-=dt;
 // input
 let ix=((K.KeyD||K.ArrowRight)?1:0)-((K.KeyA||K.ArrowLeft)?1:0)+joy.x,iz=((K.KeyW||K.ArrowUp)?1:0)-((K.KeyS||K.ArrowDown)?1:0)-joy.y;const len=Math.hypot(ix,iz);if(len>1){ix/=len;iz/=len}
 const mvg=!P.hidden&&len>.12,sp=(K.ShiftLeft||K.ShiftRight||sprintBtn)&&mvg&&P.st>0&&!P.tired;
 if(sp){P.st-=28*dt;if(P.st<=0){P.st=0;P.tired=true}}else{P.st=Math.min(100,P.st+(mvg?10:P.hidden?8:22)*dt);if(P.tired&&P.st>30)P.tired=false}
 P.slowT-=dt;P.fearT-=dt;document.body.classList.toggle('fear',P.fearT>0);
 let spd=(sp?7.2:4.2)*(P.slowT>0?P.slowF:1);
 let fl=false;for(const f of fx)if(f.trap&&Math.hypot(f.m.position.x-P.x,f.m.position.z-P.z)<2.3){spd*=.35;fl=true}
 if(P.hidden){P.hideT+=dt;if(P.hideT>9)interact()}
 if(mvg){const sy=Math.sin(cyaw),cy=Math.cos(cyaw),dx=-sy*iz+cy*ix,dz=-cy*iz-sy*ix,l=Math.hypot(dx,dz)||1;
  mv(P,dx/l*spd*dt*Math.min(1,len),dz/l*spd*dt*Math.min(1,len),.5);
  const a=Math.atan2(dx,dz),df=Math.atan2(Math.sin(a-P.face),Math.cos(a-P.face));P.face+=df*Math.min(1,dt*12);
  P.phase+=spd*dt*2.2;const s=Math.sign(Math.sin(P.phase));if(s!=P.lastS){P.lastS=s;sfx.step(sp)}}
 // flashlight
 if(P.lightOn){P.bt-=3*dt;if(P.bt<=0){P.bt=0;P.lightOn=false}}else P.bt=Math.min(100,P.bt+(P.hidden?4:1.2)*dt);
 // health regen when calm
 if(!en.akhil.on&&!en.jatin.on&&P.hp<100)P.hp=Math.min(100,P.hp+1.2*dt);
 // model
 const a=chars.akshay,sw=mvg?Math.sin(P.phase)*(sp?1:.7):0;
 a.g.position.set(P.x,Math.abs(sw)*.06,P.z);a.g.rotation.y=P.face;
 a.legs.forEach((l,i)=>l.rotation.x=i?sw:-sw);
 const scared=(en.akhil.on&&Math.hypot(en.akhil.p.x-P.x,en.akhil.p.z-P.z)<10)||(en.jatin.on&&Math.hypot(en.jatin.p.x-P.x,en.jatin.p.z-P.z)<10)||P.fearT>0;
 a.arms.forEach((m,i)=>{m.rotation.x=scared?-.9+Math.sin(tTime*14)*.1:(i?-sw:sw)*.9;m.rotation.z=scared?(i?.7:-.7):0});
 a.head.rotation.z=scared?Math.sin(tTime*25)*.06:0;
 // pickups
 keysArr.forEach((k,i)=>{if(!k.visible)return;k.rotation.y+=dt*2;k.position.y=1.3+Math.sin(tTime*3+i)*.15;
  if(Math.hypot(k.position.x-P.x,k.position.z-P.z)<1.6){k.visible=false;keysGot++;sfx.key();banner(`KEY ${keysGot}/${S.keys}`,1200)}});
 // exit
 const open=keysGot>=S.keys;portal.userData.pm.color.setHex(open?0x33ffcc:0x555566);portal.children[1].material.color.setHex(open?0x33ffcc:0x555566);portal.userData.ptl.color.setHex(open?0x33ffcc:0x666677);
 portal.userData.ptl.intensity=open?40+Math.sin(tTime*5)*10:12;portal.rotation.y=tTime*.8;
 const de=Math.hypot(exitP.x-P.x,exitP.z-P.z);let hint='';
 if(de<2){if(open){startWin();return}}
 if(de<7&&!open)hint=`Exit sealed – find ${S.keys-keysGot} more key(s)`;
 const lk=nearLocker();if(P.hidden)hint='Press E to leave hiding spot';else if(lk&&P.hideCD<=0)hint=coarse?'Tap E to hide':'Press E to hide';
 if(P.hp<35)hint=hint||'You are hurt… find a place to hide!';$('hint').textContent=hint;
 // director
 if(warnT>0){warnT-=dt;flick.forEach(f=>f.pl.intensity=R()<.5?0:f.b*.2);flashV=Math.max(flashV,R()<.1?.25:0);
  if(warnT<=0){doSpawn(pend);spT=rr(...S.sp)}}
 else if(spT>0){spT-=dt;if(spT<=0){if(en.akhil.on||en.jatin.on)spT=3;else{const r=R();pend=r<S.w[0]?['akhil']:r<S.w[0]+S.w[1]?['jatin']:['akhil','jatin'];
   warnT=1.6;sfx.whisper();banner('SOMETHING IS NEAR…',1400)}}}
 let any=false,alert='',aura1=0,aura2=0;
 for(const k in en){const e=en[k];if(e.on){any=true;updEn(e,dt);if(e.on){const d=Math.hypot(e.p.x-P.x,e.p.z-P.z);
  alert+=`ENEMY DETECTED! ${LONG[k]} — ${e.life.toFixed(1)}s<br>`;if(k=='jatin')aura1=cl(1-d/18,0,1);else aura2=cl(1-d/12,0,.8)}}}
 $('alert').innerHTML=alert;$('aura1').style.opacity=aura1*(.65+.35*Math.sin(tTime*9));$('aura2').style.opacity=aura2*(.6+.4*Math.sin(tTime*5));
 tens+=((any||warnT>0?1:0)-tens)*Math.min(1,dt*2);
 // fx
 for(let i=fx.length-1;i>=0;i--){const f=fx[i];f.life-=dt;if(f.grow){f.m.scale.addScalar(f.grow*dt);f.m.material.opacity=Math.max(0,f.life/f.max)}
  if(f.trap)f.m.material.opacity=Math.min(.9,f.life);if(f.life<=0){scene.remove(f.m);fx.splice(i,1)}}
 // explored
 const pt=tileOf(P);for(let y=-2;y<=2;y++)for(let x=-2;x<=2;x++){const X=pt.x+x,Y=pt.y+y;if(X>=0&&Y>=0&&X<W&&Y<W)explored[X+Y*W]=1}
 // heartbeat
 hbT-=dt;if(hbT<=0){if(tens>.15||P.hp<35||P.hidden&&any){sfx.beat();hbT=.95-.5*Math.max(tens,.3)}else hbT=.3}
 // lightning
 ltT-=dt;if(ltT<=0){ltT=rr(9,22);flashV=.9;moonL.intensity=3;setTimeout(()=>{moonL.intensity=.7},160);setTimeout(()=>{flashV=.6;moonL.intensity=2.5;setTimeout(()=>moonL.intensity=.7,100)},230);setTimeout(()=>sfx.thunder(),450+R()*600)}
 // HUD
 $('hpF').style.width=cl(P.hp,0,100)+'%';$('stF').style.width=P.st+'%';$('stF').style.opacity=P.tired?.4:1;$('btF').style.width=P.bt+'%';
 $('timer').textContent=fmt(tTime);$('keysTxt').textContent=`🗝 ${keysGot}/${S.keys}`;
 miniT-=dt;if(miniT<=0){miniT=.12;drawMini()}
 camUpdate(dt);
}
function camUpdate(dt,orbit){
 const D=5.2;let d=D;const sy=Math.sin(cyaw),cy=Math.cos(cyaw),cp=Math.cos(cpit),sp=Math.sin(cpit);
 while(d>1.2&&wall(P.x+sy*cp*d,P.z+cy*cp*d))d-=.4;
 const tx=P.x,ty=1.5,tz=P.z;
 cam.position.set(tx+sy*cp*d,ty+.4+sp*d,tz+cy*cp*d);
 if(shake>0){cam.position.x+=rr(-1,1)*shake*.12;cam.position.y+=rr(-1,1)*shake*.12;cam.position.z+=rr(-1,1)*shake*.12;shake=Math.max(0,shake-dt*2.5)}
 cam.lookAt(tx,ty,tz);
 const dir=new THREE.Vector3(tx-cam.position.x,ty-cam.position.y-.2,tz-cam.position.z).normalize();
 spot.position.set(P.x,1.5,P.z);spot.target.position.copy(spot.position).addScaledVector(dir,12);
 spot.intensity=P.lightOn&&!P.hidden?(P.bt<15?150*(R()<.3?.2:1):150):0;
}
function drawMini(){const c=$('mini').getContext('2d'),s=120/W;c.fillStyle='#000';c.fillRect(0,0,120,120);
 for(let y=0;y<W;y++)for(let x=0;x<W;x++)if(explored[x+y*W]){c.fillStyle=mz.g[y][x]?'#2a2a38':'#7a7a8a';c.fillRect(x*s,y*s,s+.5,s+.5)}
 const ex=Math.round(exitP.x/T),ey=Math.round(exitP.z/T);if(explored[ex+ey*W]){c.fillStyle='#3fc';c.fillRect(ex*s,ey*s,s+1,s+1)}
 keysArr.forEach(k=>{const x=Math.round(k.position.x/T),y=Math.round(k.position.z/T);if(k.visible&&explored[x+y*W]){c.fillStyle='#fd4';c.fillRect(x*s,y*s,s+1,s+1)}});
 c.fillStyle='#4af';c.beginPath();c.arc(P.x/T*s+s/2,P.z/T*s+s/2,Math.max(2,s*.7),0,7);c.fill()}

/* ================= WIN ================= */
function startWin(){state='win';wt=0;clearKeys();for(const k in en)despawn(en[k]);sfx.win();document.exitPointerLock?.();$('alert').innerHTML='';$('hint').textContent='';document.body.classList.remove('fear');$('aura1').style.opacity=$('aura2').style.opacity=0;P.lightOn=false}
function winUpd(dt){wt+=dt;const a=chars.akshay;
 const dx=exitP.x-P.x,dz=exitP.z-P.z,l=Math.hypot(dx,dz);if(l>.2){P.x+=dx/l*2*dt;P.z+=dz/l*2*dt;P.face=Math.atan2(dx,dz);P.phase+=dt*8}
 a.g.position.set(P.x,0,P.z);a.g.rotation.y=P.face;a.legs.forEach((m,i)=>m.rotation.x=Math.sin(P.phase)*(i?1:-1)*.7);
 if(wt>1.8)a.g.scale.setScalar(Math.max(.01,1-(wt-1.8)*.9));
 portal.rotation.y+=dt*4;portal.userData.ptl.intensity=80;
 const an=wt*.6;cam.position.set(exitP.x+Math.sin(an)*7,3+wt*.4,exitP.z+Math.cos(an)*7);cam.lookAt(exitP.x,1.6,exitP.z);
 spot.intensity=0;
 if(wt>3.4&&!winUpd.done){winUpd.done=true;const sc=keysGot*150+Math.round(P.hp)*5+Math.max(0,1500-Math.floor(tTime)*4)+(sIdx+1)*500,s=save();s.best=Math.max(s.best||0,sc);s.stage=Math.min(4,sIdx+1);store(s);
  $('winTxt').innerHTML=`Stage ${sIdx+1}: ${S.name}<br>Survival time: <b>${fmt(tTime)}</b><br>Enemies encountered: <b>${enc}</b><br>Score: <b>${sc}</b> (best ${s.best})`;
  $('btnNext').textContent=sIdx>=4?'PLAY AGAIN':'NEXT LEVEL';$('hud').classList.add('hide');$('mobile').classList.add('hide');$('win').classList.remove('hide')}}
function caughtUpd(dt){ct+=dt;const e=killer,c=e.c;c.g.rotation.y=Math.atan2(P.x-e.p.x,P.z-e.p.z);
 e.p.x+=(P.x-e.p.x)*dt*2;e.p.z+=(P.z-e.p.z)*dt*2;c.g.position.set(e.p.x,0,e.p.z);shake=Math.max(shake,1.2);camUpdate(dt)}

/* ================= AMBIENT (runs always) ================= */
function ambient(dt){
 const t=performance.now()/1000;
 if(world){
  bats.forEach(b=>{const u=b.userData;u.a+=u.s*dt*.5;const c=(W-1)/2*T;b.position.set(c+Math.cos(u.a)*u.r,u.y+Math.sin(t*2+u.a)*.5,c+Math.sin(u.a)*u.r);b.rotation.y=-u.a;b.scale.y=.3+Math.abs(Math.sin(t*14+u.a))*1.2});
  if(parts){const pa=parts.geometry.attributes.position;for(let i=0;i<300;i++){let y=pa.getY(i)+dt*.25;if(y>6)y=.2;pa.setY(i,y);pa.setX(i,pa.getX(i)+Math.sin(t+i)*dt*.2)}pa.needsUpdate=true}
  symbols.forEach((m,i)=>m.opacity=.4+.3*Math.sin(t*2+i));
  if(warnT<=0)flick.forEach(f=>{f.pl.intensity=f.b*(R()<.04?.1:1);f.lamp.visible=f.pl.intensity>5});
  statues.forEach(s=>{const a=Math.atan2(P.x-s.g.position.x,P.z-s.g.position.z);s.hd.rotation.y=a*.0;s.g.rotation.y+=(Math.atan2(Math.sin(a-s.g.rotation.y),Math.cos(a-s.g.rotation.y)))*dt*.4*(state=='play'?1:0)})}
 for(let i=puffs.length-1;i>=0;i--){const m=puffs[i],u=m.userData;u.l-=dt;m.position.addScaledVector(u.v,dt);m.scale.multiplyScalar(1+dt*1.1);m.material.opacity=Math.max(0,u.l/1.5*.7);
  if(u.l<=0){scene.remove(m);m.material.dispose();m.geometry.dispose();puffs.splice(i,1)}}
 const fd=state=='menu'?.02:fogB>0?.11:.05;fogB-=dt;scene.fog.density+=(fd-scene.fog.density)*Math.min(1,dt*1.5);
 scene.fog.color.lerp(new THREE.Color(fogB>0?0x1a0630:0x07070d),Math.min(1,dt*1.5));
 moon.position.set(cam.position.x-90,cam.position.y+75,cam.position.z-120);
 flashV=Math.max(0,flashV-dt*3);$('flash').style.opacity=flashV;hurtV=Math.max(0,hurtV-dt*2);$('hurt').style.opacity=hurtV;
 if(AC){droneG.gain.value=.08+.12*tens;tenG.gain.value=.05*tens;windG.gain.value=.05+.03*Math.sin(t*.3)}
}

/* ================= LOOP ================= */
let last=performance.now(),menuA=0;
function loop(now){requestAnimationFrame(loop);const dt=Math.min(.05,(now-last)/1000);last=now;
 if(state=='play')play(dt);else if(state=='caught')caughtUpd(dt);else if(state=='win')winUpd(dt);
 else if(state=='menu'&&world){menuA+=dt*.15;const c=(W-1)/2*T;P.x=c;P.z=c;cam.position.set(c+Math.cos(menuA)*30,16,c+Math.sin(menuA)*30);cam.lookAt(c,0,c);spot.intensity=0;chars.akshay.g.visible=false}
 if(state!='pause'){tTime+=state=='play'?0:dt*0;ambient(dt)}
 ren.render(scene,cam)}

/* ================= INPUT / UI ================= */
function clearKeys(){for(const k in K)K[k]=false;sprintBtn=false}
function lockPointer(){if(coarse)return;try{const p=ren.domElement.requestPointerLock?.();if(p&&p.catch)p.catch(()=>{})}catch(e){}}
addEventListener('blur',clearKeys);
addEventListener('keydown',e=>{K[e.code]=true;if(e.code=='KeyE')interact();if(e.code=='KeyF')toggleLight();if(e.code=='Escape'&&state=='play')pauseGame()});
addEventListener('keyup',e=>K[e.code]=false);
addEventListener('mousemove',e=>{if(state=='play'&&(document.pointerLockElement||e.buttons)){cyaw-=e.movementX*.003;cpit=cl(cpit+e.movementY*.003,-.15,.9)}});
ren.domElement.addEventListener('click',()=>{if(state=='play'&&!document.pointerLockElement&&!coarse)lockPointer()});
document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement&&state=='play'&&!coarse)pauseGame()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state=='play')pauseGame()});
function pauseGame(){if(state!='play')return;state='pause';clearKeys();$('pause').classList.remove('hide');document.exitPointerLock?.();if(AC)AC.suspend()}
function resume(){$('pause').classList.add('hide');state='play';clearKeys();document.activeElement?.blur?.();last=performance.now();if(AC)AC.resume();lockPointer()}
// touch + pointer: joystick + look + mobile buttons (work with both touch & mouse)
const jEl=$('joy'),kn=$('knob');let jId=null,lId=null,lx=0,ly=0;
function jm(t){const r=jEl.getBoundingClientRect(),dx=t.clientX-(r.left+r.width/2),dy=t.clientY-(r.top+r.height/2),l=Math.hypot(dx,dy),m=Math.min(l,50)/(l||1);
 joy.x=dx*m/50;joy.y=dy*m/50;kn.style.transform=`translate(${dx*m}px,${dy*m}px)`}
jEl.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();jId=e.pointerId;jEl.setPointerCapture?.(e.pointerId);jm(e)});
jEl.addEventListener('pointermove',e=>{if(e.pointerId===jId)jm(e)});
const jEnd=e=>{if(e.pointerId===jId){jId=null;joy.x=joy.y=0;kn.style.transform=''}};
jEl.addEventListener('pointerup',jEnd);jEl.addEventListener('pointercancel',jEnd);jEl.addEventListener('lostpointercapture',jEnd);
addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&!coarse){coarse=true;document.body.classList.add('touch');if(state=='play')$('mobile').classList.remove('hide')}
 if(e.pointerType==='touch'&&e.target.closest('#joy,button')==null&&lId===null&&e.clientX>innerWidth*.35){lId=e.pointerId;lx=e.clientX;ly=e.clientY}});
addEventListener('pointermove',e=>{if(e.pointerId===lId&&state=='play'){cyaw-=(e.clientX-lx)*.006;cpit=cl(cpit+(e.clientY-ly)*.005,-.15,.9);lx=e.clientX;ly=e.clientY}});
addEventListener('pointerup',e=>{if(e.pointerId===lId)lId=null});
addEventListener('pointercancel',e=>{if(e.pointerId===lId)lId=null});
const hold=(id,on,off)=>{const b=$(id);let down=false;
 b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(down)return;down=true;b.setPointerCapture?.(e.pointerId);on()});
 const up=e=>{if(!down)return;down=false;off&&off()};
 b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);b.addEventListener('lostpointercapture',up)};
hold('bSprint',()=>sprintBtn=true,()=>sprintBtn=false);hold('bLight',toggleLight);hold('bAct',interact);
$('btnPause').onclick=pauseGame;$('btnResume').onclick=resume;
$('btnQuit').onclick=()=>{clearKeys();$('pause').classList.add('hide');$('hud').classList.add('hide');$('mobile').classList.add('hide');$('menu').classList.remove('hide');document.body.classList.remove('fear');state='menu';refreshMenu();if(AC)AC.resume()};
$('btnNew').onclick=()=>{initAudio();const s=save();s.stage=0;store(s);startStage(0)};
$('btnCont').onclick=()=>{initAudio();startStage(save().stage||0)};
$('btnRetry').onclick=()=>{initAudio();winUpd.done=false;startStage(sIdx)};
$('btnNext').onclick=()=>{initAudio();winUpd.done=false;startStage(sIdx>=4?0:sIdx+1)};
function refreshMenu(){const s=save();$('btnCont').classList.toggle('hide',!(s.stage>0));$('btnCont').textContent=`CONTINUE – STAGE ${(s.stage||0)+1}`}
refreshMenu();S=STAGES[0];buildWorld();requestAnimationFrame(loop);
