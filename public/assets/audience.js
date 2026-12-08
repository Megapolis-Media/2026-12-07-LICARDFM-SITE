(()=>{
  const id=()=>crypto.randomUUID();
  function read(storage,key,fallback){
    try{const cached=storage.getItem(key);if(cached)return cached;const value=fallback();storage.setItem(key,value);return value;}catch{return fallback();}
  }
  const visitor=read(localStorage,'likard-audience',id);
  let queue=[],sending=false,ymId=null;
  try{queue=JSON.parse(sessionStorage.getItem('likard-events')||'[]');}catch{}
  function persist(){try{sessionStorage.setItem('likard-events',JSON.stringify(queue));}catch{}}
  async function flush(){
    if(sending||!queue.length||!navigator.onLine)return;
    sending=true;const batch=queue.slice(0,12);
    try{
      const r=await fetch('/api/audience',{method:'POST',body:JSON.stringify(batch),headers:{'Content-Type':'application/json'},keepalive:true});
      if(r.ok||[400,413,422].includes(r.status)){queue=queue.filter(e=>!batch.some(x=>x.id===e.id));persist();}
    }catch{}finally{sending=false;if(queue.length)setTimeout(flush,15000);}
  }
  let visit,last;
  try{visit=sessionStorage.getItem('likard-visit');last=+sessionStorage.getItem('likard-last');}catch{}
  function record(kind,title='',seconds=0){
    const now=Date.now();
    if(!visit||now-last>1800000)visit=id();
    last=now;
    try{sessionStorage.setItem('likard-visit',visit);sessionStorage.setItem('likard-last',String(last));}catch{}
    queue.push({id:id(),visit,visitor,kind,seconds,title:String(title).slice(0,150),ts:Math.floor(now/1000)});queue=queue.slice(-80);persist();void flush();
    if(ymId&&['record','radio'].includes(kind))window.ym?.(ymId,'reachGoal',kind==='radio'?'radio_play':'record_play');
  }
  window.likardEvent=record;
  window.setupMetrika=(counter)=>{
    if(ymId||!/^\d{1,15}$/.test(counter||''))return;ymId=Number(counter);
    window.ym=window.ym||function(){(window.ym.a=window.ym.a||[]).push(arguments);};window.ym.l=Date.now();
    const src='https://mc.yandex.ru/metrika/tag.js';
    if(!Array.from(document.scripts).some(script=>script.src===src)){
      const tag=document.createElement('script');tag.src=src;tag.async=true;document.head.append(tag);
    }
    window.ym(ymId,'init',{clickmap:true,referrer:document.referrer,url:location.href,accurateTrackBounce:true,trackLinks:true});
  };
  const active=new Map();
  function tick(el,finish){
    const v=active.get(el);if(!v)return;
    const time=performance.now(),delta=el.currentTime-v.playhead;
    if(delta>=0)v.seconds+=Math.min(delta,(time-v.wall)/1000);
    v.wall=time;v.playhead=el.currentTime;
    if(v.seconds>=30||finish){
      const seconds=Math.min(120,Math.floor(v.seconds));v.seconds-=seconds;
      if(seconds)record(v.kind,v.title,seconds);
    }
    if(finish)active.delete(el);
  }
  document.addEventListener('playing',e=>{
    const el=e.target;if(!['radio','playlist-audio'].includes(el.id)||active.has(el))return;
    active.set(el,{wall:performance.now(),playhead:el.currentTime,seconds:0,kind:el.id==='radio'?'radio_time':'record_time',title:el.dataset.trackTitle||''});
  },true);
  document.addEventListener('timeupdate',e=>tick(e.target,false),true);
  for(const event of ['pause','waiting','seeking','ended','error','emptied'])document.addEventListener(event,e=>tick(e.target,true),true);
  addEventListener('pagehide',()=>{for(const el of active.keys())tick(el,true);});
  record('visit');addEventListener('online',flush);addEventListener('pagehide',flush);
})();
