import * as THREE from 'three';

/* ============ عملية الفجر — لعبة أكشن أصلية ============ */
const $=id=>document.getElementById(id);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const rand=(a,b)=>a+Math.random()*(b-a);
const isTouch=matchMedia('(pointer:coarse)').matches||'ontouchstart'in window;
if(isTouch)document.body.classList.add('touch');

const MISSIONS=[
 {title:'الهبوط في المدينة',obj:'reach',story:'وصلتَ إلى أطراف المدينة عند الغروب. عصابة «الظل» تحتل الحي القديم، ورفاقك ينتظرون إشارتك من برج الاتصالات. تقدّم بحذر… العدو يراقب الشوارع.',objective:'🎯 اصل إلى برج الاتصالات (العلامة الخضراء)',enemies:3,sky:0x2a3d55,fog:0x35485e,sun:0xffb36b},
 {title:'تطهير الحي القديم',obj:'eliminate',story:'أرسلتَ الإشارة، لكن دوريات العصابة اكتشفت موقعك. الحي القديم مليء بالقناصة والمقاتلين. طهّر المنطقة بالكامل قبل أن يصل الدعم المعادي.',objective:'🎯 اقضِ على كل مقاتلي العصابة في الحي',enemies:8,sky:0x24344a,fog:0x2e4055,sun:0xffa95e},
 {title:'الدفاع عن المستشفى',obj:'defend',story:'المستشفى الميداني يستقبل الجرحى، والعصابة تهاجمه لقطع الإمدادات. اصمد داخل منطقة الدفاع حتى تصل قافلة الإخلاء… كل ثانية تهم.',objective:'🎯 دافع عن المستشفى واصمد ٤٥ ثانية',enemies:6,sky:0x1d2c42,fog:0x27394e,sun:0xff9e57},
 {title:'ملفات الظل',obj:'collect',story:'في مباني الحي ملفات تكشف مخبأ قائد العصابة «الظل». اجمع وحدات المعلومات المضيئة الأربعة واخرج بها، مهما كان الثمن.',objective:'🎯 اجمع وحدات المعلومات الأربع 💾',enemies:7,sky:0x182740,fog:0x21334a,sun:0xff8f4d},
 {title:'مواجهة الظل',obj:'boss',story:'الفجر يقترب. «الظل» نفسه ينتظرك في الساحة المركزية مع نخبة حرّاسه. هذه المعركة الأخيرة… انتصر، وتتحرر المدينة.',objective:'🎯 اهزم القائد «الظل» وحرّر المدينة',enemies:5,sky:0x3a2c46,fog:0x453650,sun:0xffc07a},
];
const WEAPONS=[
 {name:'بندقية هجومية',dmg:26,rate:125,mag:30,reserve:150,spread:.014,pellets:1,auto:true,kick:.012,sound:150},
 {name:'مسدس',dmg:20,rate:280,mag:12,reserve:72,spread:.006,pellets:1,auto:false,kick:.02,sound:220},
 {name:'بندقية صيد',dmg:13,rate:850,mag:6,reserve:36,spread:.05,pellets:7,auto:false,kick:.05,sound:90},
];

/* ---------- State ---------- */
let save={unlocked:1,scores:{},muted:false};
try{save={...save,...JSON.parse(localStorage.getItem('dawnOps')||'{}')}}catch(e){}
const persist=()=>{try{localStorage.setItem('dawnOps',JSON.stringify(save))}catch(e){}};
let scene,camera,renderer,sun,clock;
let state='menu',missionIdx=0,difficulty=1,quality='auto';
let player,enemies=[],pickups=[],particles=[],tracers=[],colliders=[],intelItems=[];
let keys={},yaw=0,pitch=0,firing=false,lastShot=0,reloading=0,score=0,kills=0,shots=0,hits=0,startTime=0;
let objectiveDone=false,defendLeft=0,waveTimer=0,boss=null,shake=0,menuCamT=0;
let joy={x:0,y:0,id:null},lookTouch={id:null,lx:0,ly:0};

/* ---------- Audio (synthesized) ---------- */
let AC=null;
function audio(){if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(AC&&AC.state==='suspended')AC.resume();return AC}
function beep(freq,dur,type='square',vol=.12,slide=0){if(save.muted)return;const ac=audio();if(!ac)return;
 const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=freq;
 if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,freq+slide),ac.currentTime+dur);
 g.gain.setValueAtTime(vol,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+dur);
 o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+dur)}
function noiseBurst(dur=.12,vol=.25,freq=1200){if(save.muted)return;const ac=audio();if(!ac)return;
 const len=ac.sampleRate*dur,buf=ac.createBuffer(1,len,ac.sampleRate),d=buf.getChannelData(0);
 for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*(1-i/len);
 const src=ac.createBufferSource();src.buffer=buf;const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=freq;
 const g=ac.createGain();g.gain.value=vol;src.connect(f).connect(g).connect(ac.destination);src.start()}
const sfx={
 shot:w=>{noiseBurst(.1,.28,1800);beep(w.sound,.08,'square',.1,-80)},
 enemyShot:()=>noiseBurst(.08,.07,900),
 hit:()=>beep(900,.05,'sine',.08),
 kill:()=>{beep(520,.12,'triangle',.14);setTimeout(()=>beep(780,.16,'triangle',.14),90)},
 hurt:()=>beep(140,.15,'sawtooth',.12,-60),
 reload:()=>{beep(300,.06,'square',.08);setTimeout(()=>beep(450,.06,'square',.08),180)},
 pickup:()=>{beep(660,.09,'sine',.12);setTimeout(()=>beep(990,.12,'sine',.12),80)},
 win:()=>[523,659,784,1046].forEach((f,i)=>setTimeout(()=>beep(f,.25,'triangle',.14),i*140)),
 lose:()=>[392,330,262].forEach((f,i)=>setTimeout(()=>beep(f,.3,'triangle',.14),i*180)),
};

/* ---------- Procedural textures ---------- */
function canvasTex(w,h,draw,rx=1,ry=1){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}
const groundTex=()=>canvasTex(512,512,(g,w,h)=>{g.fillStyle='#4a4d4a';g.fillRect(0,0,w,h);
 for(let i=0;i<9000;i++){g.fillStyle=`rgba(${rand(40,110)|0},${rand(42,105)|0},${rand(38,90)|0},.5)`;g.fillRect(rand(0,w),rand(0,h),2,2)}
 g.strokeStyle='rgba(20,20,20,.55)';g.lineWidth=3;for(let i=0;i<=4;i++){g.beginPath();g.moveTo(i*w/4,0);g.lineTo(i*w/4,h);g.stroke();g.beginPath();g.moveTo(0,i*h/4);g.lineTo(w,i*h/4);g.stroke()}
 g.fillStyle='rgba(255,200,60,.5)';for(let i=0;i<8;i++)g.fillRect(20+i*64,h/2-4,34,8)},26,26);
const buildingTex=(base,win)=>canvasTex(256,512,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);
 for(let i=0;i<2600;i++){g.fillStyle=`rgba(0,0,0,${rand(.03,.16)})`;g.fillRect(rand(0,w),rand(0,h),3,3)}
 for(let y=18;y<h-40;y+=52)for(let x=16;x<w-30;x+=46){const lit=Math.random()<.34;
  g.fillStyle=lit?win:'#141a20';g.fillRect(x,y,30,36);g.strokeStyle='rgba(0,0,0,.6)';g.strokeRect(x,y,30,36);
  if(lit){g.fillStyle='rgba(255,255,255,.25)';g.fillRect(x+3,y+3,10,14)}}});
const crateTex=()=>canvasTex(128,128,(g,w,h)=>{g.fillStyle='#6d5a38';g.fillRect(0,0,w,h);g.strokeStyle='#463a22';g.lineWidth=8;
 g.strokeRect(4,4,w-8,h-8);g.beginPath();g.moveTo(0,0);g.lineTo(w,h);g.moveTo(w,0);g.lineTo(0,h);g.stroke()});

/* ---------- Scene ---------- */
function initThree(){
 renderer=new THREE.WebGLRenderer({canvas:$('game'),antialias:true,powerPreference:'high-performance'});
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
 scene=new THREE.Scene();
 camera=new THREE.PerspectiveCamera(74,innerWidth/innerHeight,.08,260);
 clock=new THREE.Clock();
 applyQuality();addEventListener('resize',onResize);
 buildWorld(MISSIONS[0]);
 animate();
}
function applyQuality(){
 const dpr=devicePixelRatio||1;
 let ratio=quality==='low'?1:quality==='high'?Math.min(dpr,2):Math.min(dpr,isTouch?1.6:2);
 renderer.setPixelRatio(ratio);renderer.setSize(innerWidth,innerHeight);
 renderer.shadowMap.enabled=quality!=='low';
 if(sun)sun.castShadow=quality!=='low';
 scene&&scene.traverse(o=>{if(o.material)o.material.needsUpdate=true});
}
function onResize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)}

let worldGroup=null,marker=null,defendRing=null;
function buildWorld(m){
 if(worldGroup){scene.remove(worldGroup)}
 worldGroup=new THREE.Group();scene.add(worldGroup);
 colliders=[];pickups=[];intelItems=[];enemies=[];particles=[];tracers=[];boss=null;
 scene.background=new THREE.Color(m.sky);
 scene.fog=new THREE.Fog(m.fog,34,150);
 scene.add(new THREE.HemisphereLight(0xbdd3ff,0x3a3226,.75));
 sun=new THREE.DirectionalLight(m.sun,2.5);
 sun.position.set(-38,44,-26);sun.castShadow=quality!=='low';
 sun.shadow.mapSize.set(quality==='high'?2048:1024,quality==='high'?2048:1024);
 sun.shadow.camera.left=-58;sun.shadow.camera.right=58;sun.shadow.camera.top=58;sun.shadow.camera.bottom=-58;sun.shadow.camera.far=150;
 worldGroup.add(sun);
 // sun disc + clouds
 const disc=new THREE.Mesh(new THREE.CircleGeometry(7,32),new THREE.MeshBasicMaterial({color:0xffd9a0,fog:false}));
 disc.position.set(-95,34,-120);disc.lookAt(0,4,0);worldGroup.add(disc);
 const cloudMat=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.16,fog:false});
 for(let i=0;i<14;i++){const c=new THREE.Mesh(new THREE.SphereGeometry(rand(6,15),10,8),cloudMat);
  c.scale.y=.28;c.position.set(rand(-120,120),rand(34,55),rand(-130,-60));worldGroup.add(c)}
 // ground
 const ground=new THREE.Mesh(new THREE.PlaneGeometry(150,150),
  new THREE.MeshStandardMaterial({map:groundTex(),roughness:.94,metalness:.02}));
 ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;worldGroup.add(ground);
 // buildings around arena
 const palettes=[['#5d564c','#ffd98a'],['#4c5560','#ffe2a8'],['#655448','#ffd98a'],['#46505c','#cfe6ff'],['#5a4a44','#ffcf87']];
 if(!buildWorld._tex)buildWorld._tex=palettes.map(p=>buildingTex(p[0],p[1]));
 const texCache=buildWorld._tex;
 const addBox=(x,z,w,d,h,mat,shadow=true)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);
  b.position.set(x,h/2,z);b.castShadow=shadow;b.receiveShadow=true;worldGroup.add(b);
  colliders.push({x,z,hw:w/2,hd:d/2,h});return b};
 for(let i=0;i<30;i++){
  const ang=i/30*Math.PI*2+rand(-.06,.06),r=rand(56,72);
  const p=palettes[i%palettes.length];
  const tex=texCache[i%palettes.length];
  addBox(Math.cos(ang)*r,Math.sin(ang)*r,rand(11,18),rand(11,18),rand(15,38),
   new THREE.MeshStandardMaterial({map:tex,roughness:.9}));
 }
 // inner buildings / walls / crates = cover
 const inner=[[-22,-18,14,10,13],[20,-24,12,12,17],[-26,14,12,14,11],[24,18,14,10,15],[-16,-34,16,9,12],[-36,-2,9,16,14],[36,-4,9,16,12],[16,34,18,9,13]];
 inner.forEach(([x,z,w,d,h],i)=>{const p=palettes[i%palettes.length];
  addBox(x,z,w,d,h,new THREE.MeshStandardMaterial({map:texCache[i%palettes.length],roughness:.9}))});
 const crateMat=new THREE.MeshStandardMaterial({map:crateTex(),roughness:.85});
 const barrierMat=new THREE.MeshStandardMaterial({color:0x8a8f94,roughness:.8,metalness:.15});
 for(let i=0;i<26;i++){
  const x=rand(-42,42),z=rand(-42,42);
  if(Math.hypot(x,z-38)<9||inner.some(([bx,bz,bw,bd])=>Math.abs(x-bx)<bw/2+3&&Math.abs(z-bz)<bd/2+3))continue;
  if(i%3===0)addBox(x,z,rand(3,5),.8,1.15,barrierMat);
  else{const s=rand(1.2,2);addBox(x,z,s,s,s,crateMat);if(Math.random()<.4)addBox(x+rand(-.3,.3),z+rand(-.3,.3),s*.8,s*.8,s*1.8,crateMat)}
 }
 // street lights
 const poleMat=new THREE.MeshStandardMaterial({color:0x2c3138,roughness:.6,metalness:.6});
 [[-14,-8],[14,-14],[-16,20],[16,26],[0,0],[-30,-30],[30,8]].forEach(([x,z])=>{
  const pole=new THREE.Mesh(new THREE.CylinderGeometry(.09,.12,5.4,8),poleMat);
  pole.position.set(x,2.7,z);pole.castShadow=true;worldGroup.add(pole);
  const lamp=new THREE.Mesh(new THREE.SphereGeometry(.24,12,10),
   new THREE.MeshStandardMaterial({color:0xffe6b0,emissive:0xffb84d,emissiveIntensity:2.4}));
  lamp.position.set(x,5.5,z);worldGroup.add(lamp);
  const pl=new THREE.PointLight(0xffbe6e,14,17,1.8);pl.position.set(x,5.4,z);worldGroup.add(pl);
 });
 // objective marker
 marker=new THREE.Group();
 const beam=new THREE.Mesh(new THREE.CylinderGeometry(.7,.7,26,18,1,true),
  new THREE.MeshBasicMaterial({color:0x4dff88,transparent:true,opacity:.22,side:THREE.DoubleSide,depthWrite:false}));
 beam.position.y=13;marker.add(beam);
 const ring=new THREE.Mesh(new THREE.RingGeometry(1.6,2.1,36),
  new THREE.MeshBasicMaterial({color:0x4dff88,transparent:true,opacity:.85,side:THREE.DoubleSide}));
 ring.rotation.x=-Math.PI/2;ring.position.y=.06;marker.add(ring);
 marker.visible=false;worldGroup.add(marker);
 defendRing=marker;
 spawnPickups();
}
function spawnPickups(){
 const kinds=[['health',0x2ee66b,'✚'],['armor',0x4da3ff,'🛡'],['ammo',0xffb300,'▰'],['health',0x2ee66b,'✚'],['ammo',0xffb300,'▰'],['armor',0x4da3ff,'🛡']];
 kinds.forEach(([kind,color],i)=>{
  const g=new THREE.Group();
  const box=new THREE.Mesh(new THREE.BoxGeometry(.62,.62,.62),
   new THREE.MeshStandardMaterial({color:0x1b232e,roughness:.4,metalness:.4,emissive:color,emissiveIntensity:.55}));
  box.castShadow=true;g.add(box);
  const core=new THREE.Mesh(new THREE.OctahedronGeometry(.24),
   new THREE.MeshBasicMaterial({color}));core.position.y=.62;g.add(core);
  const ang=i/kinds.length*Math.PI*2;g.position.set(Math.cos(ang)*rand(15,30),.55,Math.sin(ang)*rand(15,30));
  worldGroup.add(g);pickups.push({group:g,kind,taken:false,baseY:.55});
 });
}

/* ---------- Characters ---------- */
function makeSoldier(color,isBoss=false){
 const g=new THREE.Group();const s=isBoss?1.28:1;g.scale.setScalar(s);
 const mat=new THREE.MeshStandardMaterial({color,roughness:.75});
 const dark=new THREE.MeshStandardMaterial({color:0x1c2129,roughness:.8});
 const skin=new THREE.MeshStandardMaterial({color:0xc9976f,roughness:.65});
 const legL=new THREE.Mesh(new THREE.BoxGeometry(.24,.78,.28),dark);legL.position.set(-.17,.39,0);
 const legR=legL.clone();legR.position.x=.17;
 const torso=new THREE.Mesh(new THREE.BoxGeometry(.66,.82,.4),mat);torso.position.y=1.2;
 const vest=new THREE.Mesh(new THREE.BoxGeometry(.72,.55,.48),dark);vest.position.y=1.22;
 const head=new THREE.Mesh(new THREE.SphereGeometry(.27,18,14),skin);head.position.y=1.92;head.name='head';
 const helmet=new THREE.Mesh(new THREE.SphereGeometry(.31,18,10,0,Math.PI*2,0,Math.PI*.55),
  new THREE.MeshStandardMaterial({color:isBoss?0x2a0f14:0x333a33,roughness:.5,metalness:.3}));
 helmet.position.y=1.97;
 const visor=new THREE.Mesh(new THREE.BoxGeometry(.4,.11,.06),
  new THREE.MeshStandardMaterial({color:0x0a0d10,roughness:.2,metalness:.7,emissive:isBoss?0xff2222:0x000000,emissiveIntensity:isBoss?1.6:0}));
 visor.position.set(0,1.94,.26);
 const armL=new THREE.Mesh(new THREE.BoxGeometry(.2,.68,.24),mat);armL.position.set(-.46,1.22,.12);armL.rotation.x=-.9;
 const armR=armL.clone();armR.position.x=.46;
 const gun=new THREE.Group();
 const gb=new THREE.Mesh(new THREE.BoxGeometry(.09,.16,.78),dark);gun.add(gb);
 const barrel=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,.4,8),dark);
 barrel.rotation.x=Math.PI/2;barrel.position.set(0,.04,.55);gun.add(barrel);
 gun.position.set(.3,1.32,.42);
 [legL,legR,torso,vest,head,helmet,armL,armR].forEach(p=>{p.castShadow=true;g.add(p)});
 g.add(visor,gun);
 // health bar
 const barBg=new THREE.Mesh(new THREE.PlaneGeometry(1.05,.13),new THREE.MeshBasicMaterial({color:0x111111,transparent:true,opacity:.65,depthTest:false}));
 barBg.position.y=2.45;barBg.renderOrder=9;
 const barFg=new THREE.Mesh(new THREE.PlaneGeometry(1,.09),new THREE.MeshBasicMaterial({color:isBoss?0xff4444:0x51ff7a,depthTest:false}));
 barFg.position.set(0,2.45,.01);barFg.renderOrder=10;
 g.add(barBg,barFg);
 return{group:g,legL,legR,armL,armR,head,barFg,barBg,gun};
}
function spawnEnemy(x,z,isBoss=false){
 const c=makeSoldier(isBoss?0x57151d:[0x4a4238,0x3d4a3a,0x51463a,0x39434e][enemies.length%4],isBoss);
 c.group.position.set(x,0,z);worldGroup.add(c.group);
 const hp=(isBoss?650:100)*difficulty;
 const e={...c,hp,maxHp:hp,isBoss,state:'patrol',tx:x,tz:z,shootT:rand(.6,1.6),walkT:rand(0,9),dead:false,deadT:0,
  speed:(isBoss?2.5:rand(2.6,3.6))*(0.85+difficulty*.15),dmg:(isBoss?15:8)*difficulty,strafe:Math.random()<.5?1:-1,strafeT:rand(1,3)};
 enemies.push(e);if(isBoss)boss=e;return e;
}
const SPAWNS=[[-18,-16],[16,-18],[0,-26],[-30,-4],[30,-6],[-10,-30],[12,-32],[-34,-20],[34,-20],[0,-12],[-22,2],[22,4]];

/* ---------- Player / viewmodel ---------- */
let gunGroup,muzzleFlash,muzzleLight;
function makeViewmodel(){
 gunGroup=new THREE.Group();
 const dark=new THREE.MeshStandardMaterial({color:0x171c22,roughness:.35,metalness:.75});
 const accent=new THREE.MeshStandardMaterial({color:0x8a5a1e,roughness:.5,metalness:.4});
 const body=new THREE.Mesh(new THREE.BoxGeometry(.075,.14,.62),dark);gunGroup.add(body);
 const barrel=new THREE.Mesh(new THREE.CylinderGeometry(.022,.022,.34,10),dark);
 barrel.rotation.x=Math.PI/2;barrel.position.set(0,.035,.46);gunGroup.add(barrel);
 const mag=new THREE.Mesh(new THREE.BoxGeometry(.06,.2,.1),accent);mag.position.set(0,-.15,.05);mag.rotation.x=.25;gunGroup.add(mag);
 const sight=new THREE.Mesh(new THREE.BoxGeometry(.03,.07,.03),dark);sight.position.set(0,.11,.18);gunGroup.add(sight);
 const grip=new THREE.Mesh(new THREE.BoxGeometry(.06,.17,.08),accent);grip.position.set(0,-.13,-.22);grip.rotation.x=.4;gunGroup.add(grip);
 muzzleFlash=new THREE.Mesh(new THREE.ConeGeometry(.09,.34,8),
  new THREE.MeshBasicMaterial({color:0xffc94d,transparent:true,opacity:0}));
 muzzleFlash.rotation.x=Math.PI/2;muzzleFlash.position.set(0,.035,.78);gunGroup.add(muzzleFlash);
 muzzleLight=new THREE.PointLight(0xffa63d,0,9,2);muzzleLight.position.set(0,.05,.7);gunGroup.add(muzzleLight);
 gunGroup.position.set(.27,-.26,-.55);
 camera.add(gunGroup);scene.add(camera);
}
function newPlayer(){
 return{pos:new THREE.Vector3(0,1.7,40),vel:new THREE.Vector3(),hp:100,armor:50,onGround:true,
  weapon:0,ammo:WEAPONS.map(w=>({mag:w.mag,reserve:w.reserve}))};
}

/* ---------- Mission flow ---------- */
function show(id){['menu','missions','how','briefing','pause','endScreen'].forEach(s=>$(s).classList.toggle('hidden',s!==id));
 if(!id)['menu','missions','how','briefing','pause','endScreen'].forEach(s=>$(s).classList.add('hidden'))}
function refreshMenu(){
 const done=Object.keys(save.scores).length;
 $('continueBtn').classList.toggle('hidden',!(save.unlocked>1&&save.unlocked<=MISSIONS.length));
 if(save.unlocked>1&&save.unlocked<=MISSIONS.length)$('continueBtn').textContent=`▶ متابعة: المهمة ${save.unlocked} — ${MISSIONS[save.unlocked-1].title}`;
 $('progressInfo').textContent=done?`🏆 أكملت ${done} من ${MISSIONS.length} مهام • أفضل نقاط: ${Math.max(...Object.values(save.scores))}`:'';
 $('muteBtn').textContent=save.muted?'🔇 كتم الصوت':'🔊 الصوت';
}
function renderMissions(){
 $('missionList').innerHTML=MISSIONS.map((m,i)=>{
  const locked=i+1>save.unlocked,done=save.scores[i]!=null;
  return`<button class="missionCard ${locked?'locked':''}" data-mission="${i}" ${locked?'disabled':''}>
   <span class="num">${locked?'🔒':i+1}</span><span><b>${m.title}</b> ${done?'<span class="done">✔ مكتملة</span>':''}
   <small>${m.objective}${done?` • نقاطك: ${save.scores[i]}`:''}</small></span></button>`}).join('');
 document.querySelectorAll('[data-mission]').forEach(b=>b.onclick=()=>openBriefing(+b.dataset.mission));
}
function openBriefing(i){
 missionIdx=i;const m=MISSIONS[i];
 $('briefChapter').textContent=`المهمة ${i+1} من ${MISSIONS.length}`;
 $('briefTitle').textContent=m.title;$('briefStory').textContent=m.story;
 $('briefObjective').textContent=m.objective;
 buildWorld(m);player=newPlayer();yaw=0;pitch=0;placeCamera(0);
 show('briefing');state='briefing';
}
function startMission(){
 const m=MISSIONS[missionIdx];
 difficulty=parseFloat($('difficulty').value);quality=$('quality').value;applyQuality();
 buildWorld(m);player=newPlayer();yaw=0;pitch=0;
 score=0;kills=0;shots=0;hits=0;startTime=performance.now();objectiveDone=false;reloading=0;shake=0;
 for(let i=0;i<m.enemies;i++){const s=SPAWNS[i%SPAWNS.length];spawnEnemy(s[0]+rand(-3,3),s[1]+rand(-3,3))}
 if(m.obj==='boss'){spawnEnemy(0,-26,true);document.body.classList.add('boss');$('bossBox').classList.remove('hidden')}
 else{document.body.classList.remove('boss');$('bossBox').classList.add('hidden')}
 if(m.obj==='reach'){marker.position.set(0,0,-40);marker.visible=true}
 if(m.obj==='defend'){defendLeft=45;marker.position.set(0,0,18);marker.visible=true;waveTimer=9}
 if(m.obj==='collect'){
  [[-28,-26],[28,-28],[-30,8],[30,10]].forEach(([x,z])=>{
   const g=new THREE.Group();
   const box=new THREE.Mesh(new THREE.BoxGeometry(.7,.45,.18),
    new THREE.MeshStandardMaterial({color:0x10202e,emissive:0x22d3ee,emissiveIntensity:1.1,roughness:.3}));
   box.castShadow=true;g.add(box);
   const beam=new THREE.Mesh(new THREE.CylinderGeometry(.4,.4,18,14,1,true),
    new THREE.MeshBasicMaterial({color:0x22d3ee,transparent:true,opacity:.18,side:THREE.DoubleSide,depthWrite:false}));
   beam.position.y=9;g.add(beam);g.position.set(x,.8,z);worldGroup.add(g);
   intelItems.push({group:g,taken:false})});
 }
 show(null);$('hud').classList.remove('hidden');document.body.classList.add('playing');
 state='playing';updateHUD();toast(m.objective);audio();
 if(!isTouch)renderer.domElement.requestPointerLock&&renderer.domElement.requestPointerLock();
}
function endMission(win,reason){
 state='ended';document.exitPointerLock&&document.exitPointerLock();
 document.body.classList.remove('playing','boss');$('hud').classList.add('hidden');
 const secs=Math.round((performance.now()-startTime)/1000);
 const acc=shots?Math.round(hits/shots*100):0;
 if(win){score+=500+Math.round(player.hp)*3;
  if(!save.scores[missionIdx]||score>save.scores[missionIdx])save.scores[missionIdx]=score;
  save.unlocked=Math.max(save.unlocked,Math.min(MISSIONS.length,missionIdx+2));persist();sfx.win()}
 else sfx.lose();
 $('endTitle').textContent=win?(missionIdx===MISSIONS.length-1?'🌅 تحررت المدينة!':'✅ اكتملت المهمة'):'💀 سقط العميل صقر';
 $('endText').textContent=reason;
 $('endStats').innerHTML=`🏆 النقاط: <b>${score}</b><br>🎯 إصابات: ${hits}/${shots} (${acc}%) • 💥 قضيت على ${kills}<br>⏱️ الوقت: ${Math.floor(secs/60)}:${String(secs%60).padStart(2,'0')} • ❤️ الصحة المتبقية: ${Math.max(0,Math.round(player.hp))}`;
 $('nextBtn').classList.toggle('hidden',!win||missionIdx>=MISSIONS.length-1);
 show('endScreen');refreshMenu();
}
function toast(t){const el=$('toast');el.textContent=t;el.style.opacity=1;clearTimeout(el._t);el._t=setTimeout(()=>el.style.opacity=0,3200)}

/* ---------- Combat ---------- */
const raycaster=new THREE.Raycaster();
function burst(pos,color,n=14,speed=3.4,size=.09,life=.55){
 for(let i=0;i<n;i++){
  const m=new THREE.Mesh(new THREE.BoxGeometry(size,size,size),new THREE.MeshBasicMaterial({color,transparent:true}));
  m.position.copy(pos);
  const v=new THREE.Vector3(rand(-1,1),rand(-.4,1.2),rand(-1,1)).normalize().multiplyScalar(rand(speed*.4,speed));
  worldGroup.add(m);particles.push({m,v,life:rand(life*.5,life),max:life});
 }
}
function tracer(from,to,color=0xffd98a){
 const geo=new THREE.BufferGeometry().setFromPoints([from,to]);
 const line=new THREE.Line(geo,new THREE.LineBasicMaterial({color,transparent:true,opacity:.85}));
 worldGroup.add(line);tracers.push({line,life:.07});
}
function tryShoot(now){
 const w=WEAPONS[player.weapon],a=player.ammo[player.weapon];
 if(now-lastShot<w.rate||reloading>0)return;
 if(a.mag<=0){beep(220,.06,'square',.08);startReload();lastShot=now;return}
 lastShot=now;a.mag--;shots+=w.pellets;sfx.shot(w);shake=Math.min(.5,shake+w.kick*7);
 muzzleFlash.material.opacity=.95;muzzleFlash.rotation.z=rand(0,6);muzzleLight.intensity=26;
 gunGroup.position.z=-.55+w.kick*1.6;pitch+=w.kick*.55;
 const origin=camera.position.clone();
 for(let p=0;p<w.pellets;p++){
  const dir=new THREE.Vector3(rand(-w.spread,w.spread),rand(-w.spread,w.spread),-1).normalize()
   .applyEuler(new THREE.Euler(pitch,yaw,0,'YXZ'));
  raycaster.set(origin,dir);raycaster.far=160;
  // enemy hit test (sphere head/body)
  let best=null,bestDist=1e9,head=false;
  enemies.forEach(e=>{if(e.dead)return;
   const s=e.isBoss?1.28:1;
   [[new THREE.Vector3(e.group.position.x,1.92*s,e.group.position.z),.34*s,true],
    [new THREE.Vector3(e.group.position.x,1.15*s,e.group.position.z),.55*s,false]].forEach(([c,r,isHead])=>{
    const t=c.clone().sub(origin).dot(dir);if(t<0)return;
    const closest=origin.clone().add(dir.clone().multiplyScalar(t));
    if(closest.distanceTo(c)<r&&t<bestDist){best=e;bestDist=t;head=isHead}});
  });
  // wall distance
  let wallDist=160;
  const hitsW=raycaster.intersectObjects(worldGroup.children.filter(o=>o.isMesh&&o.geometry&&o.geometry.type==='BoxGeometry'),false);
  if(hitsW.length)wallDist=hitsW[0].distance;
  const end=origin.clone().add(dir.clone().multiplyScalar(Math.min(best?bestDist:160,wallDist)));
  const muzzle=new THREE.Vector3();muzzleFlash.getWorldPosition(muzzle);
  tracer(muzzle,end);
  if(best&&bestDist<=wallDist){
   hits++;const dmg=w.dmg*(head?2.1:1)*clamp(1-bestDist/220,.45,1);
   damageEnemy(best,dmg,head,end);
  }else if(wallDist<160)burst(end,0xcbb98a,7,2,.06,.4);
 }
 updateHUD();
}
function damageEnemy(e,dmg,head,pos){
 e.hp-=dmg;e.state='chase';
 burst(pos,head?0xffd54a:0xff8a65,head?18:10,3,.08,.45);
 $('hitmarker').style.opacity=1;$('hitmarker').style.color=head?'#ffd54a':'#fff';
 setTimeout(()=>$('hitmarker').style.opacity=0,90);sfx.hit();
 score+=head?25:10;
 if(e.hp<=0&&!e.dead){
  e.dead=true;e.deadT=0;kills++;score+=e.isBoss?1000:150;sfx.kill();
  burst(e.group.position.clone().setY(1.2),0xffb300,26,4.4,.11,.8);
  toast(e.isBoss?'⚔️ سقط القائد «الظل»!':`💥 قضيت على عدو (${kills})`);
  if(Math.random()<.35)dropPickup(e.group.position);
  checkObjective();
 }
 updateHUD();
}
function dropPickup(pos){
 const kind=['health','ammo','armor'][Math.floor(Math.random()*3)];
 const color={health:0x2ee66b,ammo:0xffb300,armor:0x4da3ff}[kind];
 const g=new THREE.Group();
 const box=new THREE.Mesh(new THREE.BoxGeometry(.62,.62,.62),
  new THREE.MeshStandardMaterial({color:0x1b232e,emissive:color,emissiveIntensity:.6,roughness:.4}));
 g.add(box);g.position.set(pos.x,.55,pos.z);worldGroup.add(g);
 pickups.push({group:g,kind,taken:false,baseY:.55});
}
function hurtPlayer(dmg){
 if(state!=='playing')return;
 const absorbed=Math.min(player.armor,dmg*.6);player.armor-=absorbed;player.hp-=(dmg-absorbed);
 $('damageFlash').style.opacity=1;setTimeout(()=>$('damageFlash').style.opacity=0,140);
 shake=Math.min(.7,shake+.22);sfx.hurt();updateHUD();
 if(player.hp<=0)endMission(false,'أصابتك نيران العصابة… لكن المدينة ما زالت تنتظر من يحررها. حاول مجدداً يا صقر.');
}
function startReload(){
 const w=WEAPONS[player.weapon],a=player.ammo[player.weapon];
 if(reloading>0||a.mag>=w.mag||a.reserve<=0)return;
 reloading=1.35;sfx.reload();$('reloadHint').textContent='جارٍ التلقيم…';
}
function switchWeapon(i){
 if(i===player.weapon||reloading>0)return;player.weapon=i;sfx.reload();
 gunGroup.scale.setScalar(i===2?1.18:i===1?.78:1);updateHUD();toast('🔫 '+WEAPONS[i].name);
}
function checkObjective(){
 if(objectiveDone||state!=='playing')return;
 const m=MISSIONS[missionIdx],alive=enemies.filter(e=>!e.dead).length;
 if(m.obj==='eliminate'&&alive===0)completeMission('طُهّر الحي القديم، وبدأ الأهالي يخرجون من بيوتهم بحذر… ثم بفرح.');
 if(m.obj==='boss'&&boss&&boss.dead)completeMission('سقط «الظل» مع أول ضوء للفجر. المدينة حرة، وأنت بطلها يا صقر. 🌅');
}
function completeMission(reason){if(objectiveDone)return;objectiveDone=true;setTimeout(()=>{if(state==='playing')endMission(true,reason)},700)}

/* ---------- HUD ---------- */
function updateHUD(){
 if(!player)return;const w=WEAPONS[player.weapon],a=player.ammo[player.weapon];
 $('hpNum').textContent=Math.max(0,Math.round(player.hp));
 $('armorNum').textContent=Math.round(player.armor);
 $('hpBar').style.width=clamp(player.hp,0,100)+'%';
 $('hpBar').style.background=player.hp<30?'linear-gradient(90deg,#b71c1c,#ff7043)':'';
 $('armorBar').style.width=clamp(player.armor,0,100)+'%';
 $('weaponName').textContent=w.name;$('ammoMag').textContent=a.mag;$('ammoReserve').textContent=a.reserve;
 $('ammoMag').style.color=a.mag===0?'#ff5252':'#fff';
 $('reloadHint').textContent=reloading>0?'جارٍ التلقيم…':(a.mag===0?'اضغط R / ↻ للتلقيم':'R لإعادة التلقيم');
 $('score').textContent=score;
 const m=MISSIONS[missionIdx];$('objectiveText').textContent=m.objective;
 const alive=enemies.filter(e=>!e.dead).length;
 $('objectiveProg').textContent=
  m.obj==='eliminate'?`الأعداء المتبقون: ${alive}`:
  m.obj==='collect'?`جمعت ${intelItems.filter(i=>i.taken).length} من ٤`:
  m.obj==='defend'?`الوقت المتبقي: ${Math.ceil(Math.max(0,defendLeft))} ثانية • أعداء: ${alive}`:
  m.obj==='boss'?(boss&&!boss.dead?`حرّاس متبقون: ${alive-1}`:''):`أعداء في المنطقة: ${alive}`;
 if(boss&&!boss.dead)$('bossBar').style.width=clamp(boss.hp/boss.maxHp*100,0,100)+'%';
}
function drawMinimap(){
 const c=$('minimap').getContext('2d'),S=132,cx=S/2,cy=S/2,scale=S/110;
 c.clearRect(0,0,S,S);
 c.fillStyle='rgba(16,26,18,.85)';c.beginPath();c.arc(cx,cy,cx,0,7);c.fill();
 c.fillStyle='rgba(255,255,255,.16)';
 colliders.forEach(b=>{if(b.h>3)c.fillRect(cx+(b.x-b.hw)*scale,cy+(b.z-b.hd)*scale,b.hw*2*scale,b.hd*2*scale)});
 const dot=(x,z,color,r=3.4)=>{c.fillStyle=color;c.beginPath();c.arc(cx+x*scale,cy+z*scale,r,0,7);c.fill()};
 pickups.filter(p=>!p.taken).forEach(p=>dot(p.group.position.x,p.group.position.z,'#69f0ae',2.4));
 intelItems.filter(i=>!i.taken).forEach(i=>dot(i.group.position.x,i.group.position.z,'#22d3ee',4));
 if(marker.visible)dot(marker.position.x,marker.position.z,'#4dff88',4.5);
 enemies.filter(e=>!e.dead).forEach(e=>dot(e.group.position.x,e.group.position.z,e.isBoss?'#ff1744':'#ff7043',e.isBoss?5:3.4));
 // player arrow
 c.save();c.translate(cx+player.pos.x*scale,cy+player.pos.z*scale);c.rotate(-yaw);
 c.fillStyle='#fff';c.beginPath();c.moveTo(0,-7);c.lineTo(4.5,5);c.lineTo(-4.5,5);c.closePath();c.fill();c.restore();
 const dirs=['شمال','شمال شرق','شرق','جنوب شرق','جنوب','جنوب غرب','غرب','شمال غرب'];
 let a=((-yaw)%(Math.PI*2)+Math.PI*2)%(Math.PI*2);
 $('compass').textContent='🧭 '+dirs[Math.round(a/(Math.PI/4))%8];
}

/* ---------- Movement & AI ---------- */
function collide(pos,r=.55){
 pos.x=clamp(pos.x,-48,48);pos.z=clamp(pos.z,-48,48);
 colliders.forEach(b=>{if(b.h<1.4)return; // low cover can be stepped over visually blocked only partially
  const dx=pos.x-b.x,dz=pos.z-b.z;
  if(Math.abs(dx)<b.hw+r&&Math.abs(dz)<b.hd+r){
   const px=b.hw+r-Math.abs(dx),pz=b.hd+r-Math.abs(dz);
   if(px<pz)pos.x=b.x+Math.sign(dx||1)*(b.hw+r);else pos.z=b.z+Math.sign(dz||1)*(b.hd+r);
  }});
}
function placeCamera(dt){
 camera.position.copy(player.pos);
 camera.rotation.order='YXZ';
 shake=Math.max(0,shake-dt*2.2);
 camera.rotation.y=yaw+rand(-shake,shake)*.03;
 camera.rotation.x=pitch+rand(-shake,shake)*.03;
 camera.rotation.z=rand(-shake,shake)*.02;
 if(gunGroup){gunGroup.position.z+=(-.55-gunGroup.position.z)*Math.min(1,dt*11);
  gunGroup.position.y=-.26+Math.sin(performance.now()*.006)*((keys.KeyW||keys.KeyA||keys.KeyS||keys.KeyD||joy.x||joy.y)?.012:.003)}
 if(muzzleFlash)muzzleFlash.material.opacity=Math.max(0,muzzleFlash.material.opacity-dt*14);
 if(muzzleLight)muzzleLight.intensity=Math.max(0,muzzleLight.intensity-dt*260);
}
function updatePlayer(dt){
 const sprint=keys.ShiftLeft||keys.ShiftRight;
 const speed=sprint?8.4:5.4;
 let ix=(keys.KeyD?1:0)-(keys.KeyA?1:0)+joy.x;
 let iz=(keys.KeyS?1:0)-(keys.KeyW?1:0)+joy.y;
 const len=Math.hypot(ix,iz);if(len>1){ix/=len;iz/=len}
 const sin=Math.sin(yaw),cos=Math.cos(yaw);
 player.pos.x+=(ix*cos+iz*sin)*speed*dt;
 player.pos.z+=(-ix*sin+iz*cos)*speed*dt;
 if((keys.Space)&&player.onGround){player.vel.y=5.6;player.onGround=false}
 player.vel.y-=15*dt;player.pos.y+=player.vel.y*dt;
 if(player.pos.y<=1.7){player.pos.y=1.7;player.vel.y=0;player.onGround=true}
 collide(player.pos);
 if(reloading>0){reloading-=dt;
  if(reloading<=0){const w=WEAPONS[player.weapon],a=player.ammo[player.weapon];
   const need=w.mag-a.mag,take=Math.min(need,a.reserve);a.mag+=take;a.reserve-=take;updateHUD()}}
 if(firing&&(WEAPONS[player.weapon].auto||isTouch))tryShoot(performance.now());
 // pickups
 pickups.forEach(p=>{if(p.taken)return;
  p.group.rotation.y+=dt*2;p.group.position.y=p.baseY+Math.sin(performance.now()*.004+p.group.position.x)*.12;
  if(p.group.position.distanceTo(player.pos)<1.7){
   p.taken=true;p.group.visible=false;sfx.pickup();
   if(p.kind==='health'){player.hp=clamp(player.hp+45,0,100);toast('✚ +٤٥ صحة')}
   if(p.kind==='armor'){player.armor=clamp(player.armor+50,0,100);toast('🛡 +٥٠ درع')}
   if(p.kind==='ammo'){player.ammo.forEach((a,i)=>a.reserve+=WEAPONS[i].mag*2);toast('▰ ذخيرة إضافية لكل الأسلحة')}
   score+=30;updateHUD()}});
 // intel
 intelItems.forEach(i=>{if(i.taken)return;i.group.rotation.y+=dt*1.6;
  if(i.group.position.distanceTo(player.pos)<2){i.taken=true;i.group.visible=false;sfx.pickup();score+=250;
   const got=intelItems.filter(x=>x.taken).length;toast(`💾 وحدة معلومات ${got} من ٤`);updateHUD();
   if(got===4)completeMission('الملفات كاملة! عرفنا مخبأ «الظل»… حان وقت المواجهة الأخيرة.')}});
 // reach objective
 const m=MISSIONS[missionIdx];
 if(m.obj==='reach'&&Math.hypot(player.pos.x-marker.position.x,player.pos.z-marker.position.z)<3)
  completeMission('وصلتَ إلى البرج وأرسلتَ الإشارة. رفاقك في الطريق… لكن العصابة عرفت موقعك.');
 if(m.obj==='defend'){
  const inZone=Math.hypot(player.pos.x-marker.position.x,player.pos.z-marker.position.z)<11;
  if(inZone)defendLeft-=dt;else if(Math.random()<dt*.5)toast('⚠️ عد إلى منطقة الدفاع عند المستشفى!');
  waveTimer-=dt;
  if(waveTimer<=0&&defendLeft>0){waveTimer=11;
   for(let i=0;i<3;i++){const s=SPAWNS[Math.floor(rand(0,SPAWNS.length))];spawnEnemy(s[0],s[1])}
   toast('🌊 موجة جديدة تهاجم المستشفى!')}
  if(defendLeft<=0)completeMission('وصلت قافلة الإخلاء ونجا الجرحى بفضلك. المستشفى آمن… الآن إلى ملفات الظل.');
  updateHUD();
 }
}
function updateEnemies(dt){
 enemies.forEach(e=>{
  const p=e.group.position;
  e.barBg.lookAt(camera.position);e.barFg.lookAt(camera.position);
  e.barFg.scale.x=clamp(e.hp/e.maxHp,0,1);
  e.barFg.position.x=-(1-e.barFg.scale.x)*.5;
  if(e.dead){e.deadT+=dt;e.group.rotation.x=Math.max(-Math.PI/2,e.group.rotation.x-dt*4);
   e.group.position.y=Math.max(-.4,e.group.position.y-dt*.25);
   e.barBg.visible=e.barFg.visible=false;
   if(e.deadT>2.6)e.group.visible=false;return}
  const dx=player.pos.x-p.x,dz=player.pos.z-p.z,dist=Math.hypot(dx,dz);
  if(dist<42)e.state='chase';
  let mx=0,mz=0,moving=false;
  if(e.state==='patrol'){
   if(Math.hypot(e.tx-p.x,e.tz-p.z)<2||Math.random()<dt*.08){e.tx=p.x+rand(-16,16);e.tz=p.z+rand(-16,16)}
   const d=Math.hypot(e.tx-p.x,e.tz-p.z)||1;mx=(e.tx-p.x)/d;mz=(e.tz-p.z)/d;moving=true;
   e.group.rotation.y=Math.atan2(mx,mz);
  }else{
   e.group.rotation.y=Math.atan2(dx,dz);
   const want=e.isBoss?11:13;
   if(dist>want){mx=dx/dist;mz=dz/dist;moving=true}
   else{e.strafeT-=dt;if(e.strafeT<=0){e.strafe*=-1;e.strafeT=rand(1.2,3)}
    mx=(-dz/dist)*e.strafe*.55;mz=(dx/dist)*e.strafe*.55;moving=true}
   e.shootT-=dt;
   if(dist<38&&e.shootT<=0){
    e.shootT=rand(.85,1.7)/difficulty;sfx.enemyShot();
    const from=p.clone().setY(1.35*(e.isBoss?1.28:1));
    const spread=clamp(dist*.012,.25,1.5)*(e.isBoss?.6:1);
    const to=player.pos.clone().add(new THREE.Vector3(rand(-spread,spread),rand(-.35,.25),rand(-spread,spread)));
    tracer(from,to,0xff9e7a);burst(from,0xffc94d,3,1.4,.06,.18);
    if(to.distanceTo(player.pos)<1.05)hurtPlayer(e.dmg*rand(.7,1.25));
   }
  }
  if(moving){p.x+=mx*e.speed*dt;p.z+=mz*e.speed*dt;collide(p,.6);e.walkT+=dt*8;
   e.legL.rotation.x=Math.sin(e.walkT)*.65;e.legR.rotation.x=-Math.sin(e.walkT)*.65;
   e.armL.rotation.x=-.9+Math.sin(e.walkT)*.18;e.armR.rotation.x=-.9-Math.sin(e.walkT)*.18;
  }else{e.legL.rotation.x*=.8;e.legR.rotation.x*=.8}
 });
}
function updateFx(dt){
 particles=particles.filter(p=>{p.life-=dt;p.v.y-=7*dt;p.m.position.addScaledVector(p.v,dt);
  p.m.material.opacity=clamp(p.life/p.max,0,1);p.m.rotation.x+=dt*6;
  if(p.life<=0){worldGroup.remove(p.m);return false}return true});
 tracers=tracers.filter(t=>{t.life-=dt;t.line.material.opacity=clamp(t.life/.07,0,1)*.85;
  if(t.life<=0){worldGroup.remove(t.line);return false}return true});
 if(marker.visible)marker.rotation.y+=dt*.8;
}

/* ---------- Input ---------- */
addEventListener('keydown',e=>{
 keys[e.code]=true;
 if(state==='playing'){
  if(e.code==='KeyR')startReload();
  if(e.code==='Digit1')switchWeapon(0);
  if(e.code==='Digit2')switchWeapon(1);
  if(e.code==='Digit3')switchWeapon(2);
  if(e.code==='KeyP'||e.code==='Escape')pauseGame();
  if(e.code==='Space')e.preventDefault();
 }else if(state==='paused'&&(e.code==='KeyP'||e.code==='Escape'))resumeGame();
});
addEventListener('keyup',e=>keys[e.code]=false);
document.addEventListener('mousemove',e=>{
 if(state!=='playing'||document.pointerLockElement!==renderer.domElement)return;
 yaw-=e.movementX*.0021;pitch=clamp(pitch-e.movementY*.0021,-1.25,1.25);
});
document.addEventListener('mousedown',e=>{
 if(state!=='playing'||isTouch)return;
 if(document.pointerLockElement!==renderer.domElement){renderer.domElement.requestPointerLock();return}
 if(e.button===0){firing=true;tryShoot(performance.now())}
});
document.addEventListener('mouseup',()=>firing=false);
document.addEventListener('pointerlockchange',()=>{
 if(state==='playing'&&!isTouch&&document.pointerLockElement!==renderer.domElement&&!objectiveDone)pauseGame();
});
/* Touch: joystick + look + buttons */
function bindTouch(){
 const joyEl=$('joystick'),stick=$('stick');
 const setStick=(dx,dy)=>{stick.style.transform=`translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px))`};
 joyEl.addEventListener('touchstart',e=>{e.preventDefault();joy.id=e.changedTouches[0].identifier},{passive:false});
 addEventListener('touchmove',e=>{
  for(const t of e.changedTouches){
   if(t.identifier===joy.id){
    const r=joyEl.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
    let dx=t.clientX-cx,dy=t.clientY-cy;const d=Math.hypot(dx,dy),max=44;
    if(d>max){dx*=max/d;dy*=max/d}
    joy.x=dx/max;joy.y=dy/max;setStick(dx,dy);
   }else if(t.identifier===lookTouch.id&&state==='playing'){
    yaw-=(t.clientX-lookTouch.lx)*.0052;
    pitch=clamp(pitch-(t.clientY-lookTouch.ly)*.0052,-1.25,1.25);
    lookTouch.lx=t.clientX;lookTouch.ly=t.clientY;
   }
  }
  if(state==='playing')e.preventDefault();
 },{passive:false});
 const endTouch=e=>{for(const t of e.changedTouches){
   if(t.identifier===joy.id){joy.id=null;joy.x=joy.y=0;setStick(0,0)}
   if(t.identifier===lookTouch.id)lookTouch.id=null}};
 addEventListener('touchend',endTouch);addEventListener('touchcancel',endTouch);
 renderer.domElement.addEventListener('touchstart',e=>{
  for(const t of e.changedTouches)
   if(t.clientX>innerWidth*.38&&lookTouch.id===null){lookTouch.id=t.identifier;lookTouch.lx=t.clientX;lookTouch.ly=t.clientY}
 },{passive:true});
 const hold=(id,on,off)=>{const el=$(id);
  el.addEventListener('touchstart',e=>{e.preventDefault();e.stopPropagation();on()},{passive:false});
  el.addEventListener('touchend',e=>{e.preventDefault();off&&off()},{passive:false});
  el.addEventListener('mousedown',e=>{e.stopPropagation();on()});
  el.addEventListener('mouseup',()=>off&&off())};
 hold('fireBtn',()=>{firing=true;tryShoot(performance.now())},()=>firing=false);
 hold('jumpBtn',()=>keys.Space=true,()=>keys.Space=false);
 hold('reloadBtn',()=>startReload());
 hold('weaponBtn',()=>switchWeapon((player.weapon+1)%3));
}
function pauseGame(){if(state!=='playing')return;state='paused';firing=false;
 document.exitPointerLock&&document.exitPointerLock();show('pause')}
function resumeGame(){if(state!=='paused')return;state='playing';show(null);
 if(!isTouch)renderer.domElement.requestPointerLock&&renderer.domElement.requestPointerLock()}
function quitToMenu(){state='menu';firing=false;document.body.classList.remove('playing','boss');
 $('hud').classList.add('hidden');buildWorld(MISSIONS[0]);player=newPlayer();refreshMenu();show('menu')}

/* ---------- Main loop ---------- */
let fpsAcc=0,fpsN=0,fpsT=0;
function animate(){
 requestAnimationFrame(animate);
 const dt=Math.min(clock.getDelta(),.05);
 if(state==='playing'){
  updatePlayer(dt);updateEnemies(dt);updateFx(dt);placeCamera(dt);drawMinimap();
  // auto quality: drop pixel ratio if slow
  if(quality==='auto'){fpsAcc+=dt;fpsN++;fpsT+=dt;
   if(fpsT>3){const avg=fpsAcc/fpsN;fpsAcc=fpsN=fpsT=0;
    if(avg>.034&&renderer.getPixelRatio()>1){renderer.setPixelRatio(1);renderer.setSize(innerWidth,innerHeight)}}}
 }else if(state==='menu'||state==='briefing'||state==='ended'){
  menuCamT+=dt*.07;
  camera.position.set(Math.sin(menuCamT)*30,9+Math.sin(menuCamT*2.3)*2.2,Math.cos(menuCamT)*30);
  camera.lookAt(0,3.2,0);
  enemies.forEach(e=>{if(!e.dead){e.walkT+=dt*5;e.legL.rotation.x=Math.sin(e.walkT)*.5;e.legR.rotation.x=-Math.sin(e.walkT)*.5}});
  updateFx(dt);
 }
 renderer.render(scene,camera);
}

/* ---------- UI wiring ---------- */
function init(){
 try{
  initThree();player=newPlayer();makeViewmodel();bindTouch();refreshMenu();
  $('quality').onchange=e=>{quality=e.target.value;applyQuality()};
  $('muteBtn').onclick=()=>{save.muted=!save.muted;persist();refreshMenu();if(!save.muted)sfx.pickup()};
  $('startBtn').onclick=()=>{audio();openBriefing(0)};
  $('continueBtn').onclick=()=>{audio();openBriefing(Math.min(save.unlocked,MISSIONS.length)-1)};
  $('missionsBtn').onclick=()=>{renderMissions();show('missions')};
  $('howBtn').onclick=()=>show('how');
  document.querySelectorAll('[data-back]').forEach(b=>b.onclick=()=>{state='menu';refreshMenu();show('menu')});
  $('deployBtn').onclick=startMission;
  $('pauseBtn').onclick=pauseGame;
  $('resumeBtn').onclick=resumeGame;
  $('restartBtn').onclick=()=>openBriefing(missionIdx);
  $('quitBtn').onclick=quitToMenu;
  $('retryBtn').onclick=()=>openBriefing(missionIdx);
  $('nextBtn').onclick=()=>openBriefing(Math.min(missionIdx+1,MISSIONS.length-1));
  $('endMenuBtn').onclick=quitToMenu;
  window.__game={get state(){return state},startMission,openBriefing,
   get player(){return player},get enemies(){return enemies},tryShoot,switchWeapon,
   setYaw:v=>yaw=v,setPitch:v=>pitch=v,get score(){return score},MISSIONS};
 }catch(err){
  console.error(err);
  document.querySelector('.tagline').textContent='تعذّر تشغيل الرسوم ثلاثية الأبعاد على هذا الجهاز/المتصفح. جرّب متصفحاً حديثاً مع تفعيل WebGL.';
 }
}
init();
