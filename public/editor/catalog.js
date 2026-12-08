(() => {
  const master={title:'Christmas Lounge · Holiday Classics Re-Grooved',url:'/api/christmas-lounge.mp3'};
  const make=(tag,text)=>{const node=document.createElement(tag);if(text)node.textContent=text;return node;};
  function button(label,handler){
    const b=make('button',label);b.type='button';b.addEventListener('click',handler);return b;
  }
  async function uploadFile(file,token,progress){
    const ext=file.name.split('.').at(-1).toLowerCase(),size=8*1024*1024;
    if(!['mp3','m4a','aac','wav','ogg'].includes(ext)||!file.size||file.size>1024*1024*1024)
      throw new Error('Выберите MP3, M4A, AAC, WAV или OGG до 1 ГБ.');
    const send=async(params,body,headers={})=>{
      const response=await fetch('/editor/media?'+new URLSearchParams(params),{method:'POST',headers:{'X-CSRF-Token':token(),...headers},body,credentials:'same-origin'});
      const result=await response.json().catch(()=>({}));
      if(!response.ok)throw new Error(result.error||'Не удалось загрузить файл.');
      return result;
    };
    const {key,uploadId}=await send({action:'begin',ext});
    const parts=[];
    try{
      for(let offset=0;offset<file.size;offset+=size){
        const blob=file.slice(offset,offset+size),params={action:'part',key,uploadId,index:parts.length+1};
        let result;
        for(let tries=0;tries<3;tries++){
          try{result=await send(params,blob);break;}catch(error){if(tries===2)throw error;}
        }
        parts.push(result.part);progress(Math.round(Math.min(offset+size,file.size)*100/file.size));
      }
      return (await send({action:'finish',key,uploadId},JSON.stringify({parts}),{'Content-Type':'application/json'})).url;
    }catch(error){await send({action:'abort',key,uploadId}).catch(()=>{});throw error;}
  }
  window.mountCatalog=function(container,program,save,csrfGetter){
    const fieldsets={},rows={};
    let busy=false;
    function init(p){
      rows.tracks=(p?.tracks||[master]).map(r=>({...r}));
      rows.archive=(p?.archive||[]).map(r=>({...r}));
    }
    init(program);container.replaceChildren();
    const note=make('p');note.setAttribute('role','status');
    function lock(on){
      busy=on;for(const f of Object.values(fieldsets))f.disabled=on;apply.disabled=on;
    }
    function paint(kind){
      const root=fieldsets[kind],list=make('ol');
      root.querySelector('ol')?.remove();
      list.className='catalog-rows';
      for(const [i,track] of rows[kind].entries()){
        const item=make('li'),title=make('input'),url=make('input'),actions=make('div');
        title.value=track.title;title.placeholder='Название записи';title.setAttribute('aria-label','Название записи '+(i+1));title.maxLength=140;
        url.value=track.url;url.placeholder='Прямая HTTPS-ссылка на аудио';url.setAttribute('aria-label','Аудиофайл записи '+(i+1));url.maxLength=2000;
        title.oninput=()=>{track.title=title.value;};url.oninput=()=>{track.url=url.value;};
        const move=d=>{const j=i+d;[rows[kind][i],rows[kind][j]]=[rows[kind][j],rows[kind][i]];paint(kind);};
        for(const [text,handler,disabled] of [['Выше',()=>move(-1),i===0],['Ниже',()=>move(1),i===rows[kind].length-1],['Убрать',()=>{rows[kind].splice(i,1);paint(kind);},false]]){
          const b=button(text,handler);b.className='ghost';b.disabled=disabled;actions.append(b);
        }
        actions.className='actions';item.append(title,url,actions);list.append(item);
      }
      root.insertBefore(list,root.querySelector('.catalog-add'));
    }
    for(const [kind,label,description] of [['tracks','Новогодняя пластинка','Одна запись играет как непрерывный микс. Несколько записей играют по порядку.'],['archive','После эфира','Фрагменты появятся у занавеса, когда включён раздел «После эфира».']]){
      const group=make('fieldset'),add=make('div'),file=make('input');
      group.className='catalog-group';add.className='actions catalog-add';file.type='file';file.multiple=true;file.accept='.mp3,.m4a,.aac,.wav,.ogg';file.hidden=true;
      const fromFile=button('Загрузить аудио',()=>file.click());
      const fromLink=button('Добавить по ссылке',()=>{rows[kind].push({title:'',url:''});paint(kind);group.querySelector('ol li:last-child input')?.focus();});
      file.onchange=async()=>{
        const files=Array.from(file.files);if(!files.length||busy)return;
        lock(true);
        try{
          for(const f of files){
            if(rows[kind].length>=100)throw new Error('Достигнут предел в 100 записей.');
            const src=await uploadFile(f,csrfGetter,percent=>note.textContent=f.name+' · '+percent+'%');
            rows[kind].push({title:f.name.replace(/\.[^.]+$/,'').slice(0,140),url:src});paint(kind);
          }
          note.textContent='Аудио загружено. Сохраните подборку для публикации.';
        }catch(error){note.textContent=error.message;}finally{lock(false);file.value='';}
      };
      add.append(fromFile,fromLink,file);
      if(kind==='tracks')add.append(button('Добавить Christmas Lounge',()=>{if(!rows.tracks.some(t=>t.url===master.url))rows.tracks.push({...master});paint(kind);}));
      group.append(make('legend',label),make('p',description),add);container.append(group);fieldsets[kind]=group;paint(kind);
    }
    const apply=button('Сохранить подборки',async()=>{
      if(busy)return;
      for(const track of [...rows.tracks,...rows.archive]){
        if(!track.title.trim()||!track.url.trim()){note.textContent='Заполните название и адрес каждой записи.';return;}
      }
      lock(true);
      try{await save({tracks:rows.tracks,archive:rows.archive});note.textContent='Подборки опубликованы.';}
      catch(error){note.textContent=error.message;}finally{lock(false);}
    });
    container.append(apply,note);
    return next=>{if(!busy){init(next);paint('tracks');paint('archive');}};
  };
})();
