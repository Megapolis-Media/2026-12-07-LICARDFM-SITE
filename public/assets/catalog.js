const master={title:'Christmas Lounge · Holiday Classics Re-Grooved',url:'/api/christmas-lounge.mp3'};
export function setupCatalog(audio,start){
  const byId=id=>document.getElementById(id);
  let lists={tracks:[master],archive:[]},kind='tracks',index=0,after=false;
  let context,analyser,frequencies,streamSource,captured,analysedTrack,average=0;
  const current=()=>lists[kind]?.[index];
  function show(){
    const row=current(),select=byId('record-list'),archive=byId('archive-list');
    byId('play-title').textContent=row?.title||'Пластинка пока пуста';
    audio.dataset.trackTitle=row?.title||'';audio.dataset.collection=kind;
    for(const [el,group] of [[select,'tracks'],[archive,'archive']]){
      el.replaceChildren(...lists[group].map((track,i)=>new Option(track.title,String(i))));
      if(kind===group)el.selectedIndex=index;
      else if(group==='tracks'){
        const prompt=new Option('Выберите трек пластинки','',true,true);
        prompt.disabled=true;el.prepend(prompt);el.selectedIndex=0;
      }
    }
    select.parentElement.hidden=!lists.tracks.length||(lists.tracks.length<2&&kind==='tracks');
    byId('archive-controls').hidden=!after||!lists.archive.length;
    byId('play-open').disabled=!row;
    if(!Number.isFinite(audio.duration))byId('record-length').textContent=row?.url===master.url?'76:20':'—';
  }
  function choose(group,i,play){
    const row=lists[group]?.[i];if(!row)return;
    if(group!==kind||i!==index||audio.getAttribute('src')!==row.url){
      audio.pause();kind=group;index=i;audio.src=row.url;show();
    }
    if(play)start();
  }
  byId('record-list').onchange=e=>choose('tracks',+e.target.value,true);
  function archiveLabel(){
    const on=kind==='archive'&&index===+byId('archive-list').value&&!audio.paused;
    byId('archive-listen').textContent=on?'Приостановить запись':'Слушать запись';
  }
  byId('archive-list').onchange=archiveLabel;
  byId('archive-listen').onclick=()=>{
    if(kind==='archive'&&index===+byId('archive-list').value&&!audio.paused)audio.pause();
    else choose('archive',+byId('archive-list').value,true);
  };
  for(const event of ['playing','play','pause','ended','error'])audio.addEventListener(event,archiveLabel);
  audio.addEventListener('ended',()=>{if(index+1<lists[kind].length)choose(kind,index+1,true);});
  function configure(p={}){
    const old=current()?.url;
    lists={tracks:Array.isArray(p.tracks)?p.tracks:[master],archive:Array.isArray(p.archive)?p.archive:[]};
    after=p.sections?.after===true;
    const i=lists[kind].findIndex(row=>row.url===old);
    if(i>=0)index=i;
    else{audio.pause();audio.removeAttribute('src');audio.load();kind='tracks';index=0;}
    show();
  }
  // Monitor the playback stream independently of the native output. Cross-origin
  // stations can still play even when the browser denies spectrum access.
  function analyse(){
    if(!audio.captureStream||!(window.AudioContext||window.webkitAudioContext)||current()?.url===master.url)return;
    try{
      captured??=audio.captureStream();
      const track=captured.getAudioTracks()[0];
      if(!track)return;
      context??=new (window.AudioContext||window.webkitAudioContext)();
      if(context.state==='suspended')context.resume().catch(()=>{});
      if(track===analysedTrack)return;
      streamSource?.disconnect();
      analysedTrack=track;analyser=context.createAnalyser();analyser.fftSize=256;
      frequencies=new Uint8Array(analyser.frequencyBinCount);
      streamSource=context.createMediaStreamSource(new MediaStream([track]));streamSource.connect(analyser);
    }catch{analyser=null;}
  }
  audio.addEventListener('playing',analyse);
  function measure(){
    if(!analyser||!frequencies)return [0,0];
    analyser.getByteFrequencyData(frequencies);
    let sum=0;for(let i=1;i<18;i++)sum+=frequencies[i];
    const body=sum/(17*255),pulse=Math.min(1,Math.max(0,body-average)*5);
    average=.91*average+.09*body;return [body,pulse];
  }
  show();return {configure,current,measure,builtIn:()=>current()?.url===master.url};
}
