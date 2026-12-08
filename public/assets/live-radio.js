// The player starts independently of the theatre and keeps the same audio element across scenes.
import { MusicReactivity } from './music-reactivity.js';

const DEFAULT_STREAM='https://m10m128.hostingradio.ru:8074/likardm10m128.mp3';
let streamUrl=DEFAULT_STREAM;
const flags=new URLSearchParams(location.search);
const stateEvents=new EventTarget();
export let rs='idle',secondary=false;
let token=0,everPlayed=false,countedToken=-1,allowRadio=false;
export const siteSettings=(async()=>{
  const timeout=new AbortController();
  const timer=setTimeout(()=>timeout.abort(),8000);
  try{
    const response=await fetch('/api/settings.php',{cache:'no-store',signal:timeout.signal});
    const result=response.ok?await response.json():null;
    if(!result?.ok||!result.settings)throw new Error('Settings unavailable');
    return result.settings;
  }catch{
    return await fetch('/assets/content.json').then(r=>r.json()).catch(()=>({}));
  }finally{clearTimeout(timer);}
})().then(settings=>{
  window.setupMetrika?.(settings.program?.counter);
  allowRadio=settings.program?.sections?.orch!==false;
  setStreamUrl(settings.stream);
  for(const id of ['t-radio','radio-early-button']){
    const button=document.getElementById(id);if(button){button.disabled=!allowRadio;button.hidden=!allowRadio;}
  }
  return settings;
});


export function setStreamUrl(value){
  if(typeof value==='string'&&value.startsWith('https://'))streamUrl=value;
}

export let radio=document.querySelector('#radio');
let actx,audioGraph;
const quietLevels=new Float32Array(5);
const quietMeter={levels:quietLevels,pulse:0};

function prepareAudioAnalysis(media){
  const AudioContext=window.AudioContext||window.webkitAudioContext;
  if(!AudioContext||!media.crossOrigin||audioGraph?.media===media)return;
  try{
    const context=actx??=new AudioContext();
    const attach=()=>{
      // A suspended context would silence a MediaElementSource. Leave native audio active until resume succeeds.
      if(context.state!=='running'||media!==radio||!media.crossOrigin||audioGraph?.media===media)return;
      const analyser=context.createAnalyser();
      analyser.fftSize=2048;
      analyser.minDecibels=-85;
      analyser.maxDecibels=-20;
      analyser.smoothingTimeConstant=.12;
      analyser.connect(context.destination);
      const source=context.createMediaElementSource(media);
      source.connect(analyser);
      audioGraph={media,source,analyser,
        spectrum:new Uint8Array(analyser.frequencyBinCount),
        waveform:new Float32Array(analyser.fftSize),
        music:new MusicReactivity(context.sampleRate,analyser.fftSize)};
    };
    if(context.state==='running')attach();
    else context.resume().then(attach).catch(()=>{});
  }catch{}
}

function selectMedia(cors){
  const graph=audioGraph;
  if(Boolean(radio.crossOrigin)===cors&&(!graph||actx.state==='running'))return;
  const previous=radio;
  // A media element linked to WebAudio cannot be returned to its native output path.
  radio=previous.cloneNode(false);
  radio.removeAttribute('src');
  if(cors)radio.crossOrigin='anonymous';else radio.removeAttribute('crossorigin');
  radio.volume=previous.volume;radio.muted=previous.muted;
  previous.replaceWith(radio);
  if(graph){graph.source.disconnect();graph.analyser.disconnect();audioGraph=null;}
  bindRadioEvents(radio);
}

export function bands(dt){
  if(!audioGraph)return;
  const {analyser,spectrum,waveform,music}=audioGraph;
  const on=rs==='playing'&&actx.state==='running'&&!radio.paused&&radio.readyState>=2;
  if(on){
    analyser.getByteFrequencyData(spectrum);
    analyser.getFloatTimeDomainData(waveform);
  }
  music.update(on?spectrum:null,on?waveform:null,dt);
}
export function meter(){
  return audioGraph?.music??quietMeter;
}

export function audioDebug(){
  const music=audioGraph?.music;
  return {context:actx?.state??'none',output:audioGraph?'web-audio':'native',source:radio.currentSrc,time:+radio.currentTime.toFixed(2),paused:radio.paused,rms:+(music?.rms??0).toFixed(4),
    beats:music?.detectedBeats??0,pulse:+(music?.pulse??0).toFixed(3),
    lv:Array.from(music?.levels??quietLevels,value=>+value.toFixed(3))};
}

export function onRadioState(callback){stateEvents.addEventListener('change',callback);}
export function radioActive(){return rs==='playing'||rs==='connecting';}
export function toggleRadio(){if(radioActive())stopRadio();else connect();}

function setRadioState(state,backup=false){
  rs=state;
  secondary=backup;
  const header=document.querySelector('#t-radio');
  header.setAttribute('aria-pressed',String(radioActive()));
  header.setAttribute('aria-label',state==='connecting'?'Отменить подключение эфира':state==='playing'?'Выключить радио ЛИКАРД FM':'Включить радио ЛИКАРД FM');
  header.classList.toggle('on',state==='playing');
  header.querySelector('.radio-play-icon').toggleAttribute('hidden',radioActive());
  header.querySelector('.radio-stop-icon').toggleAttribute('hidden',!radioActive());
  header.querySelector('.radio-label').textContent=state==='connecting'?'Подключаем…':state==='playing'?'Стоп':'Радио';

  // These controls are replaced by the theatre pult once the scene is ready.
  const earlyButton=document.querySelector('#radio-early-button'),earlyStatus=document.querySelector('#radio-early-status');
  if(earlyButton){
    earlyButton.textContent=state==='connecting'?'Отмена':state==='playing'?'Стоп':state==='error'?'Повторить':'Включить радио';
    earlyStatus.textContent=state==='connecting'?(backup?'Подключаем резервный поток…':'Подключаем эфир…'):state==='playing'?'Радио в эфире':state==='error'?'Эфир недоступен. Попробуйте ещё раз.':'Радио ещё не включено';
  }
  stateEvents.dispatchEvent(new Event('change'));
}

function streamAttempts(){
  const configured=new URL(streamUrl);
  const knownStation=configured.hostname==='m10m128.hostingradio.ru'&&configured.pathname==='/likardm10m128.mp3'&&(!configured.port||configured.port==='8074');
  if(knownStation){
    const standard=new URL(configured);standard.port='';
    const original=new URL(configured);original.port='8074';
    return [
      {url:new URL('/api/live.mp3',location.href),cors:true,timeout:14000},
      {url:standard,cors:true,timeout:10000},
      {url:original,cors:false,timeout:10000},
    ];
  }
  return [{url:configured,cors:true,timeout:12000},{url:configured,cors:false,timeout:10000}];
}

function startMedia(media,milliseconds){
  const playback=media.play();
  let timer;
  const limit=new Promise((_,reject)=>{
    timer=setTimeout(()=>reject(new Error('Stream connection timed out')),milliseconds);
  });
  return Promise.race([playback,limit]).finally(()=>clearTimeout(timer));
}

export async function connect(){
  if(!allowRadio||radioActive())return;
  const my=++token;
  setRadioState('connecting');
  if(flags.has('fail')){
    await new Promise(resolve=>setTimeout(resolve,1200));
    if(my===token)setRadioState('error');
    return;
  }
  let backup=false;
  for(const {url,cors,timeout} of streamAttempts()){
    if(backup)setRadioState('connecting',true);
    backup=true;
    selectMedia(cors);
    const media=radio;
    audioGraph?.music.reset();
    if(cors)prepareAudioAnalysis(media);
    url.searchParams.set('t',Date.now());
    media.src=url.href;
    try{await startMedia(media,timeout);}catch{
      if(my!==token)return;
      clearMedia();
      continue;
    }
    if(my!==token)return;
    everPlayed=true;
    setRadioState('playing');
    return;
  }
  setRadioState('error');
}

function clearMedia(){
  audioGraph?.music.reset();
  radio.pause();
  radio.removeAttribute('src');
  radio.load();
}
function releaseRadio(){token++;clearMedia();}
function stopRadio(){
  releaseRadio();
  setRadioState(everPlayed?'stopped':'idle');
}
function bindRadioEvents(media){
  media.addEventListener('playing',()=>{
    if(media!==radio||!radioActive()||countedToken===token)return;
    countedToken=token;window.likardEvent?.('radio');
  });
  const lostStream=()=>{if(media===radio&&rs==='playing'){releaseRadio();setRadioState('error');}};
  media.addEventListener('error',lostStream);
  media.addEventListener('ended',lostStream);
}

bindRadioEvents(radio);
document.querySelector('#t-radio').onclick=toggleRadio;
document.querySelector('#radio-early-button').onclick=toggleRadio;
setRadioState(rs);
