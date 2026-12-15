import {setupCatalog} from './assets/catalog.js';
import { sceneRoute } from './assets/scene-controls.js';
import * as THREE from 'three';
import { audioDebug, bands, connect, meter, onRadioState, radio, radioActive, rs, secondary, siteSettings, toggleRadio } from './assets/live-radio.js';
import { createConductorCanvas } from './assets/conductor-canvas.js';
import { prepareChatPhoto, chatPhotoUrl } from './assets/chat-ui.js';
const PW=2688, PH=1520, ASP=PW/PH, FPS=24;
const q=new URLSearchParams(location.search);if(location.hash==='#intro'||location.hash==='#motion')q.set('intro','');
const DEBUG=q.has('debug');
// Let the timed route settle own snapping while the camera catches up with native scrolling.
document.documentElement.classList.add('nosnap');
let REDUCE=false;
const $=s=>document.querySelector(s);
const H264=document.createElement('video').canPlayType('video/mp4; codecs="avc1.42E01E"')!=='';
const AAC=document.createElement('audio').canPlayType('audio/mp4; codecs="mp4a.40.2"')!=='';
const vsrc=n=>`assets/${n}.${H264?'mp4':'webm'}`;
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const sstep=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
const lerp=(a,b,t)=>a+(b-a)*t;

// ---- route in viewport heights: stop · flight · stop · flight · stop
// after the conductor, the announce and «Участие»: predictions, playlist, the memory box (closed, then the lid opens
// with the scroll) and the theatre post at the end of the aisle
// flight lengths follow how far the camera travels (travel^0.6), so the speed of the camera is about the same in every flight
const RT={f1a:.12,f1b:1.57,f2a:2.27,f2b:3.49,f3a:3.99,f3b:5.82,f4a:6.32,f4b:7.94,f5a:8.44,f5b:9.71,f6a:10.21,f6b:11.88,la:11.96,lb:12.76,f7a:13.26,f7b:14.69,fin:15.49,end:16.19};
// after the post the curtain closes over the hall (0.8 of a screen): the farewell gets a short scroll interval before the next cycle
const CONTENT=await siteSettings;
const STOP={main:0,orch:RT.f1b,ann:RT.f2b,part:RT.f3b,pred:RT.f4b,play:RT.f5b,memo:RT.lb,mail:RT.f7b,fin:RT.fin};
const ORDER=Object.keys(STOP);
const route=sceneRoute(STOP,RT.end,CONTENT);
const MEMO_ON=route.enabled('memo');
const constrained=()=>navigator.connection?.saveData||['slow-2g','2g','3g'].includes(navigator.connection?.effectiveType);
const scenePosition=(y=scrollY)=>route.sceneAt(y/routeHeight);
const scenePixel=s=>Math.round(route.positionAt(s)*routeHeight);
const track=$('#track');
if(window.history&&'scrollRestoration' in window.history)window.history.scrollRestoration='manual';
scrollTo({top:0,behavior:'instant'});
let routeHeight=innerHeight;
function sizeTrack(){
  track.style.height=(route.end*routeHeight+innerHeight)+'px';
  for(const k of ORDER){
    let el=$('#snap-'+k);
    if(!el){el=document.createElement('div');el.className='snap';el.id='snap-'+k;track.append(el);}
    el.style.top=scenePixel(STOP[k])+'px';
    el.style.display=!route.enabled(k)?'none':'';
  }
}
sizeTrack();
let navUntil=0,orchSeen=false,orchStay=0;
let chatSeen=false,chatHoldUntil=0,finalAt=0,restarting=false,cycleIntro=false;
let settleT=0,touching=false,lastY=scrollY,gateHold=0,chatBlurTimer=0;
let sceneTouch=null, magnet=null;
const INTO={orch:'f1',ann:'f2',part:'f3',pred:'f4',play:'f5',memo:'lid',mail:'f7'};
function goTo(k){
  if(!route.enabled(k))return;
  clearTimeout(settleT);
  clearTimeout(chatBlurTimer);
  magnet=null;
  if(freezeS!=null)unfreezeChat();
  chatHoldUntil=0;
  gateHold=0;
  if(NOGL){
    finishStillCurtain();
    const jump=REDUCE||Math.abs(ORDER.indexOf(k)-ORDER.indexOf(zone))>=2;
    navUntil=performance.now()+(jump?250:800);
    $('#still-'+k)?.scrollIntoView({block:'start',behavior:jump?'instant':'smooth'});
    return;
  }
  navUntil=performance.now()+1800;
  if(intro.on)finishIntro();
  const far=Math.abs(ORDER.indexOf(k)-ORDER.indexOf(zone))>=2&&Math.abs(STOP[k]-scenePosition())>1;
  if(k==='ann'||k==='part')warmNut();
  if(INTO[k])prioritizeFlight(INTO[k]);
  if(k==='memo'){prioritizeFlight('f6');loadPlate('memoC');}
  if(typeof loadPlate==='function')loadPlate(k);
  if(k!=='main')orchSeen=true;
  if((far||XF.mode)&&travel(k))return;
  if(route.crossesGap(sR,STOP[k])){sR=STOP[k];scrollTo({top:scenePixel(sR),behavior:'instant'});return;}
  scrollTo({top:scenePixel(STOP[k]),behavior:REDUCE?'instant':'smooth'});
}

function isChatInput(target){return target?.closest?.('#chat,#licard-support');}
addEventListener('keydown',e=>{
  if(performance.now()<Math.max(gateHold,chatHoldUntil)&&['PageDown','ArrowDown',' ','End'].includes(e.key)&&!e.shiftKey&&!isChatInput(e.target))e.preventDefault();
});
const NOSETTLE=q.has('nosettle')||q.has('nosnap');
function scheduleSettle(){
  if(skipSettle()||touching||freezeS!=null)return;
  clearTimeout(settleT);
  settleT=setTimeout(settle,210);
}
function skipSettle(){return NOSETTLE||NOGL||intro.on||XF.mode||performance.now()<Math.max(navUntil,chatHoldUntil,gateHold);}
function settle(){
  if(skipSettle()||touching||freezeS!=null)return;
  const s=scenePosition();
  let nearest=null,distance=.25;
  for(const k of ORDER){
    if(!route.enabled(k))continue;
    const d=Math.abs(STOP[k]-s);
    if(d<distance){nearest=k;distance=d;}
  }
  // Beyond the final stop the scroll is continuing into the next cycle, not settling back.
  if(nearest&&distance>.004&&s<=RT.fin+.04)goTo(nearest);
}
const supportOpen=()=>Boolean($('#licard-support')?.shadowRoot?.querySelector('.chat-panel'));
function routeInputBlocked(){return supportOpen()||NOSETTLE||sheetKind||ticketOpen||menuOpen||!$('#wish').hidden||freezeS!=null;}
function touchRouteBlocked(target){
  return routeInputBlocked()||target?.closest?.('#chat-feed,#chat-form,#chat-latest,#sheet,#ticket,#wish,#top,#pult,#menu,#licard-support,textarea,input,select,[contenteditable]');
}
// A mouse notch or one trackpad gesture advances one scene. Consume momentum
// until the wheel goes idle so its tail cannot advance a second scene.
let wheelAt=-Infinity,wheelDistance=0,wheelUsed=false;
addEventListener('wheel',e=>{
  if(e.ctrlKey||e.defaultPrevented||!e.cancelable||!e.deltaY||Math.abs(e.deltaX)>=Math.abs(e.deltaY))return;
  if(routeInputBlocked()||e.target?.closest?.('#chat-feed,#chat-form,#chat-latest,#licard-support,textarea,input,select,[contenteditable]'))return;
  const cards=e.target?.closest?.('#part-cards');
  if(cards&&cards.scrollHeight>cards.clientHeight+1)return;
  e.preventDefault();
  const now=performance.now();
  if(now-wheelAt>180){
    wheelDistance=0;
    wheelUsed=false;
  }
  wheelAt=now;
  if(wheelUsed||magnet||XF.mode||restarting||cycleIntro||(NOGL&&!intro.on&&now<navUntil)){
    wheelUsed=true;
    return;
  }
  wheelDistance+=e.deltaY;
  if(e.deltaMode===0&&Math.abs(wheelDistance)<18)return;
  wheelUsed=true;
  clearTimeout(settleT);
  magnetStep(Math.sign(wheelDistance));
},{passive:false});
addEventListener('touchstart',e=>{
  touching=true;
  clearTimeout(settleT);
  sceneTouch=e.touches.length===1&&!touchRouteBlocked(e.target)
    ?{x:e.touches[0].clientX,y:e.touches[0].clientY,dy:0,vertical:false}:null;
},{passive:true});
addEventListener('touchmove',e=>{
  if(!sceneTouch)return;
  if(e.touches.length!==1){sceneTouch=null;return;}
  const dx=e.touches[0].clientX-sceneTouch.x,dy=sceneTouch.y-e.touches[0].clientY;
  if(!sceneTouch.vertical&&Math.abs(dx)>Math.abs(dy)&&Math.abs(dx)>6){sceneTouch=null;return;}
  if(sceneTouch.vertical||Math.abs(dy)>4){
    sceneTouch.vertical=true;
    sceneTouch.dy=dy;
    if(e.cancelable)e.preventDefault();
    else sceneTouch=null;
  }
},{passive:false});
function magnetStep(direction){
  if(restarting||cycleIntro||XF.mode||magnet)return;
  if(intro.on)finishIntro();
  if(NOGL&&document.body.classList.contains('intro'))finishStillCurtain();
  const keys=route.keys;
  const position=scenePosition();
  const from=NOGL?zone:keys.reduce((a,b)=>Math.abs(STOP[b]-position)<Math.abs(STOP[a]-position)?b:a);
  const target=keys[keys.indexOf(from)+direction];
  if(!target){if(direction>0&&keys.length>1)restart();return;}
  if(NOGL||route.crossesGap(STOP[from],STOP[target])){goTo(target);return;}
  const now=performance.now(), to=STOP[target];
  navUntil=now+1200;
  if(target==='ann'||target==='part')warmNut();
  if(INTO[target])prioritizeFlight(INTO[target]);
  if(target==='memo')prioritizeFlight('f6');
  loadPlate(target);
  if(target==='mail')chatSeen=true;
  if(target==='fin')loadCurtain();
  if(target!=='main')orchSeen=true;
  const flights=Object.entries(FL).filter(([,f])=>f.b>Math.min(sR,to)&&f.a<Math.max(sR,to));
  for(const [key] of flights)prioritizeFlight(key);
  magnet=REDUCE?null:{from:sR,to,start:now,elapsed:0,next:null,flights,withoutVideo:new Set(),
    duration:target==='fin'||from==='fin'?600:flights.length>1?1120:900};
  scrollTo({top:scenePixel(to),behavior:'instant'});
}
function finishTouch(e){
  const gesture=sceneTouch;
  sceneTouch=null;
  touching=false;
  if(e.type==='touchend'&&gesture?.vertical&&Math.abs(gesture.dy)>=22&&!touchRouteBlocked(e.target)){
    magnetStep(Math.sign(gesture.dy));
  }else scheduleSettle();
}
addEventListener('touchend',finishTouch,{passive:true});
addEventListener('touchcancel',finishTouch,{passive:true});
addEventListener('scroll',()=>{
  const now=performance.now(),y=scrollY,previous=lastY;
  lastY=y;
  if(holdAtChat(y,previous,now)||NOGL)return;
  if(route.enabled('orch')&&!NOSETTLE&&!orchSeen&&!REDUCE&&!intro.on&&!XF.mode&&now>navUntil&&scenePosition(previous)<STOP.orch+.02&&scenePosition(y)>STOP.orch+.08&&scenePosition(y)<RT.f2b){
    orchSeen=true;
    gateHold=now+520;
    scrollTo({top:scenePixel(STOP.orch),behavior:'instant'});
    return;
  }
  scheduleSettle();
},{passive:true});

function holdAtChat(y,previous,now){
  if(!route.enabled('mail')||freezeS!=null||now<navUntil||y<=previous)return false;
  const section=NOGL?stillStops.get('mail'):null;
  if(NOGL&&!section)return false;
  const chatTop=NOGL?section.getBoundingClientRect().top+y-(($('#top')?.offsetHeight||56)+16):scenePixel(STOP.mail);
  if(y<chatTop-2||(!chatSeen&&previous>chatTop+2)||(chatSeen&&now>=chatHoldUntil))return false;
  if(!chatSeen){
    chatSeen=true;
    chatHoldUntil=now+1000;
  }
  if(y>chatTop+2)scrollTo({top:Math.max(0,Math.round(chatTop)),behavior:'instant'});
  return true;
}

function endCycleStep(at){
  if(supportOpen()||route.keys.length===1||at!==route.keys.at(-1)||(at==='fin'&&!NOGL&&sR<RT.fin-.1)||intro.on||restarting||freezeS!=null||sheetKind||ticketOpen||menuOpen||XF.mode){finalAt=0;return;}
  const now=performance.now();
  if(!finalAt)finalAt=now;
  const atTail=NOGL?document.documentElement.scrollHeight-scrollY-innerHeight<3:scrollY/routeHeight>route.end-.12;
  if(atTail&&now-finalAt>600&&now>navUntil)restart();
}

// ---- layout in plate pixels (2688x1520); 16:9 frames occupy y 0..1512
const FR={x:0,y:0,w:2688,h:1512};
let camCx=1480,camW=.34,partVW=0;
const ANN_CX=1400,ANN_W=.37,PART_CX=930,MAIN_CX=1480;
function camFrame(){const vw=innerWidth,vh=innerHeight,va=vw/vh;let l,r,t,b;
  if(va>=1){
    const w=Math.min(ASP,va),h=w/va;
    l=(ASP-w)/2;r=l+w;
    t=va>ASP?Math.min(1,Math.max(h,.54+h/2)):1;b=t-h;
    // Keep the entire ornament group in the landscape crop, including the receiver cord.
    const left=lerp(l,Math.min(l,W(185)),partVW);r+=left-l;l=left;
  }else{
    const w=camW*ASP,h=w/va,ppx=w/vw;
    l=Math.min(ASP-w,Math.max(0,camCx/PH-w/2));r=l+w;t=1+64*ppx;b=t-h;
  }
  if(partVW>0){
    const rail=$('#part-cards'),railTop=rail.getBoundingClientRect().top;
    const playerTop=$('#pult').getBoundingClientRect().top;
    const available=rail.classList.contains('side')?playerTop:railTop;
    const h=t-b;
    if(available>0){
      const target=1-W(1380)+h*(available-12)/vh;
      // Slide the camera only as far as needed to clear the controls.
      const shift=Math.min(0,target-t)*partVW;
      t+=shift;b+=shift;
    }
  }
  return {l,r,t,b};}
const L={
  v01:{x:685,y:1,w:1331,h:749,clip:[685,53,1994,616]},
  v04:{x:805,y:724,w:190,h:190},
  v02:{x:957,y:747,w:264,h:198},
  v03:{x:1467,y:747,w:264,h:198},
  cond:{x:1116,y:740,w:456,h:608},
  letter:{x:960,y:666,w:768,h:197},
  paper:{x:956,y:298,w:491,h:630}
};
const LAMPS=[[0.01,0.563],[0.113,0.786],[0.121,0.752],[0.16,0.713],[0.307,0.794],[0.328,0.734],[0.34,0.697],[0.359,0.641],[0.385,0.626],[0.682,0.734],[0.711,0.767],[0.714,0.714],[0.761,0.629],[0.836,0.561],[0.911,0.71],[0.928,0.739]];

// ---- renderer
// no WebGL: show the stops as still frames with the afisha text, and stop here
const stillStops=new Map();
const stillLamps=[];
let stillStage,stillConductor,stillOrchestraVisible=false;
function noGL(){document.documentElement.classList.add('nosnap');document.body.classList.add('nogl');const d=document.createElement('main');d.id='nogl';
  const addStop=(key,name,alt,...contents)=>{const section=document.createElement('div');section.id='still-'+key;
    if(name){const image=document.createElement('img');if(route.enabled(key))image.src='assets/'+name+'.jpg';image.alt=alt;image.width=2688;image.height=1512;
      if(key!=='main')image.loading='lazy';section.append(image);}
    section.append(...contents);d.append(section);stillStops.set(key,section);};
  const orchestra=document.createElement('div');orchestra.className='scard';
  const title=document.createElement('h2');title.textContent='Радио ЛИКАРД FM';
  const button=document.createElement('button');button.type='button';button.className='pbtn';button.id='still-radio';button.hidden=true;button.textContent=C('play','Включить радио');button.setAttribute('aria-pressed','false');button.onclick=toggleRadio;
  orchestra.append(title,button);
  const af=$('#afisha');af.classList.replace('sr','nogl-afisha');
  addStop('main','main','Театральный зал из ложи: сцена с балетом, оркестр, ёлка');
  addStop('orch','plate','Дирижёр и оркестр Большого театра',orchestra);
  const plate=stillStops.get('orch').querySelector('img');
  stillStage=document.createElement('div');stillStage.className='still-stage';
  plate.before(stillStage);stillStage.append(plate);
  for(const [u,v] of LAMPS){
    const light=document.createElement('span');light.className='still-lamp';light.setAttribute('aria-hidden','true');
    light.style.left=(u*100)+'%';light.style.top=(v*100)+'%';
    stillStage.append(light);stillLamps.push(light);
  }
  const conductor=document.createElement('canvas');
  conductor.id='still-conductor';conductor.setAttribute('aria-hidden','true');
  Object.assign(conductor.style,{
    left:L.cond.x/FR.w*100+'%',top:L.cond.y/FR.h*100+'%',
    width:L.cond.w/FR.w*100+'%',height:L.cond.h/FR.h*100+'%',
  });
  stillStage.append(conductor);
  stillConductor=createConductorCanvas(conductor);
  addStop('ann','announce','Щелкунчик у афиши на сцене',af);
  addStop('part','part','Радио, телефонная трубка и бумажный самолётик на ветке ёлки',$('#part'));
  addStop('pred','pred','Мышиный король у автомата с билетами',$('#pred'));
  addStop('play','play','Мари у большой виниловой пластинки',$('#play'));
  addStop('memo','memo','Открытая шкатулка с плитками на кресле',$('#memo'));
  addStop('mail','mail','Почтовый ящик для чата в проходе зала',$('#mail'));
  addStop('fin',null,'',$('#fin'));
  for(const [key,section] of stillStops)section.hidden=!route.enabled(key);
  document.body.append(d);}
let renderer;
let NOGL=false;
try{
  if(navigator.connection?.saveData||/^(slow-)?2g$/.test(navigator.connection?.effectiveType||''))throw new Error('Экономный режим');
  const canvas=$('#gl');const context=canvas.getContext('webgl2',{alpha:false,antialias:false,stencil:false,powerPreference:'high-performance'});
  if(!context)throw new Error('WebGL недоступен');renderer=new THREE.WebGLRenderer({canvas,context});}
catch{NOGL=true;renderer={setClearColor(){},setPixelRatio(){},setSize(){},render(){},outputColorSpace:''};}
renderer.outputColorSpace=THREE.LinearSRGBColorSpace;
renderer.setClearColor(0x24181B,1);
let surfaceWidth=0,surfaceHeight=0,surfaceDpr=0;
function resizeDrawingSurface(width,height){
  // Bound HiDPI oversampling while preserving full CSS resolution on standard-density screens.
  const compact=width<700;
  const budget=compact?1_209_600:3_686_400;
  const dpr=Math.min(devicePixelRatio,constrained()?1:compact?1.5:2,Math.max(1,Math.sqrt(budget/Math.max(1,width*height))));
  if(width===surfaceWidth&&height===surfaceHeight&&dpr===surfaceDpr)return;
  surfaceWidth=width;surfaceHeight=height;surfaceDpr=dpr;
  if(!NOGL)renderer.setDrawingBufferSize(width,height,dpr);
}
const scene=new THREE.Scene();
const cam=new THREE.OrthographicCamera(0,ASP,1,0,-10,10);
const W=px=>px/PH;
const VS=`varying vec2 vUv;varying vec2 vW;void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xy;gl_Position=projectionMatrix*viewMatrix*w;}`;
const FS=`uniform sampler2D map;uniform float opacity;uniform float packed;uniform vec4 clip;uniform float feather;uniform vec3 tint;uniform float sharp;uniform vec2 texel;varying vec2 vUv;varying vec2 vW;
void main(){vec4 c;float a=1.;
 if(packed>.5){c=texture2D(map,vec2(vUv.x*.5,vUv.y));a=texture2D(map,vec2(.5+vUv.x*.5,vUv.y)).r;a=smoothstep(.06,.94,a);}else{c=texture2D(map,vUv);a=c.a;
  if(sharp>0.){vec3 b=(texture2D(map,vUv+vec2(texel.x,0.)).rgb+texture2D(map,vUv-vec2(texel.x,0.)).rgb+texture2D(map,vUv+vec2(0.,texel.y)).rgb+texture2D(map,vUv-vec2(0.,texel.y)).rgb)*.25;c.rgb=clamp(c.rgb+(c.rgb-b)*sharp,0.,1.);}}
 float m=smoothstep(clip.x,clip.x+feather,vW.x)*smoothstep(clip.z,clip.z-feather,vW.x)*smoothstep(clip.y,clip.y+feather,vW.y)*smoothstep(clip.w,clip.w-feather,vW.y);
 gl_FragColor=vec4(c.rgb*tint,a*m*opacity);}`;
function texOf(src){const v=src instanceof HTMLVideoElement;const t=v?new THREE.VideoTexture(src):new THREE.Texture(src);
  t.colorSpace=THREE.NoColorSpace;t.minFilter=THREE.LinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=false;if(!v)t.needsUpdate=true;return t;}
function clipV(c){return new THREE.Vector4(W(c[0]),1-W(c[3]),W(c[2]),1-W(c[1]));}
function mat(tex,o={}){const c=o.clip?clipV(o.clip):new THREE.Vector4(-9,-9,99,99);
  return new THREE.ShaderMaterial({uniforms:{map:{value:tex},opacity:{value:o.opacity??1},packed:{value:o.packed?1:0},clip:{value:c},feather:{value:o.feather??1e-4},tint:{value:new THREE.Color(...(o.tint||[1,1,1]))},sharp:{value:o.sharp||0},texel:{value:new THREE.Vector2(1/1280,1/720)}},
    vertexShader:VS,fragmentShader:FS,transparent:true,depthWrite:false,depthTest:false});}
function rect(r,m,order){const mesh=new THREE.Mesh(new THREE.PlaneGeometry(W(r.w),W(r.h)),m);mesh.position.set(W(r.x+r.w/2),1-W(r.y+r.h/2),0);mesh.renderOrder=order;scene.add(mesh);return mesh;}
function place(mesh,r){mesh.scale.set(r.w/mesh.userData.w,r.h/mesh.userData.h,1);mesh.position.set(W(r.x+r.w/2),1-W(r.y+r.h/2),0);}
function mkVideo(name,loop=true){const v=document.createElement('video');v.muted=true;v.playsInline=true;v.setAttribute('playsinline','');v.loop=loop;v.preload='none';v.crossOrigin='anonymous';v.src=vsrc(name);return v;}
const loadImg=(src,priority='auto')=>new Promise((res,rej)=>{const i=new Image();i.crossOrigin='anonymous';i.fetchPriority=priority;i.onload=()=>res(i);i.onerror=rej;i.src=src;});
const openingArt=NOGL?{}:{
  main:route.enabled('main')&&loadImg('assets/main.jpg','high').catch(()=>null),
  title:route.enabled('main')&&loadImg('assets/title.webp','high').catch(()=>loadImg('assets/title.png','high')).catch(()=>null),
  plate:route.enabled('orch')&&loadImg('assets/plate.jpg','low').catch(()=>null),
  lettering:route.enabled('orch')&&loadImg('assets/lettering.webp','low').catch(()=>loadImg('assets/lettering.png','low')).catch(()=>null),
};
const blank=new THREE.DataTexture(new Uint8Array([36,24,27,255]),1,1);blank.needsUpdate=true;

// ---- intro: box curtain and the usher's hand (site animation, ~1.5 s, skippable, once per session)
const INTRO_ONCE_PER_SESSION=false;let introSeen=false;if(INTRO_ONCE_PER_SESSION)try{introSeen=sessionStorage.getItem('likard_intro')==='1';}catch(e){}
const intro={on:route.enabled('main')&&!NOGL&&!q.has('nointro')&&(q.has('intro')||(!introSeen&&scrollY<innerHeight*.05)),e:0,E:0,wait:.65,skip:false};
const curtainMat=new THREE.ShaderMaterial({uniforms:{map:{value:blank},e:{value:0},fade:{value:1}},transparent:true,depthWrite:false,depthTest:false,
 vertexShader:`varying vec2 vP;void main(){vP=vec2(uv.x*2688.,(1.-uv.y)*1512.);gl_Position=vec4(uv*2.-1.,0.,1.);}`,
 fragmentShader:`uniform sampler2D map;uniform float e;uniform float fade;varying vec2 vP;
 vec3 velvet(float u,float y,float c,float edge){vec3 t=texture2D(map,vec2(u,1.-y/1512.)).rgb;float folds=1.-.24*(1.-1./c)*(.5+.5*cos(u*6.2832*18.));return t*folds*edge;}
 void main(){float bell=sin(3.14159*clamp(vP.y/1512.,0.,1.));float tie=1.-.12*bell*smoothstep(0.,.3,e);
  float wl=mix(1344.,250.,e)*tie;float wr=mix(1344.,170.,e)*tie;float xr=2688.-wr;vec4 col;
  if(vP.x<=wl){float u=vP.x/wl*.5;col=vec4(velvet(u,vP.y,1344./wl,1.-.38*smoothstep(wl-80.,wl,vP.x)),1.-smoothstep(.8,1.,e));}
  else if(vP.x>=xr){float u=.5+(vP.x-xr)/wr*.5;col=vec4(velvet(u,vP.y,1344./wr,1.-.38*smoothstep(xr+80.,xr,vP.x)),1.-smoothstep(.68,.94,e));}
  else{float sh=.45*(exp(-(vP.x-wl)/70.)+exp(-(xr-vP.x)/70.))*(1.-smoothstep(.6,1.,e));
    float spill=.28*(1.-smoothstep(.05,.65,e))*exp(-pow((vP.x-(wl+xr)*.5)/((xr-wl)*.5+80.),2.));
    float a=clamp(sh+spill,0.,1.);col=vec4(vec3(1.,.83,.56)*(spill/(sh+spill+1e-4)),a);}
  gl_FragColor=vec4(col.rgb,col.a*fade);}`});
const curtainMesh=rect(FR,curtainMat,40);curtainMesh.visible=false;curtainMesh.frustumCulled=false;
let curtainTex=null,curtainP=null;function loadCurtain(){if(!curtainP)curtainP=loadImg('assets/curtain.jpg','high').then(i=>{curtainTex=texOf(i);return curtainTex;}).catch(()=>{curtainP=null;});return curtainP;}
function curtainOn(e,fade){if(!curtainTex)return false;if(curtainMat.uniforms.map.value!==curtainTex)curtainMat.uniforms.map.value=curtainTex;curtainMesh.visible=true;curtainMat.uniforms.e.value=e;curtainMat.uniforms.fade.value=fade;return true;}
// a jump over several stops (menu, logo, «К дирижёру» from far away) happens behind the closed curtain instead of
// racing through every flight: close 0.45 s, change the scene, open 0.7 s
const XF={mode:null,k:null,e:1,t:0,ready:false,request:0};
function travel(k){
  if(REDUCE||NOGL||intro.on||!curtainTex)return false;
  if(XF.mode&&XF.k===k)return true;
  if(!XF.mode)XF.e=curtainMesh.visible?curtainMat.uniforms.e.value:1;
  XF.request++;XF.mode='close';XF.k=k;XF.ready=false;
  document.body.classList.add('xfer');navUntil=performance.now()+6e4;
  return true;
}
function xfStep(dt){
  if(!XF.mode)return false;
  const now=performance.now();
  if(XF.mode==='close'){
    XF.e=Math.max(0,XF.e-dt/.45);
    if(XF.e<=0){
      const k=XF.k,request=XF.request;
      scrollTo({top:scenePixel(STOP[k]),behavior:'instant'});sR=STOP[k];XF.t=now;XF.mode='hold';
      const ready=()=>{if(XF.request===request)XF.ready=true;};
      Promise.resolve(typeof loadPlate==='function'?loadPlate(k==='fin'?'mail':k):null).then(ready,ready);
    }
  }else if(XF.mode==='hold'){
    if(XF.k==='fin'){XF.mode=null;document.body.classList.remove('xfer');navUntil=now+400;return false;}
    if(now-XF.t>260&&(XF.ready||now-XF.t>1600))XF.mode='open';
  }else if(XF.mode==='open'){
    XF.e=Math.min(1,XF.e+dt/.7);
    if(XF.e>=.55)document.body.classList.remove('xfer');
    if(XF.e>=1){XF.mode=null;navUntil=now+400;curtainMesh.visible=false;return false;}
  }
  const E=XF.e*XF.e*(3-2*XF.e);curtainOn(E,1);return true;
}
function finishStillCurtain(){
  const el=$('#still-curtain');
  if(el.hidden)return;
  el.hidden=true;
  el.classList.remove('opening');
  document.body.classList.remove('intro');
  document.documentElement.classList.remove('curtain-scroll');
  cycleIntro=false;
}
function openStillCurtain(){
  if(REDUCE||!route.enabled('main'))return;
  const el=$('#still-curtain');
  el.classList.remove('opening');
  el.hidden=false;
  document.body.classList.add('intro');
  document.documentElement.classList.add('curtain-scroll');
  void el.offsetWidth;
  el.classList.add('opening');
}
async function restart(){
  if(restarting||route.keys.length===1)return;
  if(route.keys[0]!=='main'){goTo(route.keys[0]);return;}
  restarting=true;
  clearTimeout(settleT);
  chatSeen=false;chatHoldUntil=0;gateHold=0;finalAt=0;navUntil=performance.now()+2300;
  if(sheetKind)closeSheet(true);
  if(ticketOpen)closeTicket(true);
  cycleIntro=!REDUCE;
  if(NOGL){
    if(cycleIntro)openStillCurtain();
    scrollTo({top:0,behavior:'instant'});
    restarting=false;
    return;
  }
  if(cycleIntro){
    if(curtainTex)curtainOn(0,1);
    intro.on=true;
    intro.pause=0;
    document.documentElement.classList.add('curtain-scroll');
  }
  scrollTo({top:0,behavior:'instant'});
  sR=0;
  try{if(cycleIntro)await startIntro(false);}
  finally{
    restarting=false;
    if(!intro.on){cycleIntro=false;document.documentElement.classList.remove('curtain-scroll');}
  }
}
const handMesh=rect({x:1700,y:-220,w:780,h:1293},mat(blank,{opacity:0}),41);handMesh.visible=false;
let handTexture;
async function startIntro(first){
  // Keep the curtain and hand textures for all loops instead of allocating them on each restart.
  const [curtain,hand]=await Promise.all([
    loadCurtain(),
    handTexture??=loadImg('assets/hand.webp','high').catch(()=>loadImg('assets/hand.png','high')).then(texOf).catch(()=>null),
  ]);
  if(!curtain){intro.on=false;intro.pause=null;return;}
  curtainMat.uniforms.map.value=curtain;curtainMat.uniforms.e.value=0;curtainMat.uniforms.fade.value=1;curtainMesh.visible=true;
  if(hand){handMesh.material.uniforms.map.value=hand;handMesh.visible=true;handMesh.material.uniforms.opacity.value=0;}
  Object.assign(intro,{on:true,e:0,E:0,wait:.65,skip:false,t0:null,pause:null});document.body.classList.add('intro');
  if(first){const f=camFrame();cam.left=f.l;cam.right=f.r;cam.top=f.t;cam.bottom=f.b;cam.updateProjectionMatrix();resizeDrawingSurface(innerWidth,innerHeight);renderer.render(scene,cam);}
}
if(intro.on)await startIntro(true);
if(q.has('debug'))window.__intro=intro;if(q.has('debug'))window.__nutV=()=>nutV;
function finishIntro(){
  intro.on=false;intro.pause=null;cycleIntro=false;
  curtainMesh.visible=false;handMesh.visible=false;
  document.body.classList.remove('intro');
  document.documentElement.classList.remove('curtain-scroll');
  try{sessionStorage.setItem('likard_intro','1');}catch(err){}
}
function skipIntro(){
  if(NOGL){finishStillCurtain();return;}
  if(intro.on&&!intro.skip){intro.skip=true;intro.wait=0;}
}
function introStep(dt){
  if(!intro.on)return;
  if(intro.pause==null){const now=performance.now();if(intro.t0==null)intro.t0=now;if(intro.wait>0&&now-intro.t0<intro.wait*1000)return;intro.wait=0;
  intro.e=Math.min(1,intro.e+dt/(intro.skip?.32:(REDUCE?.4:1.5)));}const e=intro.pause==null?intro.e:intro.pause;
  const E=e<.5?4*e*e*e:1-Math.pow(-2*e+2,3)/2;intro.E=E;
  if(REDUCE){curtainMat.uniforms.e.value=0;curtainMat.uniforms.fade.value=1-e;handMesh.material.uniforms.opacity.value=1-e;}
  else{curtainMat.uniforms.e.value=E;
    const phone=innerWidth<innerHeight,hs=phone?.56:1;const hx=(phone?1370:1780)+(phone?620:950)*sstep(.32,.8,E);const hy=(phone?-70:-220)+(phone?90:150)*sstep(0,.36,E)-60*sstep(.36,.8,E);
    handMesh.scale.set(hs,hs,1);handMesh.position.set(W(hx+390*hs),1-W(hy+646.5*hs),0);handMesh.material.uniforms.opacity.value=sstep(0,.24,e)*(1-sstep(.74,.9,E));}
  if(e>=1)finishIntro();
}

// ---- groups: main stop, orchestra (live), announce stop, two flights
const G={main:[],orch:[],ann:[],part:[],pred:[],play:[],memoC:[],memo:[],mail:[]};
const add=(g,m)=>{G[g].push(m);return m;};
// main stop: still + title (title is above the flight video)
const mainMesh=add('main',rect(FR,mat(blank),10));
const titleImg=await openingArt.title;
const TITLE_AR=titleImg?titleImg.height/titleImg.width:.35;
const titleMesh=rect({x:0,y:0,w:1000,h:1000*TITLE_AR},mat(titleImg?texOf(titleImg):blank),30);titleMesh.userData={w:1000,h:1000*TITLE_AR};
const mainArtwork=await openingArt.main;
if(mainArtwork)mainMesh.material.uniforms.map.value=texOf(mainArtwork);

// flights (video planes over everything but the title)
const vq=(Math.min(innerWidth,innerHeight*16/9)*Math.min(devicePixelRatio,2)>1500 && innerWidth>=innerHeight)?'1080':'720';
const FL={f1:{n:'fl12',N:241,fps:48,a:RT.f1a,b:RT.f1b,m:1},f2:{n:'fl23',N:241,fps:48,a:RT.f2a,b:RT.f2b,m:1},f3:{n:'fl34',N:241,fps:48,a:RT.f3a,b:RT.f3b,m:1},
  f4:{n:'fl45',N:289,fps:48,a:RT.f4a,b:RT.f4b,m:1},f5:{n:'fl56',N:289,fps:48,a:RT.f5a,b:RT.f5b,m:1},f6:{n:'fl67',N:241,fps:48,a:RT.f6a,b:RT.f6b,m:1},
  lid:{n:'lid7',N:193,fps:48,a:RT.la,b:RT.lb,m:1,box:[780,0,1910,1330],noho:1},f7:{n:'fl78',N:241,fps:48,a:RT.f7a,b:RT.f7b,m:1}};
for(const f of Object.values(FL)){f.mesh=rect(FR,mat(blank,{opacity:0,sharp:.55,clip:f.box,feather:f.box?W(70):undefined}),20);f.mesh.visible=false;f.ready=false;f.want=-1;f.shown=-1;f.mix=0;}
// per-flight metadata (assets/<name>.meta.json): camera travel per frame and homographies of the first/last frames,
// so scroll drives travel (even speed, no dead stretches) and the sharp stop is carried along the camera at both ends
function loadMeta(f){
  if(!f.m||f.meta)return;
  if(!f.metaPromise)f.metaPromise=(async()=>{
    try{
      const m=await fetch(`assets/${f.n}.meta.json`).then(r=>r.ok?r.json():null);
      if(!m||m.N!==f.N||m.cum?.length!==m.N||!Array.isArray(m.hs)||!Array.isArray(m.he))return;
      const validCount=frames=>{let k=0;while(k<frames.length&&frames[k].e<=4.5)k++;return k;};
      m.ks=validCount(m.hs);m.ke=validCount(m.he);
      m.cs=m.ks?(m.cum[Math.min(m.ks,m.N)-1]||0):0;
      m.ce=m.ke?1-m.cum[Math.max(0,m.N-m.ke)]:0;
      f.meta=m;
    }catch(error){console.warn('meta',f.n,error);}
    finally{f.metaPromise=null;}
  })();
  return f.metaPromise;
}
async function fetchBlob(url,onp){const r=await fetch(url);if(!r.ok)throw new Error('http '+r.status);const n=+r.headers.get('content-length')||0;
  if(!r.body||!n)return await r.blob();const rd=r.body.getReader();const parts=[];let got=0;
  for(;;){const {done,value}=await rd.read();if(done)break;parts.push(value);got+=value.length;onp&&onp(Math.min(1,got/n));}
  return new Blob(parts,{type:'video/mp4'});}
async function loadFlight(f,q='720'){
  // Keep the first decoded rendition for the complete visit. A new texture cannot
  // be swapped into a flight while its video is still seeking to the same position.
  if(REDUCE||!H264||f.ready||f.busy)return;
  f.busy=true;f.failed=false;
  const metadata=loadMeta(f);
  let objectUrl;
  try{
    const b=await fetchBlob(`assets/${f.n}_${q}.mp4`,p=>{f.prog=p;});
    const v=document.createElement('video');v.muted=true;v.playsInline=true;v.setAttribute('playsinline','');v.preload='auto';
    objectUrl=URL.createObjectURL(b);
    await new Promise((resolve,reject)=>{
      function finish(error){
        v.removeEventListener('loadeddata',loaded);
        v.removeEventListener('error',failed);
        if(error)reject(error);else resolve();
      }
      const loaded=()=>finish();
      const failed=()=>finish(v.error||new Error('Video failed to decode'));
      v.addEventListener('loadeddata',loaded,{once:true});
      v.addEventListener('error',failed,{once:true});
      v.src=objectUrl;v.load();
    });
    await metadata;
    f.v=v;f.tex=texOf(v);f.shown=0;f.pending=null;
    v.addEventListener('seeked',()=>{
      if(v.seeking)return;
      f.shown=clamp(Math.floor(v.currentTime*f.fps+.02),0,f.N-1);
      f.pending=null;
      f.tex.needsUpdate=true;
    });
    f.mesh.material.uniforms.texel.value.set(1/(v.videoWidth||1280),1/(v.videoHeight||720));
    f.mesh.material.uniforms.map.value=f.tex;f.ready=true;f.q=q;f.prog=1;
  }catch(e){if(objectUrl)URL.revokeObjectURL(objectUrl);f.failed=true;console.warn('flight',f.n,q,e);}
  finally{f.busy=false;}
}

// Prefetch the next useful transition, one request at a time. Full traversal can
// reuse each decode on later laps, and a short visit never needs the whole route.
const flightQueue=[
  ['f1','orch'],['f2','ann'],['f3','part'],['f4','pred'],
  ['f5','play'],['f6','memoC'],['lid','memo'],['f7','mail'],
].map(([key,plate])=>({key,plate,flight:FL[key],attempts:0,retryAt:0}));
const priorityFlights=new Set();
let prefetching=false,nextPrefetch=0;
function prioritizeFlight(key){priorityFlights.add(key);nextPrefetch=0;}
function flightQuality(key){
  const c=navigator.connection;
  const fast=!c||(!c.saveData&&(!c.effectiveType||c.effectiveType==='4g')&&(!c.downlink||c.downlink>=8));
  const roomy=(navigator.deviceMemory??4)>=8&&(navigator.hardwareConcurrency??4)>=4&&innerWidth>=1650;
  return key!=='f1'&&vq==='1080'&&fast&&roomy?'1080':'720';
}
function loadFlights(position=scenePosition()){
  const now=performance.now();
  if(NOGL||REDUCE||!H264||document.hidden||prefetching||now<nextPrefetch)return;
  nextPrefetch=now+180;
  const c=navigator.connection,lookAhead=c?.saveData?0.65:2.35;
  let next,score=Infinity;
  for(const entry of flightQueue){
    const {key,flight}=entry;
    if(flight.ready){priorityFlights.delete(key);continue;}
    if(flight.busy||entry.attempts>=2||now<entry.retryAt)continue;
    const inFlight=position>=flight.a&&position<=flight.b;
    const distance=inFlight?0:position<flight.a?flight.a-position:position-flight.b+.4;
    const priority=priorityFlights.has(key);
    if(!route.enabled(entry.plate==='memoC'?'memo':entry.plate)||constrained()&&!inFlight&&!priority)continue;
    if(!inFlight&&!priority&&(distance>lookAhead||flight.b<position-.65||rs==='connecting'))continue;
    const rank=inFlight ? 0 : priority ? .05 : distance+.1;
    if(rank<score){next=entry;score=rank;}
  }
  if(!next)return;
  const {key,plate,flight}=next;
  priorityFlights.delete(key);
  prefetching=true;
  next.attempts++;
  loadPlate(plate);
  if(key==='f2')warmNut();
  void loadFlight(flight,flightQuality(key)).finally(()=>{
    prefetching=false;
    next.retryAt=performance.now()+12000;
    nextPrefetch=0;
  });
}

// orchestra (live scene)
const plate=await openingArt.plate;
const plateTex=plate?texOf(plate):blank;
const orchPlate=add('orch',rect({x:0,y:0,w:PW,h:PH},mat(plateTex),0));
const loops={};
// only the ballet on stage is live here: everything else the visitor sees at this stop is in the flights too
for(const [k,o] of Object.entries({v01:{order:1,packed:false,clip:L.v01.clip,feather:W(14)}})){
  const v=mkVideo(k);loops[k]=v;add('orch',rect(L[k],mat(texOf(v),o),o.order));
}
{const li=await openingArt.lettering;if(li)add('orch',rect(L.letter,mat(texOf(li)),2));}
const gc=document.createElement('canvas');gc.width=gc.height=128;{const g=gc.getContext('2d');const r=g.createRadialGradient(64,64,0,64,64,64);
 r.addColorStop(0,'rgba(255,232,175,1)');r.addColorStop(.22,'rgba(255,205,125,.6)');r.addColorStop(1,'rgba(255,170,80,0)');g.fillStyle=r;g.fillRect(0,0,128,128);}
const glow=texOf(gc);
const lamps=LAMPS.map(([u,v])=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(.07,.07),new THREE.MeshBasicMaterial({map:glow,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,depthTest:false,opacity:.25}));
  m.position.set(u*ASP,1-v,0);m.renderOrder=4;scene.add(m);add('orch',m);return {m,g:Math.min(4,Math.floor(u*5))};});
const beamMat=new THREE.ShaderMaterial({uniforms:{time:{value:0},k:{value:1},plate:{value:plateTex}},transparent:true,depthWrite:false,depthTest:false,blending:THREE.AdditiveBlending,
 vertexShader:`varying vec2 vP;void main(){vP=vec2(uv.x*${PW}.,(1.-uv.y)*${PH}.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform float time;uniform float k;uniform sampler2D plate;varying vec2 vP;
 float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
 void main(){vec2 S=vec2(560.,-120.),T=vec2(1344.,960.);vec2 d=T-S;float Ln=length(d);vec2 u=d/Ln;
  vec2 q=vP-S;float t=dot(q,u)/Ln;float off=abs(q.x*u.y-q.y*u.x);float r=30.+150.*t;
  float cone=(1.-smoothstep(.5*r,r,off))*smoothstep(.64,.8,t)*(1.-smoothstep(1.0,1.2,t));
  float haze=.78+.44*n(vP*.006+vec2(-time*.05,time*.03));
  float lum=dot(texture2D(plate,vec2(vP.x/${PW}.,1.-vP.y/${PH}.)).rgb,vec3(.299,.587,.114));float dark=1.-smoothstep(.22,.7,lum);
  float spot=exp(-pow(length((vP-vec2(1344.,930.))/vec2(170.,240.)),2.)*1.6);
  float pool=1.-smoothstep(.45,1.,length((vP-vec2(1344.,1326.))/vec2(280.,60.)));
  float a=k*(cone*haze*(.07+.17*dark)+.075*spot+.11*pool);
  gl_FragColor=vec4(vec3(1.,.8,.52)*a,1.);}`});
add('orch',rect({x:0,y:0,w:PW,h:PH},beamMat,6));
let beamK=0;
// conductor. In the flights he stands with his back to us, conducting (b_loop frame 0 is the pose of both flight ends).
// At the stop the spotlight strikes, he turns round to the visitor (rev = turn played backwards) and invites (a_loop);
// on «play», or when the visitor scrolls away, he turns back to the orchestra (turn) and conducts (b_loop).
// A turn can be reversed half-way: frame k of one is frame 48-k of the other.
const CL={a_loop:{n:'c_a_loop',loop:true},turn:{n:'c_turn_fast',loop:false},rev:{n:'c_turn_rev',loop:false},b_loop:{n:'c_b_loop',loop:true}};
const inA=f=>f>=76||f<=12, inB=f=>f<=3||(f>=50&&f<=56)||f>=131;   // loop frames in the pose that starts/ends the turn
let face=false,hurry=false,orchArr=0;
for(const [k,c] of Object.entries(CL)){c.key=k;c.video=mkVideo(c.n,c.loop);c.mesh=add('orch',rect(L.cond,mat(texOf(c.video),{packed:true,opacity:0}),5));c.last=0;c.ready=false;}
let cur=null,prev=null,fade=1;
const frameOf=v=>Math.floor(v.currentTime*FPS+.02);
function show(key,start=0){
  const c=CL[key];if(cur===c)return;
  if(prev){prev.video.pause();prev.mesh.material.uniforms.opacity.value=0;}
  prev=cur;cur=c;fade=0;c.ready=false;c.seekTo=start/FPS;c.retryAt=0;
  c.video.playbackRate=1;
  prepareConductorFrame(c);
}
function prepareConductorFrame(c){
  const v=c.video;
  if(c.seekTo!=null&&v.readyState>=1){
    try{
      if(Math.abs(v.currentTime-c.seekTo)>.005)v.currentTime=c.seekTo;
      c.seekTo=null;
    }catch{}
  }
  if(c.seekTo==null&&!v.seeking&&v.readyState>=2)c.ready=true;
}
function playConductor(c){
  const v=c.video;
  if(!v.paused||v.ended||c.playPending||performance.now()<(c.retryAt||0))return;
  c.playPending=true;
  v.play().catch(()=>{c.retryAt=performance.now()+450;}).finally(()=>{c.playPending=false;});
}
function tick(dt){
  if(!cur)return;const v=cur.video,f=frameOf(v);
  if(REDUCE){ if(face&&cur!==CL.a_loop)show('a_loop',8); else if(!face&&cur!==CL.b_loop)show('b_loop',0); return; }
  // The plate and the first frames of this loop share the back-facing pose.
  if(cur===CL.b_loop&&face&&f<=3){show('rev',0);return;}
  if(!cur.ready)return;
  if(cur===CL.b_loop){
    if(face){ v.playbackRate=1.5; if(inB(f)) show('rev',0); }
    else{
      const accent=!hurry&&rs==='playing'?meter().pulse:0;
      // Lean into each detected accent without seeking the conductor clip or touching the live audio.
      v.playbackRate=lerp(v.playbackRate,1+.18*accent,1-Math.exp(-dt/.1));
    }
  }
  else if(cur===CL.rev){ if(!face) show('turn',Math.max(0,48-f)); else if(v.ended) show('a_loop',8); else v.playbackRate=1.25; }
  else if(cur===CL.turn){ if(face) show('rev',Math.max(0,48-f)); else if(v.ended) show('b_loop',0); else v.playbackRate=hurry?2.2:1.2; }
  else if(cur===CL.a_loop){ if(!face){ v.playbackRate=hurry?2.5:1.6; if(inA(f)) show('turn',0); } else v.playbackRate=1; }
}
function fadeStep(dt){ if(!cur)return; if(!cur.ready)return; fade=Math.min(1,fade+dt/.083);
  cur.mesh.material.uniforms.opacity.value=fade; if(prev){prev.mesh.material.uniforms.opacity.value=1-fade; if(fade>=1){prev.video.pause();prev.mesh.material.uniforms.opacity.value=0;prev=null;}}}
let orchOn=false;
let orchWarm=false;
function warmOrch(){if(orchWarm||!route.enabled('orch'))return;orchWarm=true;for(const v of [...Object.values(loops),...Object.values(CL).map(c=>c.video)])if(v.paused&&v.readyState<3){v.preload='auto';try{v.load();}catch(e){}}}

function setOrch(on){if(on===orchOn)return;orchOn=on;if(on)warmOrch();}
// Only the orchestra stop needs a running loop. An in-progress turn can finish as the
// camera leaves, so the first frame of the departing flight meets the back-facing pose.
function orchMedia(near,visible){const v1=loops.v01;
  if(near&&!REDUCE&&orchArr>.15){if(v1.paused)v1.play().catch(()=>{});}else if(!v1.paused)v1.pause();
  if(!visible&&v1.paused&&v1.currentTime>.02){try{v1.currentTime=0;}catch(e){}}
  if(!cur)return;
  prepareConductorFrame(cur);
  const leaving=cur===CL.turn||cur===CL.rev||(cur===CL.a_loop&&!face);
  const holding=cur===CL.b_loop&&near&&rs!=='playing'&&rs!=='connecting'&&frameOf(cur.video)<=3;
  const run=!REDUCE&&((near&&!holding)||leaving);
  if(run)playConductor(cur);
  else if(!cur.video.paused)cur.video.pause();
  if(!near&&prev===CL.b_loop)prev.video.pause();
  if(!visible&&!run&&cur===CL.b_loop&&cur.video.currentTime>.02){try{cur.video.currentTime=0;}catch(e){}}
}

function conductorInvites(){
  if(!face)return false;
  if(cur===CL.a_loop&&cur.ready)return true;
  // Keep the control available in static mode or if the turn clip cannot play.
  return orchArr>1.3&&(REDUCE||cur?.video.error||!cur?.ready) || orchArr>5&&cur?.video.paused;
}
function stepConductor(near,visible,dt){
  orchArr=near?orchArr+dt:0;
  face=near&&orchArr>.3&&!radioActive();
  hurry=!near;
  orchMedia(near,visible);
}

// announce stop: still + afisha text (texture with a hidden HTML twin)
const annMesh=add('ann',rect(FR,mat(blank),11));
const paperCanvas=document.createElement('canvas');paperCanvas.width=982;paperCanvas.height=1260;
const paperTex=texOf(paperCanvas);
const paperMesh=add('ann',rect(L.paper,mat(paperTex,{clip:[L.paper.x-4,L.paper.y-4,L.paper.x+L.paper.w+4,L.paper.y],feather:W(26)}),12));

// the Nutcracker presents the afisha once per arrival (generated clip, colour | alpha side by side;
// it starts and ends on the still's own pose, so the hand-off is seamless)
const NUT={x:1330,y:90,w:700,h:1160};
const nutV=mkVideo('nut_gesture',false);nutV.preload='none';
const nutMesh=add('ann',rect(NUT,mat(texOf(nutV),{packed:true,opacity:0}),13));
let nutArmed=true,nutWarm=false,nutArrive=0;
function warmNut(){if(nutWarm||REDUCE||!H264&&!document.createElement('video').canPlayType('video/webm'))return;nutWarm=true;nutV.preload='auto';try{nutV.load();}catch(e){}}
function nutStep(at,now){const v=nutV,u=nutMesh.material.uniforms;
  if(at!=='ann'||REDUCE){nutArmed=true;nutArrive=0;if(!v.paused)v.pause();u.opacity.value=0;return;}
  if(!nutArrive)nutArrive=now;
  if(nutArmed){warmNut();if(v.readyState>=2&&now-nutArrive<3000){nutArmed=false;try{v.currentTime=0;}catch(e){}v.play().catch(()=>{});}
    else if(now-nutArrive>=3000)nutArmed=false;}
  const D=v.duration||4.2,t=v.currentTime;
  u.opacity.value=(v.paused&&!v.ended||v.ended||!t)?0:sstep(0,.18,t)*(1-sstep(D-.18,D,t))*annMesh.material.uniforms.opacity.value;}
// ---- stop 4 «Участие в эфире»: radio, handset and paper airplane on the branch.
// The plate is the flight's last frame; on hover/focus the handset lifts and the airplane turns its nose by a local
// warp of the plate (nothing is cut out, so at rest it is the frame itself); the radio dial glows, and keeps glowing
// while the broadcast plays.
const PART={radio:{x:256,y:790,w:480,h:366},hand:{x:790,y:610,w:268,h:740},plane:{x:1086,y:786,w:480,h:268}};
const partMat=new THREE.ShaderMaterial({uniforms:{map:{value:blank},opacity:{value:1},lift:{value:0},rot:{value:0}},
 vertexShader:VS,transparent:true,depthWrite:false,depthTest:false,
 fragmentShader:`uniform sampler2D map;uniform float opacity,lift,rot;varying vec2 vUv;
 void main(){vec2 p=vec2(vUv.x*2688.,(1.-vUv.y)*1512.);
  vec2 c1=vec2(922.,960.);float w1=1.-smoothstep(.55,1.,length((p-c1)/vec2(190.,430.)));p.y+=26.*lift*w1;
  vec2 piv=vec2(1336.,820.);float w2=1.-smoothstep(.6,1.,length((p-vec2(1330.,900.))/vec2(330.,190.)));
  float a=.11*rot*w2;vec2 d=p-piv;p=piv+vec2(cos(a)*d.x-sin(a)*d.y,sin(a)*d.x+cos(a)*d.y);
  vec4 col=texture2D(map,vec2(p.x/2688.,1.-p.y/1512.));gl_FragColor=vec4(col.rgb,opacity);}`});
const partMesh=add('part',rect(FR,partMat,11));
if(!NOGL&&route.enabled('part'))loadImg('assets/part.jpg').then(i=>{partMat.uniforms.map.value=texOf(i);});
const dialMesh=add('part',new THREE.Mesh(new THREE.PlaneGeometry(W(260),W(110)),new THREE.MeshBasicMaterial({map:glow,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,depthTest:false,opacity:0,color:0xffb45a})));
dialMesh.position.set(W(525),1-W(1052),0);dialMesh.renderOrder=12;scene.add(dialMesh);
const partState={radio:0,hand:0,plane:0},partHot={radio:false,hand:false,plane:false};
function partStep(at,dt){const on=at==='part';$('#part').classList.toggle('show',on);
  for(const k of ['radio','hand','plane']){const t=(on&&partHot[k])||(k==='radio'&&rs==='playing'&&on)?1:0;
    partState[k]+= (t-partState[k])*(1-Math.exp(-dt/(REDUCE?.01:(t>partState[k]?.18:.35))));}
  partMat.uniforms.lift.value=REDUCE?0:partState.hand;partMat.uniforms.rot.value=REDUCE?0:partState.plane;
  const {levels}=meter();
  const live=on&&!REDUCE&&rs==='playing'?.75+.25*Math.max(levels[1],levels[2]):1;
  dialMesh.material.opacity=.85*partState.radio*live*partMat.uniforms.opacity.value;}
const rollMat=new THREE.ShaderMaterial({uniforms:{opacity:{value:0}},transparent:true,depthWrite:false,depthTest:false,
 vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform float opacity;varying vec2 vUv;void main(){float c=sin(3.14159*vUv.y);vec3 col=vec3(.94,.80,.65)*(.5+.58*c)+vec3(.14)*pow(c,10.);
  float ends=smoothstep(0.,.012,vUv.x)*smoothstep(1.,.988,vUv.x);gl_FragColor=vec4(col,opacity*ends);}`});
const rollMesh=add('ann',rect({x:L.paper.x-8,y:L.paper.y,w:L.paper.w+16,h:30},rollMat,13));
let contentApplied=false;
async function drawPaper(){
  // settings: from the cabinet (api/settings.php on the PHP host), otherwise the bundled assets/content.json
  if(!contentApplied){contentApplied=true;await Promise.resolve();applyContent();const A=CONTENT.afisha||{};const ps=document.querySelectorAll('#afisha p');if(A.brand&&ps.length>=4){ps[0].textContent=A.brand;ps[1].textContent=(A.title||[]).join(' ');ps[2].textContent=`${A.date} ${A.time}`;ps[3].textContent=(A.note||[]).join(' ');}}
  const A=Object.assign({brand:'ЛИКАРД FM',title:['Время','волшебных','моментов!'],date:'18 декабря',time:'с 10:00 до 14:00 (МСК)',note:['Специальный праздничный эфир','для команды ЛИКАРД']},CONTENT.afisha||{});
  await document.fonts.ready;
  await Promise.all(['120px "Marck Script"','700 60px "Playfair Display"','600 40px "Playfair Display"','400 40px "Playfair Display"'].map(f=>document.fonts.load(f,'Время 18').catch(()=>{})));
  const g=paperCanvas.getContext('2d'),w=paperCanvas.width,h=paperCanvas.height;g.clearRect(0,0,w,h);g.textAlign='center';g.textBaseline='alphabetic';
  const ink='#3B1E14',vel='#6B1A2C',gold='#9C7A3E',SER='"Playfair Display", Georgia, serif';
  g.fillStyle=vel;g.font='600 54px '+SER;
  {const t=A.brand,sp=10;let tw=0;for(const ch of t)tw+=g.measureText(ch).width+sp;tw-=sp;let x=w/2-tw/2;g.textAlign='left';for(const ch of t){g.fillText(ch,x,168);x+=g.measureText(ch).width+sp;}g.textAlign='center';}
  g.strokeStyle=gold;g.lineWidth=3;g.beginPath();g.moveTo(w*.27,210);g.lineTo(w*.73,210);g.stroke();
  g.fillStyle=ink;g.font='138px "Marck Script", '+SER;
  {const T=A.title.slice(0,3);const ys=T.length===3?[372,508,644]:T.length===2?[440,576]:[508];T.forEach((ln,i)=>{let fs=138;g.font=fs+'px "Marck Script", '+SER;while(g.measureText(ln).width>w*.86&&fs>70){fs-=6;g.font=fs+'px "Marck Script", '+SER;}g.fillText(ln,w/2,ys[i]);});}
  g.strokeStyle=gold;g.lineWidth=2.5;g.beginPath();g.moveTo(w*.34,716);g.quadraticCurveTo(w*.5,694,w*.66,716);g.stroke();
  g.fillStyle=vel;g.font='700 100px '+SER;g.fillText(A.date,w/2,846);
  g.fillStyle=ink;g.font='600 58px '+SER;g.fillText(A.time,w/2,938);
  g.strokeStyle=gold;g.lineWidth=2;g.beginPath();g.moveTo(w*.3,1002);g.lineTo(w*.7,1002);g.stroke();
  g.font='400 46px '+SER;(A.note||[]).slice(0,2).forEach((ln,i)=>g.fillText(ln,w/2,1072+58*i));
  $('#anncap-d').textContent=`${A.date} ${A.time}`;$('#anncap-n').textContent=(A.note||[]).join(' ');
  paperTex.needsUpdate=true;}
drawPaper();document.fonts.addEventListener('loadingdone',()=>drawPaper());
if(!NOGL&&route.enabled('ann'))loadImg('assets/announce.jpg').then(i=>{annMesh.material.uniforms.map.value=texOf(i);});
let reveal=0;
// twinkling candles and tree lights on the still stops (site animation)
const TW={part:[[44,320,90],[300,1210,90],[2240,480,110],[2380,410,110],[2500,230,120],[2424,536,60],[2676,350,80]],
  play:[[24,400,70],[64,480,60],[2340,360,80],[2390,340,70],[2556,416,90],[2660,380,70]],
  main:[[2678,656,175],[2678,690,145],[2660,384,122],[1518,20,117],[558,651,108],[422,834,100],[2590,74,80],[2312,346,68],[418,417,68],[296,566,67],[1238,122,65],[2314,383,64],[1467,29,63],[1737,112,63],[605,516,63],[1602,178,61],[618,844,59],[1322,74,58],[1494,246,57],[1466,241,52],[269,544,51],[476,262,48],[464,812,48],[764,708,45],[1577,32,43],[197,899,43],[2668,1012,42],[2217,1156,42],[2486,86,41],[2224,950,41],[2274,507,40],[249,562,40],[744,580,40],[1530,57,39],[552,970,39],[2464,72,38],[2278,596,38],[2226,914,38],[302,526,37],[751,848,37],[1418,164,36],[1252,76,34],[2247,598,34],[1388,174,33],[188,874,33],[502,238,32],[1542,160,31],[466,413,31],[738,1094,31],[2634,75,30],[1628,194,30],[2592,455,29],[342,572,29],[2272,665,29],[618,1137,29],[2248,1146,29],[1480,162,28],[640,503,28],[2531,728,28],[780,841,28],[779,582,27],[2676,534,26],[750,949,26],[186,956,26],[466,1166,25],[2169,734,24],[2618,780,24],[656,838,24],[772,963,24],[765,1072,24],[582,638,23],[862,939,22],[594,979,22],[2675,345,21],[246,706,21],[662,1122,21],[1446,69,20],[858,628,20],[869,736,20],[2180,938,20],[430,1203,20],[1523,96,19],[2376,340,19],[2142,631,19],[2214,724,19],[2048,860,19],[1325,47,18],[2586,168,18],[2590,200,18],[585,668,18],[2307,1110,18],[1729,58,17],[1422,100,17],[1362,195,16],[1524,252,16],[1584,262,16],[259,665,16]],ann:[[2565,514,65],[2628,515,48],[2527,534,45],[1906,880,38],[2582,462,35],[2072,105,33],[2112,184,31],[2403,942,29],[2658,520,28],[2184,266,26],[2009,510,26],[2207,378,24],[2400,872,24],[2236,242,23],[2032,272,23],[2088,998,22]]};
const twk=[];for(const [g,pts] of Object.entries(TW))for(const [x,y,a] of pts){const s=W(24+Math.min(34,a*.4));const m=new THREE.Mesh(new THREE.PlaneGeometry(s,s),new THREE.MeshBasicMaterial({map:glow,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,depthTest:false,opacity:0}));m.position.set(W(x),1-W(y),0);m.renderOrder=14;scene.add(m);add(g,m);twk.push({m,g,ph:Math.random()*6.283,f:.7+Math.random()*1.6,b:.12+Math.random()*.12,tree:g==='main'?x>2150:g==='ann'?x>1855:g==='part'?x<1700:false});}
function twinkle(t){for(const k of twk){if(!k.m.visible)continue;let o=k.b*(.62+.38*Math.sin(t*k.f+k.ph));if(k.tree)o*=.45+.55*Math.max(0,Math.sin(t*k.f*1.9+k.ph*3.));if(REDUCE)o=k.b*.8;const src=k.g==='main'?mainMesh:k.g==='ann'?annMesh:BASE[k.g];k.m.material.opacity=o*(src?src.material.uniforms.opacity.value:0);}}

// ======== stops 5–8: predictions, playlist, memory box, theatre post ========
// Plates are the flights' last frames; every action (the King's crank, Marie, the lid, tiles, the envelope) happens
// with the camera still, over the plate, and returns to the plate's own pose.
const C=(k,d)=>(CONTENT&&CONTENT[k]!=null)?CONTENT[k]:d;
const BASE={};
function plateStop(k,src,order=11){const m=add(k,rect(FR,mat(blank),order));m.userData.src=src;BASE[k]=m;return m;}
plateStop('pred','assets/pred.jpg');plateStop('play','assets/play.jpg');plateStop('memoC','assets/memo_c.jpg');plateStop('memo','assets/memo.jpg');plateStop('mail','assets/mail.jpg');
const plateLoads={};
function loadPlate(k){if(!route.enabled(k==='memoC'?'memo':k)||!BASE[k])return Promise.resolve();if(plateLoads[k])return plateLoads[k];const m=BASE[k];
  plateLoads[k]=loadImg(m.userData.src).then(i=>{const t=texOf(i);m.material.uniforms.map.value=t;m.userData.tex=t;if(k==='memo')tileTex(t);return i;}).catch(e=>{plateLoads[k]=null;console.warn('plate',k,e);});return plateLoads[k];}
let lastScreen=null;
const shot=(x,y)=>lastScreen?lastScreen(x,y):{x:innerWidth/2,y:innerHeight/2};

// ---- stop 5: the Mouse King turns the crank, a ticket comes out with one of the predictions
const KING={x:420,y:20,w:1280,h:1060},PRED_SLOT={x:1500,y:500};
const kingV=mkVideo('king_ticket',false);kingV.preload='none';
const whiskerArea={x:1029,y:155,w:196,h:230};
const velvet=mat(blank,{clip:[1029,155,1225,385],feather:W(12),opacity:0});
const velvetPatch=add('pred',rect(whiskerArea,velvet,12));
const velvetUV=velvetPatch.geometry.getAttribute('uv');
for(let i=0;i<velvetUV.count;i++){
  const x=whiskerArea.x+velvetUV.getX(i)*whiskerArea.w;
  const y=390+(1-velvetUV.getY(i))*12;
  velvetUV.setXY(i,x/FR.w,1-y/FR.h);
}
const kingMesh=add('pred',rect(KING,mat(texOf(kingV),{packed:true,opacity:0}),13));
// The packed motion matte drops fine hairs and is empty at the two still poses.
// Recover fur and whisker highlights from the colour half over stationary velvet.
velvet.uniforms.kingFrame={value:kingMesh.material.uniforms.map.value};
velvet.fragmentShader=velvet.fragmentShader.replace('void main(){','uniform sampler2D kingFrame; void main(){')
  .replace('float m=smoothstep', `
    vec2 pixel=vec2(vW.x,1.-vW.y)*${PH}.;
    vec2 kingUV=(pixel-vec2(${KING.x}.,${KING.y}.))/vec2(${KING.w}.,${KING.h}.);
    vec3 moving=texture2D(kingFrame,vec2(kingUV.x*.5,1.-kingUV.y)).rgb;
    float detail=max(moving.g-c.g,moving.b-c.b);
    c.rgb=mix(c.rgb,moving,smoothstep(.018,.075,detail));
    float m=smoothstep`);
let kingWarm=false;function warmKing(){if(kingWarm||REDUCE)return;kingWarm=true;kingV.preload='auto';try{kingV.load();}catch(e){}}
let predRun=null,ticketOpen=false,kingA=0;
function predPick(){const L=C('predictions',[]);if(!L.length)return '';let bag=[];try{bag=JSON.parse(localStorage.getItem('likard_pred_bag')||'[]');}catch(e){}
  bag=Array.isArray(bag)?bag.filter(i=>Number.isInteger(i)&&i>=0&&i<L.length):[];
  if(!bag.length){bag=[...L.keys()];for(let i=bag.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[bag[i],bag[j]]=[bag[j],bag[i]];}
    let last=-1;try{last=parseInt(localStorage.getItem('likard_pred_last')??'-1',10);}catch(e){}if(bag.length>1&&bag[0]===last)bag.push(bag.shift());}
  const k=bag.shift();try{localStorage.setItem('likard_pred_bag',JSON.stringify(bag));localStorage.setItem('likard_pred_last',String(k));}catch(e){}return L[k];}
function predGo(){if(predRun)return;const b=$('#pred-go');b.disabled=true;b.setAttribute('aria-busy','true');
  $('#ticket-t').textContent=predPick();
  if(!REDUCE&&!NOGL&&kingV.readyState>=2){try{kingV.currentTime=0;}catch(e){}kingV.playbackRate=1.2;kingV.play().catch(()=>{});predRun={shown:false,clip:true};}
  else{predRun={shown:false,clip:false};setTimeout(()=>{if(predRun&&!predRun.shown)showTicket();},REDUCE||NOGL?80:450);}}
function showTicket(){if(!predRun)return;predRun.shown=true;const tk=$('#ticket');tk.hidden=false;const box=tk.querySelector('.tk');
  const p=predRun.top?{x:innerWidth/2,y:innerHeight/2}:shot(PRED_SLOT.x,PRED_SLOT.y),r=box.getBoundingClientRect();box.style.transformOrigin=`${Math.round(p.x-r.left)}px ${Math.round(p.y-r.top)}px`;
  if(!REDUCE&&box.animate)box.animate([{transform:'scale(.1) rotate(-4deg)',opacity:0},{transform:'scale(1) rotate(0)',opacity:1}],{duration:700,easing:'cubic-bezier(.2,.8,.2,1)'});
  ticketOpen=true;$('#ticket-close').focus();}
function predFree(){predRun=null;const b=$('#pred-go');b.disabled=false;b.removeAttribute('aria-busy');}
function closeTicket(quiet){if(!ticketOpen)return;const top=predRun&&predRun.top;ticketOpen=false;$('#ticket').hidden=true;if(!kingV.paused)kingV.pause();predFree();
  const b=$('#pred-go');b.textContent='Ещё предсказание';if(!quiet)(top?$('#t-pred'):b).focus();}
function predTop(){if(predRun&&!predRun.top)return;if(ticketOpen)closeTicket(true);$('#ticket-t').textContent=predPick();predRun={shown:false,clip:false,top:true};showTicket();}
function predStep(at,dt){const on=NOGL||at==='pred';$('#pred').classList.toggle('show',on);
  if(on)warmKing();
  if(!on){if(!kingV.paused)kingV.pause();if(predRun&&!predRun.top){if(ticketOpen)closeTicket(true);predFree();}}
  else if(predRun&&predRun.clip&&!predRun.shown&&kingV.currentTime>=2.5)showTicket();
  const t=kingV.currentTime,D=kingV.duration||5,live=on&&!kingV.paused&&!kingV.ended&&t>0;
  const tgt=live?sstep(0,.15,t)*(1-sstep(D-.3,D,t)):0;kingA=live?tgt:Math.max(0,kingA-dt/.22);
  const opacity=kingA*BASE.pred.material.uniforms.opacity.value;
  velvet.uniforms.map.value=BASE.pred.material.uniforms.map.value;
  velvet.uniforms.opacity.value=opacity;
  velvetPatch.visible=opacity>0;
  kingMesh.material.uniforms.opacity.value=opacity;}

// ---- stop 6: the playlist, with motion indexed to the DJ set's audio clock.
const MARIE={x:1600,y:150,w:900,h:1150};
const marieV=mkVideo('marie_play');marieV.preload='none';
let marieA=0,vinylAngle=0,playlistMotion,playlistMotionRequest;
let stillMarieStage,stillMarieCanvas;
const marieMesh=add('play',rect(MARIE,mat(texOf(marieV),{packed:true,opacity:0}),13));
const vinylMat=new THREE.ShaderMaterial({
  uniforms:{angle:{value:0},energy:{value:0}},transparent:true,depthWrite:false,depthTest:false,
  vertexShader:VS,
  fragmentShader:`varying vec2 vUv;uniform float angle,energy;
  void main(){
    vec2 p=2.*vUv-1.;float r=length(p);
    float arc=pow(.5+.5*cos(atan(p.y,p.x)-angle),22.);
    float ring=smoothstep(.22,.40,r)*(1.-smoothstep(.72,.99,r));
    gl_FragColor=vec4(1.,.72,.38,arc*ring*energy);
  }`});
const vinylLight=add('play',rect({x:146,y:333,w:2180,h:815},vinylMat,12));
const setAudio=$('#playlist-audio');
const catalog=setupCatalog(setAudio,plOpen);
let setFlow=false;
let countedRecord=false;
for(const event of ['pause','ended','emptied'])setAudio.addEventListener(event,()=>{countedRecord=false;});
setAudio.addEventListener('playing',()=>{
  if(!countedRecord){countedRecord=true;window.likardEvent?.('record',$('#play-title').textContent);}
});
function warmPlaylistMotion(){
  if(!catalog.builtIn())return;
  playlistMotionRequest??=fetch('assets/christmas-lounge/motion.bin')
    .then(r=>{if(!r.ok)throw new Error('Motion unavailable');return r.arrayBuffer();})
    .then(bytes=>{playlistMotion=new Uint8Array(bytes);})
    .catch(()=>{playlistMotionRequest=null;});
}
function plOpen(){
  $('#play-note').textContent='';
  warmPlaylistMotion();
  const track=catalog.current();
  if(!track){$('#play-note').textContent='Пластинка пока пуста.';return;}
  if(setAudio.getAttribute('src')!==track.url)setAudio.src=track.url;
  if(radioActive())toggleRadio();
  setAudio.play().catch(error=>{if(error.name!=='AbortError')$('#play-note').textContent='Не удалось включить пластинку. Попробуйте ещё раз.';});
}
function toggleRecord(){if(!route.enabled('play'))return;if(setAudio.paused)plOpen();else setAudio.pause();}
function clock(seconds){
  const n=Math.floor(seconds);
  return Math.floor(n/60)+':'+String(n%60).padStart(2,'0');
}
function updateRecordTime(){
  const seek=$('#record-seek'),duration=setAudio.duration;
  seek.disabled=!Number.isFinite(duration)||duration<=0;
  if(!seek.disabled){seek.max=duration;$('#record-length').textContent=clock(duration);}
  seek.value=setAudio.currentTime;
  const time=clock(setAudio.currentTime);
  seek.setAttribute('aria-valuetext',time);
  $('#record-time').textContent=time;
}
$('#record-seek').oninput=e=>{if(Number.isFinite(setAudio.duration))setAudio.currentTime=+e.target.value;};
for(const event of ['timeupdate','durationchange','emptied'])setAudio.addEventListener(event,updateRecordTime);
for(const event of ['play','pause','ended','error'])setAudio.addEventListener(event,()=>{
  const playing=!setAudio.paused&&!setAudio.error;
  const button=$('#play-open');
  button.textContent=playing?'Ⅱ':'▶';
  button.setAttribute('aria-label',playing?'Приостановить пластинку':'Слушать пластинку');
  renderPult();
});
setAudio.addEventListener('play',()=>{
  if(radioActive())toggleRadio();
  $('#play-note').textContent='';
  warmPlaylistMotion();
});
setAudio.addEventListener('playing',()=>{setFlow=true;});
for(const event of ['pause','waiting','seeking','ended','error'])setAudio.addEventListener(event,()=>{setFlow=false;});
setAudio.addEventListener('seeked',()=>{setFlow=!setAudio.paused&&setAudio.readyState>=3;});
setAudio.addEventListener('error',()=>{$('#play-note').textContent='Не удалось загрузить сет. Попробуйте ещё раз.';setAudio.removeAttribute('src');});
onRadioState(()=>{if(radioActive()&&!setAudio.paused)setAudio.pause();});
function playStep(at,dt){
  const on=at==='play';
  $('#play').classList.toggle('show',NOGL||on);
  const live=on&&!REDUCE&&setFlow&&!setAudio.paused;
  const time=setAudio.currentTime;
  const index=Math.min(Math.floor(time*25)*2,(playlistMotion?.length??0)-2);
  const [body,pulse]=catalog.builtIn()?[(playlistMotion?.[index]??0)/255,(playlistMotion?.[index+1]??0)/255]:(live?catalog.measure():[0,0]);
  if(on&&!REDUCE&&marieV.preload==='none'){marieV.preload='auto';marieV.load();}
  if(live){
    if(marieV.paused&&marieV.readyState>=2)marieV.play().catch(()=>{});
    marieV.playbackRate=lerp(marieV.playbackRate,.66+.40*body+.48*pulse,Math.min(1,dt*9));
    vinylAngle+=dt*(1.9+.6*body+1.4*pulse);
  }else if(!marieV.paused)marieV.pause();
  const t=marieV.currentTime,D=marieV.duration||5;
  const alpha=live&&!marieV.paused?sstep(0,.24,t)*(1-sstep(D-.32,D,t)):0;
  marieA=lerp(marieA,alpha,Math.min(1,dt*12));
  marieMesh.material.uniforms.opacity.value=marieA*BASE.play.material.uniforms.opacity.value;
  const light=live?(.04+.09*body+.27*pulse):0;
  vinylMat.uniforms.angle.value=vinylAngle;
  vinylMat.uniforms.energy.value=light*BASE.play.material.uniforms.opacity.value;
  if(stillMarieCanvas){
    if(live||marieA>.02)stillMarieCanvas.render(marieV,null,marieA);
    stillMarieStage.style.setProperty('--marie-opacity',marieA.toFixed(3));
    stillMarieStage.style.setProperty('--vinyl-energy',light.toFixed(3));
    stillMarieStage.style.setProperty('--vinyl-angle',`${vinylAngle}rad`);
  }
}
function setupStillMarie(){
  const image=stillStops.get('play').querySelector('img');
  stillMarieStage=document.createElement('div');stillMarieStage.className='still-marie-stage';
  image.before(stillMarieStage);stillMarieStage.append(image);
  const canvas=document.createElement('canvas');canvas.setAttribute('aria-hidden','true');
  Object.assign(canvas.style,{left:MARIE.x/FR.w*100+'%',top:MARIE.y/FR.h*100+'%',
    width:MARIE.w/FR.w*100+'%',height:MARIE.h/FR.h*100+'%'});
  stillMarieStage.append(canvas);stillMarieCanvas=createConductorCanvas(canvas,250,320);
}

// ---- stop 7: the memory box. The lid opens with the scroll (its own clip, camera still); 3×3 field:
// eight tiles = four pictures twice, the seal in the middle opens the wish after four pairs.
let MEMO_STATE={order:[],done:[],won:false};
const TILES=[[582,748,960,1200,955,1200],[582,748,1222,1463,1220,1465],[582,748,1487,1733,1490,1735],[764,953,940,1195,935,1197],[764,953,1493,1748,1497,1752],[967,1178,915,1190,910,1192],[967,1178,1213,1483,1212,1486],[967,1178,1503,1778,1506,1782]];
const SEAL={x:1345,y:850,r:132};
const faceTex=[1,2,3,4].map(i=>{const t=new THREE.Texture();t.colorSpace=THREE.NoColorSpace;t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;
  if(MEMO_ON&&!NOGL)loadImg(`assets/memory/face${i}.jpg`).then(img=>{t.image=img;t.needsUpdate=true;});return t;});
const TVS=`attribute vec2 puv;varying vec2 vUv;varying vec2 vP;void main(){vUv=uv;vP=puv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const TFS=`uniform sampler2D plate;uniform sampler2D face;uniform float flip;uniform float glow;uniform float opacity;varying vec2 vUv;varying vec2 vP;
void main(){vec4 c;if(flip<.5)c=texture2D(plate,vec2(vP.x/2688.,1.-vP.y/1512.));else c=texture2D(face,vUv);
 float e=min(min(vUv.x,1.-vUv.x),min(vUv.y,1.-vUv.y));float shade=1.-.35*sin(3.14159*flip);
 vec3 col=c.rgb*shade+glow*vec3(1.,.78,.42)*(1.-smoothstep(0.,.07,e))*.9;
 gl_FragColor=vec4(col,opacity);}`;
const tiles=TILES.map((T,i)=>{const g=new THREE.BufferGeometry();const pos=new Float32Array(12),puv=new Float32Array(8);
  const [yt,yb,x0t,x1t,x0b,x1b]=T;const P=[[x0t,yt],[x1t,yt],[x0b,yb],[x1b,yb]];P.forEach(([x,y],k)=>{puv[k*2]=x;puv[k*2+1]=y;});
  g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array([0,1,1,1,0,0,1,0]),2));g.setAttribute('puv',new THREE.BufferAttribute(puv,2));g.setIndex([0,2,1,2,3,1]);
  const m=new THREE.ShaderMaterial({uniforms:{plate:{value:blank},face:{value:blank},flip:{value:0},glow:{value:0},opacity:{value:1}},vertexShader:TVS,fragmentShader:TFS,transparent:true,depthWrite:false,depthTest:false,side:THREE.DoubleSide});
  const mesh=new THREE.Mesh(g,m);mesh.renderOrder=13;mesh.frustumCulled=false;scene.add(mesh);add('memo',mesh);
  const hg=new THREE.BufferGeometry();const hp=new Float32Array(12);P.forEach(([x,y],k)=>{hp[k*3]=W(x);hp[k*3+1]=1-W(y);});hg.setAttribute('position',new THREE.BufferAttribute(hp,3));hg.setIndex([0,2,1,2,3,1]);
  const hole=new THREE.Mesh(hg,new THREE.MeshBasicMaterial({color:0x1d070b,transparent:true,opacity:0,depthWrite:false,depthTest:false,side:THREE.DoubleSide}));hole.renderOrder=12;hole.frustumCulled=false;scene.add(hole);add('memo',hole);
  return {mesh,hole,P,f:0,tgt:0,glow:0};});
function tileTex(t){for(const tl of tiles)tl.mesh.material.uniforms.plate.value=t;seal.mesh.material.uniforms.plate.value=t;loadSealFace();}
function tileGeom(tl){const k=Math.abs(Math.cos(Math.PI*tl.f)),lift=1+.07*Math.sin(Math.PI*tl.f),pos=tl.mesh.geometry.attributes.position;
  const [a,b,c,d]=tl.P,ct=(a[0]+b[0])/2,cb=(c[0]+d[0])/2,cy=(a[1]+c[1])/2;
  [[a,ct],[b,ct],[c,cb],[d,cb]].forEach(([p,cx],i)=>{pos.array[i*3]=W(cx+(p[0]-cx)*k*lift);pos.array[i*3+1]=1-W(cy+(p[1]-cy)*lift);});pos.needsUpdate=true;}
tiles.forEach(tileGeom);
// the seal in the middle is a coin: the Bolshoi relief while the game is on; after the fourth pair it turns over and shows
// the gold LIKARD mark (the reward), then the wish opens. Like the tiles it lies face-up only while the camera is at the box.
const SC={x0:1190,y0:726,x1:1500,y1:974,cx:1345.5,cy:848,rx:127.5,ry:102,t:11};
const gf=v=>Number.isInteger(v)?v+'.0':String(v);
const sealFace=new THREE.Texture();sealFace.colorSpace=THREE.NoColorSpace;sealFace.minFilter=THREE.LinearFilter;sealFace.generateMipmaps=false;
let sealFaceP=null;function loadSealFace(){if(!sealFaceP)sealFaceP=loadImg('assets/memory/seal_logo.jpg').then(i=>{sealFace.image=i;sealFace.needsUpdate=true;}).catch(()=>{sealFaceP=null;});}
const SFS=`uniform sampler2D plate;uniform sampler2D face;uniform float flip;uniform float opacity;uniform float hole;varying vec2 vUv;
void main(){vec2 p=vec2(${SC.x0}.+vUv.x*${SC.x1-SC.x0}.,${SC.y0}.+(1.-vUv.y)*${SC.y1-SC.y0}.);
 float yy=clamp(p.y-${gf(SC.cy)},0.,${SC.t}.);float r=length(vec2((p.x-${gf(SC.cx)})/${gf(SC.rx)},(p.y-${gf(SC.cy)}-yy)/${gf(SC.ry)}));float m=1.-smoothstep(.988,1.004,r);
 if(hole>.5){gl_FragColor=vec4(.11,.03,.045,m*.94*opacity);return;}
 vec4 c=flip<.5?texture2D(plate,vec2(p.x/2688.,1.-p.y/1512.)):texture2D(face,vUv);
 gl_FragColor=vec4(c.rgb*(1.-.35*sin(3.14159*flip)),m*opacity);}`;
function sealQuad(hole,order){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(12),3));
  g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array([0,1,1,1,0,0,1,0]),2));g.setIndex([0,2,1,2,3,1]);
  const m=new THREE.ShaderMaterial({uniforms:{plate:{value:blank},face:{value:sealFace},flip:{value:0},opacity:{value:1},hole:{value:hole}},vertexShader:TVS.replace('attribute vec2 puv;','').replace('vP=puv;',''),fragmentShader:SFS,transparent:true,depthWrite:false,depthTest:false,side:THREE.DoubleSide});
  const mesh=new THREE.Mesh(g,m);mesh.renderOrder=order;mesh.frustumCulled=false;scene.add(mesh);add('memo',mesh);return mesh;}
const seal={mesh:sealQuad(0,13),hole:sealQuad(1,12),f:0};
function sealGeom(mesh,f){const k=Math.abs(Math.cos(Math.PI*f)),lift=1+.06*Math.sin(Math.PI*f),pos=mesh.geometry.attributes.position;
  [[SC.x0,SC.y0],[SC.x1,SC.y0],[SC.x0,SC.y1],[SC.x1,SC.y1]].forEach(([x,y],i)=>{pos.array[i*3]=W(SC.cx+(x-SC.cx)*k*lift);pos.array[i*3+1]=1-W(SC.cy+(y-SC.cy)*lift);});pos.needsUpdate=true;}
sealGeom(seal.mesh,0);sealGeom(seal.hole,0);
const sealGlow=add('memo',new THREE.Mesh(new THREE.PlaneGeometry(W(SEAL.r*3.2),W(SEAL.r*3.2)),new THREE.MeshBasicMaterial({map:glow,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,depthTest:false,opacity:0,color:0xffd08a})));
sealGlow.position.set(W(SEAL.x),1-W(SEAL.y),0);sealGlow.renderOrder=14;scene.add(sealGlow);
let memOpen=[],memLock=false;
function memNew(){const a=[0,0,1,1,2,2,3,3];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
  MEMO_STATE={order:a,done:[],won:false};memOpen=[];memLock=false;$('#wish').hidden=true;memRender();}
const PICS=['Щелкунчик','балерина Мари','Мышиный король','волшебная ёлка'];
function memRender(){const S=MEMO_STATE;tiles.forEach((tl,i)=>{const open=S.done.includes(i)||memOpen.includes(i);tl.tgt=open?1:0;tl.mesh.material.uniforms.face.value=faceTex[S.order[i]];tl.glow=S.done.includes(i)?1:0;
    const b=$('#tb'+i);b.classList.toggle('open',open);b.classList.toggle('done',S.done.includes(i));b.querySelector('img').src=`assets/memory/face${S.order[i]+1}.jpg`;
    b.setAttribute('aria-label',`Плитка ${i<4?i+1:i+2}: `+(open?PICS[S.order[i]]+(S.done.includes(i)?', пара найдена':''):'закрыта'));
    b.setAttribute('aria-disabled',String(S.done.includes(i)||S.won));});
  const pairs=S.done.length/2;$('#memo-status').textContent=S.won?'Все пары найдены! Печать открыта.':pairs?`Найдено пар: ${pairs} из 4`:'Откройте две плитки и найдите одинаковые';
  $('#seal-btn').hidden=!S.won;$('#seal-btn').classList.toggle('won',S.won);$('#memo-reset').hidden=!(S.done.length||memOpen.length);}
function memClick(i){const S=MEMO_STATE;if(memLock||S.won||S.done.includes(i)||memOpen.includes(i))return;memOpen.push(i);memRender();
  if(memOpen.length<2)return;memLock=true;const [a,b]=memOpen;
  setTimeout(()=>{if(S!==MEMO_STATE)return;
    if(S.order[a]===S.order[b]){S.done.push(a,b);memOpen=[];memLock=false;if(S.done.length===8){S.won=true;setTimeout(()=>{if(S===MEMO_STATE)openWish();},REDUCE?100:1500);}memRender();$('#memo-live').textContent=S.won?'Все пары найдены':'Пара найдена: '+PICS[S.order[a]];}
    else{$('#memo-live').textContent='Не совпало';setTimeout(()=>{if(S===MEMO_STATE){memOpen=[];memLock=false;memRender();}},REDUCE?500:750);}},REDUCE?250:650);}
function openWish(){const w=C('wish',[]);const L=Array.isArray(w)?w:[String(w)];const box=$('#wish-t');box.replaceChildren(...L.filter(Boolean).map(t=>{const p=document.createElement('p');p.textContent=t;return p;}));
  $('#wish').hidden=false;const c=$('#wish .tk');if(!REDUCE&&c.animate)c.animate([{transform:'scale(.6)',opacity:0},{transform:'scale(1)',opacity:1}],{duration:600,easing:'cubic-bezier(.2,.8,.2,1)'});$('#wish-close').focus();}
function closeWish(){if($('#wish').hidden)return;$('#wish').hidden=true;($('#seal-btn').hidden?$('#memo-reset'):$('#seal-btn')).focus();}
function memoStep(at,dt,t){const on=(NOGL||at==='memo')&&MEMO_ON;$('#memo').classList.toggle('show',on);if(!on&&!$('#wish').hidden&&at!=='memo'&&sheetKind!=='memo')$('#wish').hidden=true;
  const op=BASE.memo.material.uniforms.opacity.value;
  // the tiles turn back face-down when the visitor leaves (the flights show a closed set) and open again on return
  const here=at==='memo'||NOGL;
  for(const tl of tiles){const goal=here?tl.tgt:0,d=goal-tl.f;if(Math.abs(d)>1e-3){tl.f=REDUCE?goal:clamp(tl.f+Math.sign(d)*dt/.42,0,1);tileGeom(tl);}
    const u=tl.mesh.material.uniforms;u.flip.value=tl.f;u.glow.value+=((here?tl.glow:0)-u.glow.value)*(1-Math.exp(-dt/.25));u.opacity.value=op;tl.mesh.visible=tl.hole.visible=BASE.memo.visible;
    tl.hole.material.opacity=(tl.f>.001&&tl.f<.999?.94:0)*op;}
  {const goal=here&&MEMO_STATE.won&&sealFace.image?1:0,d=goal-seal.f;if(Math.abs(d)>1e-3){seal.f=REDUCE?goal:clamp(seal.f+Math.sign(d)*dt/.7,0,1);sealGeom(seal.mesh,seal.f);}
   const u=seal.mesh.material.uniforms;u.flip.value=seal.f;u.opacity.value=op;seal.mesh.visible=seal.hole.visible=BASE.memo.visible;
   seal.hole.material.uniforms.opacity.value=(seal.f>.001&&seal.f<.999?1:0)*op;}
  sealGlow.material.opacity=MEMO_STATE.won&&here?op*(.55+.25*Math.sin(t*2.2))*sstep(.6,1,seal.f||(sealFace.image?0:1)):0;}

// ---- stop 8: chat. Messages stay plain text and photos come from their own site endpoint.
const MAIL_SLOT={x:840,y:605};
const CHAT={mode:'wait',msgs:[],reply:null,busy:false,fetching:false,timer:0,seen:0,photo:null,photoPending:false,photoVersion:0,revision:0,key:null,signature:''};
const chatFlash=add('mail',rect({x:MAIL_SLOT.x-200,y:MAIL_SLOT.y-110,w:400,h:220},
  new THREE.MeshBasicMaterial({map:glow,color:0xffbb60,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}),17));
const chatReflection=add('mail',rect({x:MAIL_SLOT.x-125,y:MAIL_SLOT.y-52,w:250,h:104},
  new THREE.MeshBasicMaterial({map:glow,color:0xffe6a3,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}),18));
let chatLightStart=-Infinity,chatFlight=null;
function apiBase(){const a=C('api','api/');return typeof a==='string'?a:'api/';}
function uid(){return (crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2));}
function draftLoad(){try{return JSON.parse(localStorage.getItem('likard_chat_draft')||'null')||{};}catch(e){return {};}}
function draftSave(){const d={name:$('#chat-name').value,text:$('#chat-text').value,parent:CHAT.reply?CHAT.reply.id:null,key:CHAT.key};try{localStorage.setItem('likard_chat_draft',JSON.stringify(d));}catch(e){}}
// backends: the site's own PHP API (production), else the shared store of the Claude page (preview), else none
async function chatFetch(){if(CHAT.fetching||CHAT.mode==='db'||CHAT.mode==='dbwait')return;
  CHAT.fetching=true;
  const revision=CHAT.revision;
  try{const r=await fetch(apiBase()+'chat.php?limit=200',{cache:'no-store'});if(!r.ok||!/json/.test(r.headers.get('content-type')||''))throw new Error('http '+r.status);const j=await r.json();if(!j||!j.ok)throw new Error('bad');
    CHAT.mode='server';chatMode();if(revision===CHAT.revision)chatRender(j.messages||[]);}
  catch(e){if(CHAT.mode!=='server')chatDb();}
  finally{CHAT.fetching=false;}
}
async function chatDb(){CHAT.mode='dbwait';let db=null;try{db=window.claude&&typeof window.claude.use==='function'?await window.claude.use('db'):null;}catch(e){db=null;}
  if(!db){CHAT.mode='none';chatMode();return;}
  CHAT.db=db;CHAT.mode='db';chatMode();const tm=setTimeout(()=>{if(!CHAT.msgs.length)$('#chat-err').textContent='Сообщения пока не загрузились — проверьте соединение.';},10000);
  db.collection('chat').orderBy('ts','asc').limit(300).onSnapshot(snap=>{clearTimeout(tm);if(!snap.metadata.fromCache&&/загрузились/.test($('#chat-err').textContent))$('#chat-err').textContent='';
      chatRender(snap.docs.map(d=>{const v=d.data()||{};return {id:d.id,parent:typeof v.parent==='string'?v.parent:null,name:String(v.name||'').slice(0,40),text:String(v.text||'').slice(0,500),ts:Math.round((+v.ts||0)/1000),deleted:!!v.deleted};}));},
    err=>{clearTimeout(tm);if(err&&err.code!=='unavailable'){CHAT.mode='none';chatMode();}});}
function chatMode(){
  const off=CHAT.mode==='none'||CHAT.mode==='dbwait';
  const canSend=CHAT.mode==='server'||CHAT.mode==='db';
  const canAttach=CHAT.mode==='server'&&!CHAT.busy&&!CHAT.photoPending;
  $('#chat-off').hidden=CHAT.mode!=='none';
  $('#chat-send').disabled=!canSend||CHAT.busy||CHAT.photoPending;
  for(const field of [$('#chat-name'),$('#chat-text')]){field.disabled=off;field.readOnly=CHAT.busy;}
  $('#chat-photo').disabled=!canAttach;
  $('#chat-attach').setAttribute('aria-disabled',String(!canAttach));
  $('#chat-photo-remove').disabled=CHAT.busy;
}
function chatChanged(){CHAT.key=null;draftSave();}
function showChatPhoto(photo){
  CHAT.photo=photo;
  $('#chat-preview').hidden=!photo;
  const preview=$('#chat-preview-image');
  if(photo)preview.src=photo;else preview.removeAttribute('src');
}
async function chatPickPhoto(){
  const input=$('#chat-photo'),file=input.files?.[0];
  if(!file||CHAT.busy||CHAT.mode!=='server')return;
  input.value='';
  const version=++CHAT.photoVersion;
  CHAT.photoPending=true;
  chatMode();
  const status=$('#chat-err');
  status.textContent='Подготавливаем фото…';
  try{
    const photo=await prepareChatPhoto(file);
    if(version!==CHAT.photoVersion)return;
    showChatPhoto(photo);
    chatChanged();
    status.textContent='';
  }catch(error){if(version===CHAT.photoVersion)status.textContent=error.message;}
  finally{
    if(version===CHAT.photoVersion){CHAT.photoPending=false;chatMode();}
  }
}
function chatRemovePhoto(){
  CHAT.photoVersion++;
  CHAT.photoPending=false;
  showChatPhoto(null);
  chatChanged();
  chatMode();
}
function fmtTime(ts){try{return new Date(ts*1000).toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'});}catch(e){return '';}}
function chatRender(list){
  CHAT.msgs=list;
  const signature=JSON.stringify(list);
  if(signature===CHAT.signature)return;
  CHAT.signature=signature;
  const feed=$('#chat-feed'),previousTop=feed.scrollTop,previousLast=feed.lastElementChild?.dataset.id;
  const atBottom=chatAtBottom(),byId=new Map(list.map(m=>[m.id,m]));
  feed.replaceChildren(...list.map(m=>{
    const li=document.createElement('article');
    li.className='msg'+(m.deleted?' del':'');li.dataset.id=m.id;
    if(m.parent){
      const p=byId.get(m.parent),q=document.createElement('p');
      q.className='quote';
      q.textContent=p&&!p.deleted?`${p.name}: ${p.text?p.text.slice(0,80)+(p.text.length>80?'…':''):'Фото'}`:'Сообщение удалено';
      li.append(q);
    }
    const h=document.createElement('p');h.className='who';
    const b=document.createElement('b');b.textContent=m.deleted?'—':m.name;if(m.editorial&&!m.deleted){b.append(' · официальный ответ');b.classList.add('official');}
    const tm=document.createElement('span');tm.textContent=fmtTime(m.ts);h.append(b,tm);
    if(m.edited&&!m.deleted){const edited=document.createElement('span');edited.textContent='исправлено';h.append(edited);}
    li.append(h);
    if(m.deleted||m.text){
      const t=document.createElement('p');t.className='txt';t.textContent=m.deleted?'Сообщение удалено':m.text;li.append(t);
    }
    const photo=m.deleted?null:chatPhotoUrl(m.image);
    if(photo){
      const link=document.createElement('a');link.className='chat-photo-link';link.href=photo;link.target='_blank';link.rel='noopener';
      link.setAttribute('aria-label','Открыть фото из сообщения');
      const image=document.createElement('img');image.className='chat-photo-image';image.src=photo;image.alt='Фото в сообщении';
      image.loading='lazy';image.decoding='async';link.append(image);li.append(link);
    }
    if(!m.deleted){
      const reply=document.createElement('button');reply.type='button';reply.className='rep';reply.textContent='Ответить';
      reply.setAttribute('aria-label','Ответить '+m.name);reply.onclick=()=>chatReply(m);li.append(reply);
    }
    return li;
  }));
  if(!list.length){const empty=document.createElement('p');empty.className='empty';empty.textContent='Здесь появятся поздравления. Напишите первым!';feed.append(empty);}
  if(atBottom||!CHAT.seen)chatToBottom();
  else{
    feed.scrollTop=previousTop;
    if(list.length&&String(list.at(-1).id)!==previousLast)$('#chat-latest').hidden=false;
  }
  CHAT.seen=list.length;
}
function chatAtBottom(){
  const feed=$('#chat-feed');
  return feed.scrollHeight-feed.scrollTop-feed.clientHeight<28;
}
function chatToBottom(){
  const feed=$('#chat-feed');
  feed.scrollTop=feed.scrollHeight;
  $('#chat-latest').hidden=true;
}
function chatReply(m){
  if(CHAT.busy&&m)return;
  CHAT.reply=m?{id:m.id,name:m.name}:null;$('#chat-reply').hidden=!m;
  if(m){$('#chat-reply-to').textContent=m.name;$('#chat-text').focus();}
  chatChanged();
}
async function chatSend(e){
  e.preventDefault();
  if(CHAT.busy||CHAT.photoPending||!(CHAT.mode==='server'||CHAT.mode==='db'))return;
  const name=$('#chat-name').value.trim(),text=$('#chat-text').value.trim(),photo=CHAT.photo;
  const err=$('#chat-err');
  if(!name||(!text&&!photo)){
    err.textContent=!name?'Напишите, пожалуйста, имя.':'Напишите сообщение или прикрепите фото.';
    (!name?$('#chat-name'):$('#chat-text')).focus();return;
  }
  CHAT.busy=true;chatMode();err.textContent='';
  if(!CHAT.key)CHAT.key=uid();draftSave();
  try{
    let sentId=null;
    if(CHAT.mode==='db'){
      const key=String(CHAT.key).replace(/[^A-Za-z0-9_-]/g,'').slice(0,64);
      try{await CHAT.db.collection('chat').doc(key).set({name,text,parent:CHAT.reply?String(CHAT.reply.id):null,ts:Date.now()});}
      catch(x){
        if(x&&x.code==='invalid_argument'){$('#chat-off').textContent='У вас доступ только для чтения: писать в чат могут участники с правом редактирования.';CHAT.mode='none';chatMode();}
        throw new Error(x&&x.code==='quota_exceeded'?'Чат переполнен — сообщение не сохранилось.':'Не удалось отправить. Черновик сохранён — попробуйте ещё раз.');
      }
    }else{
      const payload={name,text,parent:CHAT.reply?CHAT.reply.id:null,key:CHAT.key};
      if(photo)payload.image=photo.slice(photo.indexOf(',')+1);
      const r=await fetch(apiBase()+'chat.php',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
      const j=await r.json().catch(()=>null);
      if(!r.ok||!j||!j.ok)throw new Error((j&&j.error)||('http '+r.status));
      sentId=j.message.id;
      CHAT.revision++;
      const ex=CHAT.msgs.filter(m=>m.id!==sentId);chatRender([...ex,j.message].sort((a,b)=>a.id-b.id));
    }
    envelope(photo,sentId);
    $('#chat-text').value='';showChatPhoto(null);chatReply(null);
    try{localStorage.setItem('likard_chat_name',name);}catch(x){}
    chatToBottom();
    CHAT.timer=0;
  }catch(x){
    err.textContent=typeof x.message==='string'&&x.message.length<120&&!/^http|Failed|NetworkError|bad/.test(x.message)?x.message:'Не удалось отправить. Черновик сохранён — попробуйте ещё раз.';
  }finally{CHAT.busy=false;chatMode();}
}
function chatSlotPoint(){
  if(!NOGL)return shot(MAIL_SLOT.x,MAIL_SLOT.y);
  const image=stillStops.get('mail')?.querySelector('img');
  if(!image)return null;
  const r=image.getBoundingClientRect();
  return {x:r.left+r.width*MAIL_SLOT.x/2688,y:r.top+r.height*MAIL_SLOT.y/1512};
}
function envelope(photo,sentId){
  if(REDUCE)return;
  const sent=sentId===null?null:$('#chat-feed').querySelector(`[data-id="${sentId}"]`);
  sent?.animate?.([{opacity:.55,transform:'translateY(7px)'},{opacity:1,transform:'translateY(0)'}],{duration:420,easing:'ease-out'});
  if(document.body.dataset.at!=='mail'||sheetKind)return;
  const p=chatSlotPoint(),f=$('#chat-send').getBoundingClientRect();
  if(!p||p.x<12||p.x>innerWidth-12||p.y<65||p.y>innerHeight-65){chatLightStart=performance.now();return;}
  if(chatFlight)chatFlight.cancel();
  const envelopeNode=$('#envfly');
  envelopeNode.setAttribute('hidden','');
  const e=photo?document.createElement('img'):envelopeNode;
  if(!e.animate)return;
  const x0=f.left+f.width/2-30,y0=f.top-10;
  if(photo){
    e.className='chat-photo-flight';e.src=photo;e.alt='';e.setAttribute('aria-hidden','true');
    document.body.append(e);
  }else e.removeAttribute('hidden');
  e.style.left=x0+'px';e.style.top=y0+'px';
  const dx=p.x-x0-30,dy=p.y-y0-20,lift=Math.min(78,innerHeight*.09);
  const run=e.animate([
    {transform:`translate(0,0) scale(.8) rotate(${photo?'-9':'0'}deg)`,opacity:1},
    {transform:`translate(${dx*.48}px,${dy*.48-lift}px) scale(1.05) rotate(${photo?'12':'-12'}deg)`,opacity:1,offset:.46},
    {transform:`translate(${dx}px,${dy}px) scale(.24) rotate(0)`,opacity:.9,offset:.9},
    {transform:`translate(${dx}px,${dy+6}px) scale(.12)`,opacity:0},
  ],{duration:1080,easing:'cubic-bezier(.33,.04,.3,1)'});
  chatFlight=run;
  const cleanup=()=>{
    if(photo)e.remove();
    else if(chatFlight===run)e.setAttribute('hidden','');
    if(chatFlight===run)chatFlight=null;
  };
  run.onfinish=()=>{chatLightStart=performance.now();cleanup();};
  run.oncancel=cleanup;
}
function chatBackground(on,now){
  const progress=clamp((now-chatLightStart)/720);
  const glowK=on&&!REDUCE?Math.sin(progress*Math.PI)*BASE.mail.material.uniforms.opacity.value:0;
  chatFlash.material.opacity=.8*glowK;chatFlash.scale.setScalar(.68+.62*progress);
  chatReflection.position.y=1-W(MAIL_SLOT.y+progress*150);
  chatReflection.material.opacity=.48*glowK;chatReflection.scale.setScalar(.86+.5*progress);
}
let freezeS=null;
function finStep(at){$('#fin').classList.toggle('show',NOGL||at==='fin');}
let mailOpen=false;
function mailStep(at,s){const on=at==='mail'&&(NOGL||!(s>RT.f7b+.12));$('#mail').classList.toggle('show',on);
  if(on&&!mailOpen){layoutChat();CHAT.timer=0;chatToBottom();}
  mailOpen=on;
  const now=performance.now();chatBackground(on,now);if((on||sheetKind==='mail')&&!document.hidden&&now>CHAT.timer&&CHAT.mode!=='db'&&CHAT.mode!=='dbwait'){CHAT.timer=now+(CHAT.mode==='server'?3000:10000);chatFetch();}}

// ---- sharp hand-off: the stop's own picture (rendered with everything on it) rides the camera at both ends of a
// flight, warped by the homography tracked in the video, and gives way to the video only where the camera is fast
const WARP_FS=`uniform sampler2D map;uniform mat3 Hinv;uniform float opacity;varying vec2 vUv;
void main(){vec2 p=vec2(vUv.x*2688.,(1.-vUv.y)*1512.);vec3 q=Hinv*vec3(p,1.);vec2 s=q.xy/q.z;vec2 uv=vec2(s.x/2688.,1.-s.y/1512.);
 float e=min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y));gl_FragColor=vec4(texture2D(map,uv).rgb,opacity*smoothstep(0.,.004,e));}`;
const mkWarp=o=>{const m=new THREE.ShaderMaterial({uniforms:{map:{value:blank},Hinv:{value:new THREE.Matrix3()},opacity:{value:0}},vertexShader:VS,fragmentShader:WARP_FS,transparent:true,depthWrite:false,depthTest:false});
  const mesh=rect(FR,m,o);mesh.visible=false;return mesh;};
const warpA=mkWarp(21),warpB=mkWarp(22);
const rtCam=new THREE.OrthographicCamera(0,ASP,1,1-W(1512),-10,10);
const RTS={};
function rtFor(slot){
  const screenPixels=Math.floor(surfaceWidth*surfaceDpr);
  const maxWidth=screenPixels>=1100?2688:1600;
  // The target follows the actual drawing buffer, with room for the homography's zoom near each endpoint.
  const visiblePlate=surfaceWidth<surfaceHeight ? .34 : Math.min(1,surfaceWidth/(surfaceHeight*ASP));
  const needed=Math.ceil((screenPixels*1.18/Math.max(.34,visiblePlate))/128)*128;
  const width=clamp(needed,1280,maxWidth);
  if(RTS[slot]?.width===width)return RTS[slot];
  RTS[slot]?.dispose();
  RTS[slot]=new THREE.WebGLRenderTarget(width,Math.round(width*1512/2688),{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,generateMipmaps:false,depthBuffer:false});
  return RTS[slot];
}
const GSET={},groupVisibility=[];
function renderGroupTo(k,rt){
  const set=GSET[k]||(GSET[k]=new Set(G[k])),children=scene.children;
  for(let i=0;i<children.length;i++){
    const child=children[i],material=child.material;
    groupVisibility[i]=child.visible;
    child.visible=set.has(child)&&material?.opacity!==0&&material?.uniforms?.opacity?.value!==0;
  }
  try{
    renderer.setRenderTarget(rt);
    renderer.render(scene,rtCam);
  }finally{
    for(let i=0;i<children.length;i++)children[i].visible=groupVisibility[i];
  }
}
let HO={a:null,b:null};
function setWarp(mesh,ho,slot){if(!ho){mesh.visible=false;return;}const rt=rtFor(slot);renderGroupTo(ho.k,rt);const u=mesh.material.uniforms;u.map.value=rt.texture;
  const h=ho.h;u.Hinv.value.set(h[0],h[1],h[2],h[3],h[4],h[5],h[6],h[7],h[8]).invert();u.opacity.value=ho.w;mesh.visible=true;}
// ---- colour: one gentle grade over everything WebGL draws (tames the red-on-red of the later stops, opens the shadows)
const postRT=new THREE.WebGLRenderTarget(4,4,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,generateMipmaps:false,depthBuffer:false});
const postSize=new THREE.Vector2();
const postScene=new THREE.Scene(),postCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
const postMat=new THREE.ShaderMaterial({uniforms:{map:{value:postRT.texture}},depthTest:false,depthWrite:false,
 vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`uniform sampler2D map;varying vec2 vUv;void main(){vec3 c=texture2D(map,vUv).rgb;float mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b));
  float sat=(mx-mn)/max(mx,1e-4);float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,1.-.16*smoothstep(.55,.95,sat));
  c=1.-pow(1.-clamp(c,0.,1.),vec3(1.1));gl_FragColor=vec4(c,1.);}`});
postScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),postMat));
const GRADE=!q.has('nograde')&&!constrained();
function renderFrame(){if(NOGL)return;if(HO.a)setWarp(warpA,HO.a,'a');else warpA.visible=false;if(HO.b)setWarp(warpB,HO.b,'b');else warpB.visible=false;
  if(!GRADE){renderer.setRenderTarget(null);renderer.render(scene,cam);return;}
  renderer.getDrawingBufferSize(postSize);if(postRT.width!==postSize.x||postRT.height!==postSize.y)postRT.setSize(postSize.x,postSize.y);
  renderer.setRenderTarget(postRT);renderer.render(scene,cam);renderer.setRenderTarget(null);renderer.render(postScene,postCam);}
const FLIGHT_GROUPS={f1:['main','orch'],f2:['orch','ann'],f3:['ann','part'],f4:['part','pred'],f5:['pred','play'],f6:['play','memoC'],lid:['memoC','memo'],f7:['memo','mail']};
const dipMesh=rect({x:-2000,y:-2000,w:PW+4000,h:PH+4000},new THREE.MeshBasicMaterial({color:0x24181B,transparent:true,opacity:0,depthWrite:false,depthTest:false}),25);

let eqBars=[];
const quietMeter={levels:new Float32Array(5),pulse:0};
function lampsUpdate(){
  const {levels,pulse}=!REDUCE&&rs==='playing'?meter():quietMeter;
  const beam=Math.min(1,beamK/.72);
  for(const [index,lamp] of lamps.entries()){
    const glow=Math.min(1,.68*levels[lamp.g]+.62*pulse);
    lamp.m.material.opacity=(.2+.65*glow)*beam;
    lamp.m.scale.setScalar(1+.3*glow);
    const still=stillLamps[index];
    if(still)still.style.opacity=String(glow);
  }
  eqBars.forEach((bar,index)=>bar.style.height=(4+12*Math.min(1,levels[index]+pulse*.16))+'px');
}
const ICON={play:'<svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z" fill="#DAB77A"/></svg>',stop:'<svg width="12" height="12" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="5" width="14" height="14" fill="#24181B"/></svg>',menu:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#DAB77A" stroke-width="2" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',down:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#DAB77A" stroke-width="2.2" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>'};
const EQ='<span class="eq" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>';
// ---- header: everything the site can do, from the first second, wherever the scroll is.
// The scenes stay the show; these buttons are the plain way to the same functions.
function renderSectionRadioActions(){
  const play=radioActive();
  const stopLabel=rs==='connecting'?'Подключаем эфир…':play?'Выключить эфир':null;
  const still=$('#still-radio');
  if(still){still.textContent=stopLabel||C('play','Включить радио');still.setAttribute('aria-pressed',String(play));}
}
let sheetKind=null,sheetFrom=null;const sheetHome=[];
const SHEETS={max:['#max-card'],play:['#play-card'],memo:['#memo-card','#tiles'],mail:['#chat']},SHEET_H={max:'max-h',play:'play-h',memo:'memo-h',mail:'mail-h'};
function openSheet(k,btn){if(sheetKind===k)return;if(sheetKind)closeSheet(true);if(ticketOpen)closeTicket(true);if(menuOpen)setMenu(false);
  sheetKind=k;sheetFrom=btn||null;const body=$('#sheet-body');
  for(const sel of SHEETS[k]){const el=$(sel),ph=document.createComment('sheet:'+sel);el.before(ph);sheetHome.push([el,ph]);body.append(el);}
  const d=$('#sheet');d.setAttribute('aria-labelledby',SHEET_H[k]);d.hidden=false;document.documentElement.classList.add('locked');
  if(k==='memo')memRender();if(k==='mail'){d.classList.add('chat-sheet');layoutChat();chatToBottom();CHAT.timer=0;}
  const sh=d.querySelector('.sh');if(!REDUCE&&sh.animate)sh.animate([{transform:'translateY(12px)',opacity:0},{transform:'none',opacity:1}],{duration:260,easing:'cubic-bezier(.2,.8,.2,1)'});
  const first=k==='max'?$('#max-copy'):k==='play'?$('#song-title'):k==='memo'?$('#tb0'):($('#mail-h').tabIndex=-1,$('#mail-h'));(first&&!first.disabled&&first.offsetParent!==null?first:$('#sheet-x')).focus();}
function closeSheet(quiet){if(!sheetKind)return;
  for(const [el,ph] of sheetHome.splice(0)){ph.replaceWith(el);}
  $('#sheet').hidden=true;$('#sheet').classList.remove('chat-sheet');document.documentElement.classList.remove('locked');sheetKind=null;unfreezeChat();
  if(!quiet&&sheetFrom)sheetFrom.focus();sheetFrom=null;}
$('#sheet-x').onclick=()=>closeSheet();
$('#sheet').addEventListener('click',e=>{if(e.target.id==='sheet')closeSheet();});
addEventListener('keydown',e=>{if(!sheetKind)return;
  if(e.key==='Escape'){if(ticketOpen||!$('#wish').hidden)return;e.preventDefault();closeSheet();return;}
  if(e.key!=='Tab'||ticketOpen||!$('#wish').hidden)return;const f=[...$('#sheet').querySelectorAll('button,a[href],input,textarea,iframe,[tabindex="0"]')].filter(x=>!x.hidden&&!x.disabled&&x.offsetParent!==null&&x.getAttribute('aria-disabled')!=='true'||x.id==='sheet-x');
  if(!f.length)return;const a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus();}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus();}});
let zone='main';
let menuOpen=false;
function setMenu(open,focusBtn){menuOpen=open;const m=$('#menu');m.hidden=!open;const b=$('#b-menu');if(b)b.setAttribute('aria-expanded',String(open));
  if(open){m.querySelectorAll('[data-go]').forEach(x=>x.setAttribute('aria-current',String(x.dataset.go===zone)));const f=m.querySelector(`[data-go="${zone}"]`)||m.querySelector('button');f&&f.focus();}
  else if(focusBtn&&b)b.focus();}
$('#menu').addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(!b)return;setMenu(false);navigateSection(b.dataset.go);});
addEventListener('keydown',e=>{if(e.key==='Escape'&&menuOpen)setMenu(false,true);});
addEventListener('pointerdown',e=>{if(menuOpen&&!e.target.closest('#menu,#b-menu'))setMenu(false);});
function renderPult(){const p=$('#pult');const at=zone;
  const menu=`<button class="btn" type="button" id="b-menu" aria-expanded="${menuOpen}" aria-controls="menu">${ICON.menu}<span>Разделы</span></button>`;
  const recordOn=!setAudio.paused&&!setAudio.error;
  const radioOn=radioActive();
  const status=recordOn?'Запись эфира':rs==='playing'?'ЛИКАРД FM · Прямой эфир':rs==='connecting'?'Подключаем радио…':rs==='error'?'Радио недоступно':'';
  const volume=recordOn?setAudio:radio;
  p.innerHTML=`<button class="btn ${radioOn?'on':''}" type="button" id="b-main" aria-label="${radioOn?'Остановить радио':'Включить радио'}" aria-pressed="${radioOn}">${radioOn?ICON.stop:ICON.play} Радио</button>
    <button class="btn" type="button" id="b-record">Опрос</button>
    <span class="live"><span class="full">${status}</span></span>${recordOn||radioOn?`<label class="vol">Громкость<input id="b-vol" type="range" min="0" max="1" step=".05" value="${volume.volume}"></label>`:''}${menu}`;
  $('#b-menu').onclick=()=>setMenu(!menuOpen);
  $('#b-main').hidden=!route.enabled('orch');
  $('#b-record').hidden=!route.enabled('play');
  $('#b-main').onclick=toggleRadio;
  $('#b-record').onclick=()=>navigateSection('play');

  if(recordOn)p.querySelector('.live .full').textContent=catalog.current()?.title||'Пластинка';
  const vol=$('#b-vol');if(vol)vol.oninput=()=>{volume.volume=+vol.value;};
  eqBars=p.querySelectorAll('.eq i');}
function syncRadio(){const s=rs,cond=$('#cond'),st=$('#status');renderPult();renderRadioCard();renderSectionRadioActions();
  cond.setAttribute('aria-disabled',String(s==='connecting'||s==='playing'));
  cond.classList.toggle('hidepill',s==='playing');
  $('#pilltxt').textContent=s==='connecting'?'Подключаем эфир…':s==='error'?'Повторить':(CONTENT&&CONTENT.play)||'Включить радио';
  st.textContent=s==='error'?'Не удалось подключить эфир. Нажмите «Повторить» в пульте.':'';
}
function renderRadioCard(){
  const el=$('#act-radio'),play=radioActive();
  const radioHot=$('#hot-radio');
  el.hidden=play;
  radioHot.hidden=play;
  el.onclick=radioHot.onclick=()=>{if(!radioActive())connect();};
}
for(const k of ['radio','hand','plane']){const card=$('#card-'+k),hot=$('#hot-'+k);
  const on=()=>{partHot[k]=true;card.classList.add('is-highlighted');},off=()=>{partHot[k]=false;card.classList.remove('is-highlighted');};
  for(const el of [card,hot]){el.addEventListener('pointerenter',on);el.addEventListener('pointerleave',off);}
  card.addEventListener('focusin',on);card.addEventListener('focusout',off);}
$('#hot-hand').onclick=()=>$('#act-hand').click();$('#hot-plane').onclick=()=>$('#act-plane').click();
renderRadioCard();
$('#cond').onclick=()=>{if($('#cond').classList.contains('invite')&&!radioActive())connect();};
const scenePrompts={orch:'Скроль, чтобы подойти к дирижёру',ann:'Скроль, чтобы увидеть афишу',part:'Скроль, чтобы открыть контакты',pred:'Скроль, чтобы получить предсказание',play:'Скроль, чтобы ответить на опрос',memo:'Скроль, чтобы открыть шкатулку',mail:'Скроль, чтобы открыть чат',fin:'Скроль, чтобы закрыть занавес'};
function updatePrompt(at){
  const next=route.keys[route.keys.indexOf(at)+1];
  const visible=!intro.on && !document.body.classList.contains('intro') && (at!=='orch'||radioActive()) && at!=='flight' && (route.keys.length>1 || at==='memoC');
  const label=at==='memoC'?scenePrompts.memo:next==='orch'&&radioActive()?'Скроль, чтобы перейти к радио':scenePrompts[next]||'Скроль, чтобы снова открыть занавес';
  const btn=$('#next');btn.classList.toggle('show',visible);
  if($('#nexttxt').textContent!==label)$('#nexttxt').textContent=label;
}
$('#next').onclick=()=>document.body.dataset.at==='memoC'?goTo('memo'):magnetStep(1);
$('#skip').onclick=skipIntro;
function skipIntroOnInput(){if(!cycleIntro)skipIntro();}
addEventListener('wheel',skipIntroOnInput,{passive:true});addEventListener('touchmove',skipIntroOnInput,{passive:true});addEventListener('keydown',skipIntroOnInput);

// ---- stops 5–8: controls
$('#pred-go').onclick=predGo;
$('#t-home').onclick=e=>{e.preventDefault();if(sheetKind)closeSheet(true);if(ticketOpen)closeTicket(true);goTo(route.keys[0]);};

function navigateSection(key){
  if(sheetKind)closeSheet(true);
  if(ticketOpen)closeTicket(true);
  $('#wish').hidden=true;
  goTo(key);
}
for(const key of ['pred','play','memo','mail']){
  $('#t-'+key).onclick=()=>navigateSection(key);
}
$('#t-radio').onclick=()=>{navigateSection('orch');toggleRadio();};
// phone: the header shows icons only, so on the first visit a small legend says what each one does (once, any tap closes it)
(function topHint(){const T=[['t-radio','Радио','включить радио'],['t-call','Позвонить','звонок в эфир'],['t-tg','Telegram','написать в эфир'],['t-max','MAX','написать в эфир'],['t-pred','Предсказание','билет на 2027'],['t-play','Опрос','назвать песню'],['t-memo','Шкатулка','игра на память'],['t-mail','Чат','сообщения и фотографии'],['t-support','Поддержка','технические вопросы']];
  let seen=false;try{seen=localStorage.getItem('likard_tophint')==='1';}catch(e){}
  if(seen)return;const t0=performance.now();
  const iv=setInterval(()=>{if(innerWidth>640){if(performance.now()-t0>20000)clearInterval(iv);return;}
    if(intro.on||sheetKind||ticketOpen||menuOpen||document.body.dataset.at!=='main'||performance.now()-t0<2500)return;clearInterval(iv);
    const box=document.createElement('div');box.id='tophint';box.setAttribute('role','note');box.setAttribute('aria-label','Что за значки в шапке');
    box.innerHTML='<p class="th-h">Всё под рукой — в шапке</p><ul></ul><button type="button" class="pbtn" id="th-ok">Понятно</button>';
    const ul=box.querySelector('ul');for(const [id,a,b] of T){const src=$('#'+id);if(!src||src.hidden||src.classList.contains('section-disabled'))continue;const svg=src.querySelector('svg');
      const li=document.createElement('li');li.innerHTML=(svg?svg.outerHTML:'')+'<b></b><span></span>';li.querySelector('b').textContent=a;li.querySelector('span').textContent=b;ul.appendChild(li);}
    document.body.appendChild(box);requestAnimationFrame(()=>box.classList.add('on'));
    const close=()=>{if(!box.isConnected)return;try{localStorage.setItem('likard_tophint','1');}catch(e){}box.classList.remove('on');setTimeout(()=>box.remove(),300);
      removeEventListener('pointerdown',away,true);removeEventListener('scroll',close);removeEventListener('keydown',esc,true);};
    const away=e=>{if(!box.contains(e.target))close();};const esc=e=>{if(e.key==='Escape')close();};
    box.querySelector('#th-ok').onclick=close;setTimeout(()=>{addEventListener('pointerdown',away,true);addEventListener('scroll',close,{passive:true});addEventListener('keydown',esc,true);},400);
    setTimeout(close,12000);},400);})();
// Home / End: to the first scene / the finale, behind the curtain instead of racing through every flight
addEventListener('keydown',e=>{if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||sheetKind||ticketOpen||menuOpen||intro.on)return;
  if(e.target.closest&&e.target.closest('input,textarea,select,[contenteditable],iframe,#licard-support'))return;
  if(e.key==='Home'||e.key==='End'){e.preventDefault();goTo(e.key==='Home'?route.keys[0]:route.keys.at(-1));}});$('#ticket-close').onclick=()=>closeTicket();
$('#ticket').addEventListener('click',e=>{if(e.target.id==='ticket')closeTicket();});
$('#play-open').onclick=toggleRecord;
for(let i=0;i<8;i++)$('#tb'+i).onclick=()=>memClick(i);
$('#memo-big').onclick=e=>openSheet('memo',e.currentTarget);$('#memo-reset').onclick=()=>{memNew();$('#memo-live').textContent='Новая игра';};$('#seal-btn').onclick=openWish;$('#wish-close').onclick=closeWish;
$('#wish').addEventListener('click',e=>{if(e.target.id==='wish')closeWish();});
addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(ticketOpen)closeTicket();else if(!$('#wish').hidden)closeWish();});
// focus stays inside an open card (ticket, wish)
addEventListener('keydown',e=>{if(e.key!=='Tab')return;const d=ticketOpen?$('#ticket'):!$('#wish').hidden?$('#wish'):null;if(!d)return;
  const f=[...d.querySelectorAll('button,a[href]')].filter(x=>!x.hidden);if(!f.length)return;const a=f[0],b=f[f.length-1];
  if(e.shiftKey&&document.activeElement===a){e.preventDefault();b.focus();}else if(!e.shiftKey&&document.activeElement===b){e.preventDefault();a.focus();}else if(!d.contains(document.activeElement)){e.preventDefault();a.focus();}});
{const d=draftLoad();let nm='';try{nm=localStorage.getItem('likard_chat_name')||'';}catch(e){}$('#chat-name').value=d.name||nm;$('#chat-text').value=d.text||'';CHAT.key=d.key||null;
  if(d.parent)CHAT.reply={id:d.parent,name:'сообщение'};}
$('#chat-form').addEventListener('submit',chatSend);$('#chat-reply-x').onclick=()=>{chatReply(null);$('#chat-text').focus();};
for(const el of ['#chat-name','#chat-text'])$(el).addEventListener('input',()=>{chatChanged();$('#chat-err').textContent='';});
$('#chat-photo').addEventListener('change',chatPickPhoto);
$('#chat-photo-remove').onclick=()=>{chatRemovePhoto();$('#chat-err').textContent='';$('#chat-text').focus();};
chatMode();
$('#chat-text').addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();$('#chat-form').requestSubmit();}});
// Pin the current route position while the on-screen keyboard moves the visual viewport.
function moveRouteWithViewport(progress){
  const next=innerHeight;
  if(routeHeight===next)return;
  routeHeight=next;
  sizeTrack();
  lastY=scenePixel(clamp(progress,0,RT.end));
  scrollTo({top:lastY,behavior:'instant'});
}
function unfreezeChat(){
  clearTimeout(chatBlurTimer);
  if(freezeS!=null){
    const progress=freezeS;freezeS=null;
    moveRouteWithViewport(progress);
  }
  layout(true);
  layoutChat();
}
$('#chat-next').onclick=()=>{
  document.activeElement?.blur?.();
  goTo('fin');
};
$('#chat-latest').onclick=chatToBottom;
$('#chat-feed').addEventListener('scroll',()=>{if(chatAtBottom())$('#chat-latest').hidden=true;},{passive:true});
function layoutChat(){
  const chat=$('#chat'),viewport=window.visualViewport;
  const height=Math.min(innerHeight,viewport?.height||innerHeight);
  const offset=viewport?.offsetTop||0;
  const editing=document.activeElement===$('#chat-text')||document.activeElement===$('#chat-name');
  const compact=height<420;
  const mobile=innerWidth<700||innerWidth<innerHeight;
  const topBar=$('#top')?.getBoundingClientRect().bottom||56;
  const player=$('#pult');
  const playerTop=player?.getBoundingClientRect().top||innerHeight-(player?.offsetHeight||76);
  const keyboard=editing&&height<innerHeight-60;
  const top=keyboard?offset+8:Math.max(offset+8,topBar+8)+(mobile&&height>640?18:0);
  const bottom=keyboard?offset+height-8:Math.min(offset+height-8,playerTop-8);
  const available=Math.max(0,bottom-top);
  const style=document.documentElement.style;
  style.setProperty('--chat-visible',height+'px');
  style.setProperty('--chat-vtop',offset+'px');
  chat.classList.toggle('compact-chat',compact||(sheetKind!=='mail'&&available<310));
  const pinFallback=NOGL&&sheetKind!=='mail'&&keyboard;
  chat.classList.toggle('chat-keyboard',pinFallback);
  if(pinFallback){chat.style.setProperty('--chat-keyboard-top',top+'px');chat.style.setProperty('--chat-keyboard-height',available+'px');}
  if(NOGL&&!pinFallback){chat.style.top='';chat.style.height='';}
  if(!NOGL&&sheetKind!=='mail'){
    const width=Math.min(490,Math.max(340,innerWidth*.32));
    Object.assign(chat.style,{top:top+'px',height:available+'px',
      left:mobile?'8px':Math.max(8,innerWidth-width-14)+'px',right:'8px',width:mobile?'auto':width+'px'});
  }
}
$('#chat-form').addEventListener('focusin',()=>{
  clearTimeout(chatBlurTimer);
  if(!NOGL&&freezeS==null)freezeS=sheetKind?scenePosition():STOP.mail;
  layoutChat();
});
$('#chat-form').addEventListener('focusout',()=>{
  const originalSheet=sheetKind,originalFreeze=freezeS;
  clearTimeout(chatBlurTimer);
  chatBlurTimer=setTimeout(()=>{
    if($('#chat-form').contains(document.activeElement)||sheetKind!==originalSheet||freezeS!==originalFreeze)return;
    unfreezeChat();
  },180);
});
memNew();
addEventListener('pageshow',event=>{
  if(!event.persisted)return;
  memNew();
  for(const tile of tiles){
    tile.f=0;
    tile.mesh.material.uniforms.flip.value=0;
    tile.mesh.material.uniforms.glow.value=0;
    tileGeom(tile);
  }
  seal.f=0;
  seal.mesh.material.uniforms.flip.value=0;
  sealGeom(seal.mesh,0);
  $('#memo-live').textContent='';
});
function applyContent(){if(!CONTENT)return;
  catalog.configure(CONTENT.program);
  if(CONTENT.play==='Включайте магию праздника')CONTENT.play='Включить радио';
  if(CONTENT.playlistHeading==='Слушайте новогодний плейлист')CONTENT.playlistHeading='Новогодняя пластинка';
  for(const el of document.querySelectorAll('[data-c]')){const path=el.dataset.c.split('.');let v=CONTENT;for(const k of path)v=v==null?null:v[k];if(typeof v==='string'&&v)el.textContent=v;}
  const controls={main:[],orch:['#t-radio','#cond','#card-radio','#hot-radio','#status','section[aria-label="Радио"]'],ann:['#afisha','#anncap'],
    part:['#part','#t-call','#t-tg','#t-max'],pred:['#pred','#t-pred'],play:['#play','#t-play'],memo:['#memo','#t-memo'],
    mail:['#mail','#t-mail'],fin:['#fin']};
  for(const [key,selectors] of Object.entries(controls)){
    for(const selector of [...selectors,'#menu [data-go="'+key+'"]','#still-'+key]){
      const el=$(selector);if(el)el.classList.toggle('section-disabled',!route.enabled(key));
    }
  }
  if(CONTENT.program?.sections?.fin===false){
    $('#fin-h').hidden=true;
    if(route.enabled('fin')){
      $('#menu [data-go="fin"]').textContent='После эфира';
      $('#chat-next').textContent='После эфира';
    }
  }
  $('#chat-next').hidden=!route.enabled('fin');
  sizeTrack();
  const tel=typeof CONTENT.phone==='string'?CONTENT.phone.replace(/[^0-9+]/g,''):'';
  if(tel.length>=6){for(const a of document.querySelectorAll('a[href^="tel:"]'))a.href='tel:'+tel;$('#t-call').setAttribute('aria-label','Позвонить в эфир '+CONTENT.phone);$('#t-call').title=CONTENT.phone;}
  if(typeof CONTENT.telegramURL==='string'&&/^https:\/\/t\.me\//.test(CONTENT.telegramURL)){for(const a of document.querySelectorAll('a[href^="https://t.me/"]'))a.href=CONTENT.telegramURL;
    if(CONTENT.telegramDisplay){$('#t-tg').setAttribute('aria-label','Написать в Telegram: '+CONTENT.telegramDisplay);$('#t-tg').title=CONTENT.telegramDisplay;}}
  const directMAX=typeof CONTENT.maxURL==='string' && /^https:\/\/max\.ru\/[^/]/.test(CONTENT.maxURL);
  const number=$('#max-number');
  const contact=(CONTENT.telegramDisplay||'').replace(/\D/g,'');
  if(/^7\d{10}$/.test(contact))number.textContent=contact.replace(/^(7)(\d{3})(\d{3})(\d{2})(\d{2})$/,'+$1 $2 $3 $4 $5');
  for(const link of [$('#t-max'), $('#act-max')]){
    if(directMAX)link.href=CONTENT.maxURL;
    else {
      link.href='#max-card';
      link.removeAttribute('target');
      link.setAttribute('aria-haspopup','dialog');
      link.onclick=event=>{
        event.preventDefault();
        $('#max-feedback').textContent='';
        openSheet('max',link);
      };
    }
    link.hidden=false;
  }
  $('#max-copy').onclick=async()=>{
    try{
      await navigator.clipboard.writeText(number.textContent.replace(/\s/g,''));
      $('#max-feedback').textContent='Номер скопирован';
    }catch{
      const range=document.createRange();
      range.selectNodeContents(number);
      const selection=window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      $('#max-feedback').textContent='Скопируйте выделенный номер вручную.';
    }
  };
  const participationDefaults=[
    'Слушайте прямой эфир 18 декабря',
    'Звоните и участвуйте в играх – 8 800 300 63 08',
    'Передавайте приветы и поздравляйте коллег в Telegram +7 964 709 05 06',
  ];
  const participationDetails=[CONTENT.afisha?.date||'18 декабря',CONTENT.phone||'8 800 300 63 08',CONTENT.telegramDisplay||'Приветы и поздравления'];
  document.querySelectorAll('#part-cards .part-detail').forEach((el,index)=>{
    const configured=CONTENT.participation?.[index]?.trim();
    el.textContent=configured&&configured!==participationDefaults[index]?configured:participationDetails[index];
  });
  if(rs==='idle'||rs==='stopped')$('#pilltxt').textContent=CONTENT.play||'Включить радио';$('#menu [data-go="memo"]').hidden=!MEMO_ON;$('#t-memo').hidden=!MEMO_ON;sizeTrack();}


// ---- stop panels: desktop next to the scene's objects, phone in a dock under the scene
function stopLayout(sx,sy,phone){const vw=innerWidth,vh=innerHeight,P=(x,y)=>({x:sx(W(x)),y:sy(1-W(y))});lastScreen=P;if(NOGL)return;
  const bandBottom=sy(1-W(1512)),dockTop=Math.round(Math.min(vh-200,bandBottom+10));
  const dock=el=>{el.classList.add('dock');Object.assign(el.style,{left:'12px',right:'12px',width:'auto',top:dockTop+'px',height:'',maxHeight:Math.max(140,vh-dockTop-84)+'px'});};
  const free=el=>{el.classList.remove('dock');el.style.right='';el.style.height='';el.style.maxHeight='';};
  {const el=$('#pred-card');if(phone)dock(el);else{free(el);const a=P(1990,0),b=P(2650,0),w=clamp(b.x-a.x-24,260,380);el.style.width=w+'px';
    el.style.left=Math.min(vw-w-16,Math.max(16,(a.x+b.x)/2-w/2))+'px';const h=el.offsetHeight;el.style.top=clamp(P(0,560).y-h/2,84,vh-84-h)+'px';}}
  {const el=$('#play-card');if(phone)dock(el);else{free(el);const w=clamp(vw*.33,330,460);el.style.width=w+'px';el.style.left=Math.max(16,P(70,0).x)+'px';
    const top=clamp(P(0,360).y,84,vh-84-200);el.style.top=top+'px';el.style.maxHeight=(vh-top-84)+'px';}}
  {const el=$('#memo-card');if(phone)dock(el);else{free(el);const a=P(1890,0),b=P(2640,0),w=clamp(b.x-a.x-24,250,360);el.style.width=w+'px';
    el.style.left=Math.min(vw-w-16,(a.x+b.x)/2-w/2)+'px';const h=el.offsetHeight;el.style.top=clamp(P(0,1010).y-h/2,84,vh-84-h)+'px';}
   TILES.forEach((t,i)=>{const a=P(Math.min(t[2],t[4]),t[0]),c=P(Math.max(t[3],t[5]),t[1]);Object.assign($('#tb'+i).style,{left:a.x+'px',top:a.y+'px',width:(c.x-a.x)+'px',height:(c.y-a.y)+'px'});});
   {const a=P(SEAL.x-SEAL.r,SEAL.y-SEAL.r),c=P(SEAL.x+SEAL.r,SEAL.y+SEAL.r);Object.assign($('#seal-btn').style,{left:a.x+'px',top:a.y+'px',width:(c.x-a.x)+'px',height:(c.y-a.y)+'px'});}}
}

// ---- framing: desktop cover; phone = scene on top, interface below; phone camera centre per stop
let lastLayoutKey='';
function layout(force){const vw=innerWidth,vh=innerHeight,va=vw/vh;const key=vw+'x'+vh+':'+Math.round(camCx)+':'+camW.toFixed(4)+':'+partVW.toFixed(3);if(!force&&key===lastLayoutKey)return;lastLayoutKey=key;
  const cards=$('#part-cards'),side=va>=1&&vh<520&&vw>=700,stack=va<1||vw<640||side;
  cards.classList.toggle('side',side);
  cards.classList.toggle('stack',stack);
  if(stack){cards.style.left='';cards.style.width='';}
  const {l,r,t,b}=camFrame();
  cam.left=l;cam.right=r;cam.top=t;cam.bottom=b;cam.updateProjectionMatrix();
  resizeDrawingSurface(vw,vh);
  const sx=x=>(x-l)/(r-l)*vw, sy=y=>(t-y)/(t-b)*vh, c=L.cond;
  const x0=sx(W(c.x+c.w*.28)),x1=sx(W(c.x+c.w*.72)),y0=sy(1-W(c.y+c.h*.03)),y1=sy(1-W(c.y+c.h*.86));
  const yb=Math.min(y1,vh-(va<1?150:96));Object.assign($('#cond').style,{left:x0+'px',top:y0+'px',width:(x1-x0)+'px',height:Math.max(60,yb-y0)+'px'});
  // Keep the action rail below the ornaments, so all three actions share a baseline.
  {const hs={radio:$('#hot-radio'),hand:$('#hot-hand'),plane:$('#hot-plane')};
   for(const k in hs){const r=PART[k],x0=sx(W(r.x)),x1=sx(W(r.x+r.w)),y0=sy(1-W(r.y)),y1=sy(1-W(r.y+r.h));Object.assign(hs[k].style,{left:x0+'px',top:y0+'px',width:(x1-x0)+'px',height:(y1-y0)+'px'});}
   if(!stack){
     const leftOrbit=sx(W(PART.radio.x+PART.radio.w/2)),rightOrbit=sx(W(PART.plane.x+PART.plane.w/2));
     const margin=Math.max(16,Math.round(vw*.022)),available=vw-2*margin;
     const width=clamp(1.5*(rightOrbit-leftOrbit),Math.min(540,available),Math.min(900,available));
     const left=clamp((leftOrbit+rightOrbit-width)/2,margin,vw-margin-width);
     Object.assign(cards.style,{left:Math.round(left)+'px',width:Math.round(width)+'px'});
   }}
  stopLayout(sx,sy,va<1);
  // title: on the dark wall between the chandelier and the arch crown (plate 1200..1760 x 290..533), touching no gilt
  place(titleMesh,{x:TITLE_BOX.x,y:TITLE_BOX.y,w:TITLE_BOX.w,h:TITLE_BOX.w*TITLE_AR});titleMesh.userData.base=titleMesh.position.y;}
const TITLE_BOX={x:1200,y:290,w:560};
titleMesh.userData.w=1000;titleMesh.userData.h=1000*TITLE_AR;
addEventListener('resize',()=>{
  if(!NOGL&&freezeS==null)moveRouteWithViewport(scenePosition());
  layout(true);layoutChat();
});
window.visualViewport?.addEventListener('resize',layoutChat);
window.visualViewport?.addEventListener('scroll',layoutChat);
onRadioState(syncRadio);syncRadio();layout(true);
if(!NOGL&&typeof ResizeObserver==='function'){
  const partRailObserver=new ResizeObserver(()=>{if(partVW)layout(true);});
  partRailObserver.observe($('#part-cards'));
}

// The motion control is session-local: each fresh visit starts with animation.
const motion=$('#t-motion');
motion.onclick=()=>{
  REDUCE=!REDUCE;
  motion.setAttribute('aria-pressed',String(REDUCE));
  motion.setAttribute('aria-label',REDUCE?'Включить анимацию':'Выключить анимацию');
  motion.title=motion.getAttribute('aria-label');
  document.body.classList.toggle('motion-off',REDUCE);
  if(REDUCE){
    if(XF.mode){
      const target=XF.k;
      XF.mode=null;
      document.body.classList.remove('xfer');
      scrollTo({top:scenePixel(STOP[target]),behavior:'instant'});
    }
    magnet=null;
    skipIntro();
    if(finalAt)finalAt=performance.now();
  }else if(!NOGL)loadFlights();
};
$('#still-curtain').addEventListener('animationend',e=>{if(e.animationName==='curtain-right')finishStillCurtain();});

// ---- start
if(NOGL){noGL();setupStillMarie();renderSectionRadioActions();if(scrollY<innerHeight*.05)openStillCurtain();}
layoutChat();
show('b_loop',0);
if(!NOGL)loadFlights();
let sR=scenePosition(),lastT=performance.now(),dbgInfo={};
function flightU(f,s){return clamp((s-f.a)/(f.b-f.a));}
// the first and last 5% of a flight only crossfade (frame held still, so nothing doubles);
// in between the camera accelerates over 18% and slows over the last 12% instead of starting at full speed
const HOLD=.05;
function travelEase(u){const a=.24,b=.24,vm=1/(1-(a+b)/2),t=clamp(u);return t<a?vm*t*t/(2*a):t>1-b?1-vm*(1-t)*(1-t)/(2*b):vm*(a/2+(t-a));}
function frameAtTravel(f,e){const c=f.meta.cum;let lo=0,hi=c.length-1;if(e<=c[0])return 0;if(e>=c[hi])return hi;
  while(hi-lo>1){const m=(lo+hi)>>1;if(c[m]<e)lo=m;else hi=m;}return lo+clamp((e-c[lo])/Math.max(1e-6,c[hi]-c[lo]));}
function travelAtFrame(f,i){const c=f.meta.cum;const k=Math.floor(i),t=i-k;return c[Math.min(k,c.length-1)]*(1-t)+c[Math.min(k+1,c.length-1)]*t;}
function fprog(f){return f.meta?travelAtFrame(f,f.shown):f.shown/(f.N-1);}
function flightFrame(f,u){if(f.meta)return Math.round(frameAtTravel(f,travelEase(u)));const t=clamp((u-HOLD)/(1-2*HOLD)),a=.18,b=.12,vm=1/(1-(a+b)/2);
  const e=t<a?vm*t*t/(2*a):t>1-b?1-vm*(1-t)*(1-t)/(2*b):vm*(a/2+(t-a));return Math.round(clamp(e)*(f.N-1));}
function seekFlight(f,frame){
  if(f.shown===frame&&!f.v.seeking&&f.pending==null)return true;
  if(!f.v.seeking&&f.pending==null){
    try{
      f.pending=frame;
      f.v.currentTime=(frame+.5)/f.fps;
    }catch{f.pending=null;}
  }
  return false;
}
// Keep the camera and its decoded frame together during a magnetic transition.
// The next pose stays queued until the decoder can actually display it.
function advanceMagnet(dt){
  const m=magnet,now=performance.now();
  navUntil=now+250;
  if(m.next==null){
    m.next=Math.min(m.duration,m.elapsed+(m.flights.length?1000/30:Math.min(dt*1000,34)));
    m.requested=now;
  }
  const progress=sstep(0,1,m.next/m.duration);
  const position=lerp(m.from,m.to,progress);
  for(const [key,f] of m.flights){
    if(position<=f.a||position>=f.b||m.withoutVideo.has(key))continue;
    if(!f.ready){
      if(H264&&!f.failed&&now-m.start<(constrained()?250:1200)){loadFlights(position);return;}
      m.withoutVideo.add(key);
      continue;
    }
    const frame=flightFrame(f,flightU(f,position));
    if(!seekFlight(f,frame)){
      if(now-m.requested<700)return;
      m.withoutVideo.add(key);
    }
  }
  sR=position;
  m.elapsed=m.next;
  m.next=null;
  if(m.elapsed===m.duration)magnet=null;
}
function sampleFlight(f,u,inFlight,dt){
  if(!inFlight||REDUCE||!f.ready){f.mix=0;return;}
  f.want=flightFrame(f,u);
  // The magnetic clock owns seeks while it is waiting on the next pose.
  if(!magnet)seekFlight(f,f.want);
  // On late load, a fast jump or backward entry the first usable frame
  // can be far from the old texture. Reveal it only after the decoder catches up.
  if(f.mix>0||Math.abs(f.shown-f.want)<=3)f.mix=Math.min(1,f.mix+dt/.15);
}
// stops after the announce: [stop, flight in, flight out]; zone borders (pult, menu) in the middle of each flight
const SEQ=[['part','f3','f4'],['pred','f4','f5'],['play','f5','f6'],['memoC','f6','lid'],['memo','lid','f7'],['mail','f7',null]];
const ZB=[['main',-1e9],['orch',(RT.f1a+RT.f1b)/2],['ann',(RT.f2a+RT.f2b)/2],['part',(RT.f3a+RT.f3b)/2],['pred',(RT.f4a+RT.f4b)/2],['play',(RT.f5a+RT.f5b)/2],['memo',(RT.f6a+RT.f6b)/2],['mail',(RT.f7a+RT.f7b)/2],['fin',RT.f7b+.4]];
const FLIGHT_STOPS={f4:['part','pred'],f5:['pred','play'],f6:['play','memoC'],lid:['memoC','memo'],f7:['memo','mail']};
// phone: crop centre and width per stop, chosen so that the stop's panel fits under the scene
function phoneFixed(){return clamp(innerWidth/(Math.round(innerHeight*.46)*ASP),.45,1);}
function phoneBand(dockH){const band=Math.max(170,innerHeight-64-72-dockH-22);return clamp(innerWidth/(band*ASP),.45,1);}
function pose(k){const cw=phoneFixed();switch(k){case 'part':return [PART_CX,Math.max(.53,cw)];case 'pred':return [1220,cw];case 'play':return [1870,Math.max(cw,.57)];
  case 'memoC':case 'memo':return [1345,cw];case 'mail':return [1150,cw];}return [1344,.34];}
function updateRoute(dt){
  if(NOGL){let at=route.keys[0];for(const [key,section] of stillStops){if(!section.hidden&&section.getBoundingClientRect().top<=Math.min(180,innerHeight/3))at=key;}
    if(document.documentElement.scrollHeight-scrollY-innerHeight<2)at=route.keys.at(-1);
    document.body.dataset.at=at;if(zone!==at){zone=at;renderPult();}
    updatePrompt(at);mailStep(at,0);playStep(at,dt);endCycleStep(at);dbgInfo={at,zone};return;}
  const sT=cycleIntro?0:freezeS!=null?freezeS:scenePosition();
  if(magnet&&freezeS==null)advanceMagnet(dt);
  else sR=REDUCE||route.crossesGap(sR,sT)?sT:lerp(sR,sT,1-Math.exp(-dt/.12));
  if(!magnet&&Math.abs(sR-sT)<1e-4)sR=sT;
  const s=sR;
  loadFlights(sT);
  // zones (pult/hints use the nearest stop; the conductor button only works at the stop)
  let z=route.keys[0];for(const [k,b] of ZB)if(sT>=b&&route.enabled(k))z=k;
  let at=s>=RT.f1b-.02&&s<=RT.f2a+.02?'orch':s<=RT.f1a+.02?'main':s>=RT.f2b-.02&&s<=RT.f3a+.02?'ann':'flight';
  for(const [k,P,N] of SEQ)if(s>=FL[P].b-.02&&(!N||s<=FL[N].a+.02))at=k;
  if(s>RT.f7b+.6)at='fin';
  document.body.dataset.at=at;
  if(z!==zone){zone=z;renderPult();}
  updatePrompt(at);
  const U={},IN={},USE={};for(const [k,f] of Object.entries(FL)){
    U[k]=flightU(f,s);IN[k]=s>f.a&&s<f.b;
    sampleFlight(f,U[k],IN[k]&&!magnet?.withoutVideo.has(k),dt);USE[k]=f.mix>0;
  }
  const fallback=k=>IN[k]&&FL[k].mix<1;
  const u1=U.f1,u2=U.f2,u3=U.f3;
  // which groups are needed
  const useV1=USE.f1,useV2=USE.f2,useV3=USE.f3;
  const mainVis=s<RT.f1a+.12*(RT.f1b-RT.f1a)||(fallback('f1')&&u1<.6);
  const orchVis=(s>=RT.f1b-.06*(RT.f1b-RT.f1a)&&s<=RT.f2a+.06*(RT.f2b-RT.f2a))||(fallback('f1')&&u1>.4)||(fallback('f2')&&u2<.6);
  const annVis=(s>RT.f2b-.12*(RT.f2b-RT.f2a)&&s<=RT.f3a+.06*(RT.f3b-RT.f3a))||(fallback('f2')&&u2>.4)||(fallback('f3')&&u3<.6);
  const vis={},bop={},len=f=>f.b-f.a;
  for(const [k,P,N] of SEQ){const p=FL[P],n=N&&FL[N];
    vis[k]=(s>p.b-.12*len(p)&&(!n||s<=n.a+.06*len(n)))||(fallback(P)&&U[P]>.4)||(!!n&&fallback(N)&&U[N]<.6);
    bop[k]=fallback(P)?sstep(.4,.6,U[P]):n&&fallback(N)?1-sstep(.4,.6,U[N]):1;
    if(vis[k])loadPlate(k);}
  // the lid opens with the camera still: only the box is video, the room around it stays the sharp still underneath
  if(IN.lid&&USE.lid){const L=FL.lid,e=fprog(L);vis.memoC=e<.5;vis.memo=e>=.5;bop.memoC=bop.memo=1;if(vis.memo)loadPlate('memo');}
  G.main.forEach(m=>m.visible=mainVis);G.orch.forEach(m=>m.visible=orchVis);G.ann.forEach(m=>m.visible=annVis);
  for(const [k] of SEQ)G[k].forEach(m=>m.visible=vis[k]);
  if(!orchVis&&prev)prev.mesh.material.uniforms.opacity.value=0;
  setOrch(orchVis||(IN.f1&&USE.f1)||(IN.f2&&USE.f2&&U.f2<.4));
  // crossfades when no flight video (reduced motion or not loaded yet)
  mainMesh.material.uniforms.opacity.value=fallback('f1')?1-sstep(.4,.6,u1):1;
  orchPlate.material.uniforms.opacity.value=fallback('f1')?sstep(.4,.6,u1):fallback('f2')?1-sstep(.4,.6,u2):1;
  annMesh.material.uniforms.opacity.value=fallback('f2')?sstep(.4,.6,u2):fallback('f3')?1-sstep(.4,.6,u3):1;
  partMat.uniforms.opacity.value=bop.part;for(const k in BASE)BASE[k].material.uniforms.opacity.value=bop[k];
  paperMesh.material.uniforms.opacity.value=annMesh.material.uniforms.opacity.value;
  const bump=u=>clamp(1-Math.abs(u-.5)/.12);
  dipMesh.material.opacity=.28*Math.max(0,...Object.keys(FL).filter(k=>k!=='lid').map(k=>fallback(k)?bump(U[k])*(1-FL[k].mix):0));dipMesh.visible=dipMesh.material.opacity>0;
  // flight videos: scroll scrubs the frame; short crossfade at both ends hides the hand-off
  HO={a:null,b:null};
  for(const [k,f] of Object.entries(FL)){const u=U[k],use=USE[k];
    f.mesh.visible=use;if(!use)continue;
    const inMix=sstep(0,HOLD,u)*(1-sstep(1-HOLD,1,u));
    if(f.meta&&!f.noho){
      const m=f.meta,i=f.shown,e=fprog(f);
      const bS=Math.min(.24,m.cs*.92),aS=bS*.4,bE=Math.min(.24,m.ce*.92),aE=bE*.4;
      const wf=bS>0&&i<m.ks?f.mix*(1-sstep(aS,bS,e)):0;
      const wt=bE>0&&(m.N-1-i)<m.ke?f.mix*sstep(1-bE,1-aE,e):0;
      // On very fast scroll, the most recent decoded frame can still be well
      // before the end pose. Fade it out against the destination plate at the seam.
      const seam=sstep(0,i<m.ks?.018:HOLD,u)*(1-sstep(m.N-1-i<m.ke?.982:1-HOLD,1,u));
      f.mesh.material.uniforms.opacity.value=f.mix*seam;
      if(wf>.002)HO.a={k:FLIGHT_GROUPS[k][0],w:wf*seam,h:m.hs[i].h};
      if(wt>.002)HO.b={k:FLIGHT_GROUPS[k][1],w:wt*seam,h:m.he[m.N-1-i].h};
    }else f.mesh.material.uniforms.opacity.value=f.mix*inMix;
  }
  if(at==='orch'){orchStay+=dt;if(orchStay>1)orchSeen=true;}else orchStay=0;
  // the camera stands still over the whole band between the flights: he faces the visitor anywhere in it and turns
  // back to the orchestra just before the next flight starts (the flight shows his back)
  const atOrchestra=at==='orch'&&s<RT.f2a-.2;
  stepConductor(atOrchestra,orchVis||(IN.f1&&USE.f1&&U.f1>.5)||(IN.f2&&USE.f2&&U.f2<.5),dt);
  $('#cond').classList.toggle('invite',conductorInvites());
  $('#cond').disabled=!conductorInvites();
  if(rs!=='idle')orchSeen=true;
  // title floats up and away as the camera leaves the box
  titleMesh.visible=s<RT.f1a+.4*(RT.f1b-RT.f1a);
  titleMesh.position.y=(titleMesh.userData.base||0)+W(520)*sstep(0,.32,u1);
  titleMesh.material.uniforms.opacity.value=(1-sstep(.02,.26,u1))*(intro.on?sstep(.45,.9,intro.E):1);
  if(intro.on&&sT>.02)skipIntroOnInput();
  // Carry the contact framing in and out with the decoded video.
  let framing=0;
  if(s>RT.f3a&&s<RT.f3b){const pf=useV3?lerp(sstep(0,1,u3),fprog(FL.f3),FL.f3.mix):sstep(0,1,u3);framing=sstep(.55,1,pf);}
  else if(s>=RT.f3b&&s<=RT.f4a)framing=1;
  else if(s>RT.f4a&&s<RT.f4b){const f=FL.f4,pf=USE.f4?lerp(sstep(0,1,U.f4),fprog(f),f.mix):sstep(0,1,U.f4);framing=1-sstep(0,.45,pf);}
  const adjustFraming=Math.abs(framing-partVW)>.002||((framing===0||framing===1)&&framing!==partVW);
  if(adjustFraming)partVW=framing;
  if(innerWidth<innerHeight){let cx=1344,cw=.34;
    if(s>=RT.f3b){[cx,cw]=pose('part');
      for(const [k,[A,B]] of Object.entries(FLIGHT_STOPS)){const f=FL[k];
        if(s>f.a&&s<f.b){const pf=USE[k]?lerp(sstep(0,1,U[k]),fprog(f),f.mix):sstep(0,1,U[k]);const a=pose(A),b=pose(B),e=sstep(0,1,pf);cx=lerp(a[0],b[0],e);cw=lerp(a[1],b[1],e);break;}
        if(s>=f.b)[cx,cw]=pose(B);}}
    else if(s>RT.f3a){
      const pf=useV3?lerp(sstep(0,1,u3),fprog(FL.f3),FL.f3.mix):sstep(0,1,u3);
      // The shot zooms into the ornaments. In footage coordinates their centre
      // travels toward the middle as the zoom increases, without a crop reversal.
      cx=lerp(ANN_CX,PART_CX,sstep(.06,.94,pf));cw=lerp(ANN_W,pose('part')[1],sstep(.22,.96,pf));
    }
    else if(s>=RT.f2b){cx=ANN_CX;cw=ANN_W;}
    else if(s<RT.f1b){const pf=useV1?lerp(sstep(0,1,u1),fprog(FL.f1),FL.f1.mix):sstep(0,1,u1);cx=lerp(MAIN_CX,1344,sstep(0,1,pf));}
    else if(s>RT.f2a){
      const pf=useV2?lerp(sstep(0,1,u2),fprog(FL.f2),FL.f2.mix):sstep(0,1,u2);
      cx=lerp(1344,ANN_CX,sstep(0,1,pf));cw=lerp(.34,ANN_W,sstep(.55,1,pf));
    }
    if(adjustFraming||Math.abs(cx-camCx)>.5||Math.abs(cw-camW)>1e-4){camCx=cx;camW=cw;layout();}}
  else if(adjustFraming)layout();
  // afisha unfolds once the camera has stopped
  const tgt=at==='ann'?1:0;reveal=tgt>reveal?Math.min(tgt,reveal+dt/(REDUCE?.3:1.2)):Math.max(tgt,reveal-dt/.3);
  const e=reveal*reveal*(3-2*reveal);const P=L.paper;
  paperMesh.material.uniforms.clip.value.copy(clipV([P.x-4,P.y-4,P.x+P.w+4,P.y+(P.h+30)*e]));
  rollMesh.position.y=1-W(P.y+(P.h+30)*e);rollMat.uniforms.opacity.value=annMesh.material.uniforms.opacity.value*sstep(0,.03,e)*(1-sstep(.93,1,e));
  paperMesh.material.uniforms.opacity.value*=REDUCE?e:Math.min(1,e*3);
  $('#anncap').classList.toggle('show',at==='ann'&&reveal>.7);
  nutStep(at,performance.now());partStep(at,dt);predStep(at,dt);playStep(at,dt);memoStep(at,dt,performance.now()/1000);mailStep(at,s);finStep(at);endCycleStep(at);
  // finale: past the post the curtain closes over the hall (scroll back and it opens again); jumps use it too
  if(s>RT.f7a||XF.mode)loadCurtain();
  document.body.classList.toggle('fin-velvet-fallback',at==='fin'&&!curtainTex);
  if(!intro.on&&!xfStep(dt)){const c=sstep(RT.f7b+.06,RT.fin-.1,s);
    if(c>.001){const E=c*c*(3-2*c);if(!(REDUCE?curtainOn(0,c):curtainOn(1-E,1)))curtainMesh.visible=false;}else curtainMesh.visible=false;}
  if(at==='memoC'||at==='memo'||IN.lid)loadPlate('memo');
  dbgInfo={s:+s.toFixed(3),at,zone,reveal:+reveal.toFixed(2),orchSeen};for(const k in FL){dbgInfo['u_'+k]=+U[k].toFixed(3);dbgInfo['v_'+k]=FL[k].ready;dbgInfo['f_'+k]=FL[k].shown;}
}
function loop(t){const dt=Math.min(.1,(t-lastT)/1000);lastT=t;
  if(NOGL){
    if(!document.hidden){
      bands(dt);updateRoute(dt);
      const stage=stillStage.getBoundingClientRect();
      stillOrchestraVisible=route.enabled('orch')&&stage.bottom>64&&stage.top<innerHeight-72;
      if(stillOrchestraVisible)warmOrch();
      stepConductor(stillOrchestraVisible,stillOrchestraVisible,dt);
      tick(dt);fadeStep(dt);
      $('#still-radio').hidden=!(radioActive()||conductorInvites());
      if(stillOrchestraVisible)stillConductor?.render(cur?.video,prev?.video,fade);
      else stillConductor?.clear();
      lampsUpdate();
      if(DEBUG)renderDebug();
    }
    requestAnimationFrame(loop);return;
  }
  if(!document.hidden){bands(dt);introStep(dt);updateRoute(dt);twinkle(t/1000);tick(dt);fadeStep(dt);lampsUpdate();
    // the followspot strikes once the camera has stopped at the conductor, and goes out when the camera leaves
    {const tgt=dbgInfo.at==='orch'&&scrollY/innerHeight<RT.f2a-.2&&orchArr>.25?(rs==='playing'?.72:1):0;
     beamK+=(tgt-beamK)*(1-Math.exp(-dt/(tgt>beamK?.16:.2)));
     const strike=tgt>0&&orchArr<.75&&!REDUCE?.82+.18*Math.sin(orchArr*53)*Math.sin(orchArr*17):1;
     const accent=!REDUCE&&rs==='playing'?meter().pulse*.22:0;
     beamMat.uniforms.k.value=beamK*strike*(1+accent);}
    if(!REDUCE)beamMat.uniforms.time.value+=dt;
    renderFrame();
    if(DEBUG)renderDebug();}
  requestAnimationFrame(loop);}
function renderDebug(){
  const d=$('#dbg');d.style.display='block';
  d.textContent=JSON.stringify({radio:rs,audio:{...audioDebug(),fallback:NOGL},
    playlist:{time:+setAudio.currentTime.toFixed(2),flow:setFlow,rate:+marieV.playbackRate.toFixed(3),frame:frameOf(marieV),opacity:+marieA.toFixed(3),motion:playlistMotion?.length??0},
    conductor:{clip:cur?.key,frame:cur?frameOf(cur.video):null,paused:cur?.video.paused,ready:cur?.ready,rate:cur?+cur.video.playbackRate.toFixed(3):null,
      visible:NOGL?stillOrchestraVisible:dbgInfo.at==='orch'},...dbgInfo});
}
requestAnimationFrame(loop);
function openPlaylistLink(){if(location.hash==='#playlist')goTo('play');}
addEventListener('hashchange',openPlaylistLink);
openPlaylistLink();
document.addEventListener('visibilitychange',()=>{if(document.hidden){Object.values(loops).forEach(v=>v.pause());cur?.video.pause();}});
window.__dbg=()=>({orchSeenG:orchSeen,rs,clip:cur?.key,frame:cur?frameOf(cur.video):null,face,orchArr:+orchArr.toFixed(2),beamK:+beamK.toFixed(2),paused:cur?cur.video.paused:null,ready:cur?!!cur.ready:null,...audioDebug(),fallback:NOGL,h264:H264,...dbgInfo});

const songForm=$('#song-survey');
let pendingSong=null;
songForm.addEventListener('submit',async event=>{
  event.preventDefault();
  const field=$('#song-title'), submit=songForm.querySelector('button'), status=$('#survey-status');
  const title=field.value.trim();
  if(submit.disabled)return;
  if(!title){status.textContent='Введите название песни.';field.focus();return;}
  if(pendingSong?.title!==title)pendingSong={title,key:crypto.randomUUID()};
  submit.disabled=true;
  status.textContent='Отправляем…';
  try {
    const response=await fetch(apiBase()+'song-survey',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(pendingSong)});
    const result=await response.json();
    if(!response.ok||!result.ok)throw Error(result.error||'Не удалось отправить ответ.');
    status.textContent='Спасибо! Ваша песня принята.';
    field.value='';pendingSong=null;
  } catch(error){status.textContent=error instanceof TypeError?'Проверьте соединение и попробуйте ещё раз.':error.message;}
  finally{submit.disabled=false;}
});
