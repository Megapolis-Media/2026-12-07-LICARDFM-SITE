const TYPES = {mp3:'audio/mpeg',m4a:'audio/mp4',ogg:'audio/ogg',wav:'audio/wav',aac:'audio/aac'};
const KEY = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}\.(mp3|m4a|ogg|wav|aac)$/;
const MAX_PART=8*1024*1024;
const MAX_PARTS=128;

export function validateTracks(rows){
  if (!Array.isArray(rows)||rows.length>100) throw new Error('В коллекции может быть до 100 записей.');
  return rows.map(row=>{
    const title=typeof row?.title==='string'?row.title.trim():'';
    const url=typeof row?.url==='string'?row.url.trim():'';
    if (!title||title.length>140) throw new Error('Укажите название до 140 символов.');
    if (url!=='/api/christmas-lounge.mp3' && !(url.startsWith('/api/media/')&&KEY.test(url.slice(11)))){
      let external;
      try{external=new URL(url);}catch{}
      if(!external||external.protocol!=='https:'||!external.hostname||external.username||external.password||url.length>2000)
        throw new Error('Нужна прямая HTTPS-ссылка на аудио или загруженный файл.');
    }
    return {title,url};
  });
}
function answer(data,status=200){return Response.json(data,{status,headers:{'Cache-Control':'no-store'}});}
export async function mediaUpload(request,env){
  if(request.method!=='POST')return answer({ok:false,error:'Требуется POST.'},405);
  if(!env.MEDIA)return answer({ok:false,error:'Хранилище аудио недоступно.'},503);
  const p=new URL(request.url).searchParams,action=p.get('action');
  const length=Number(request.headers.get('Content-Length'));
  try{
    if(action==='begin'){
      const ext=p.get('ext');
      if(!Object.hasOwn(TYPES,ext))return answer({ok:false,error:'Формат аудио не поддерживается.'},422);
      const key=crypto.randomUUID()+'.'+ext;
      const upload=await env.MEDIA.createMultipartUpload(key,{httpMetadata:{contentType:TYPES[ext]}});
      return answer({ok:true,key,uploadId:upload.uploadId});
    }
    const key=p.get('key'),uploadId=p.get('uploadId');
    if(!KEY.test(key)||!uploadId||uploadId.length>2048)return answer({ok:false,error:'Загрузка не найдена.'},404);
    const upload=env.MEDIA.resumeMultipartUpload(key,uploadId);
    if(action==='part'){
      const index=Number(p.get('index'));
      if(!Number.isInteger(index)||index<1||index>MAX_PARTS||!length||length>MAX_PART||!request.body)
        return answer({ok:false,error:'Недопустимый размер части.'},413);
      const part=await upload.uploadPart(index,request.body);
      return answer({ok:true,part});
    }
    if(action==='finish'){
      if(!length||length>64*1024)return answer({ok:false,error:'Неверное описание частей.'},400);
      const {parts}=await request.json();
      if(!Array.isArray(parts)||!parts.length||parts.length>MAX_PARTS||parts.some((part,i)=>part?.partNumber!==i+1||typeof part.etag!=='string'||part.etag.length>512))
        return answer({ok:false,error:'Список частей неполон.'},422);
      await upload.complete(parts);
      return answer({ok:true,url:'/api/media/'+key});
    }
    if(action==='abort'){await upload.abort();return answer({ok:true});}
    return answer({ok:false,error:'Неизвестное действие.'},400);
  }catch{return answer({ok:false,error:'Не удалось обработать аудиофайл. Повторите загрузку.'},503);}
}
export async function mediaRead(request,env){
  if(request.method!=='GET'&&request.method!=='HEAD')return new Response(null,{status:405,headers:{Allow:'GET, HEAD'}});
  const key=new URL(request.url).pathname.slice(11);
  if(!KEY.test(key)||!env.MEDIA)return new Response(null,{status:404});
  const meta=await env.MEDIA.head(key);
  if(!meta)return new Response(null,{status:404});
  const headers=new Headers({'Content-Type':TYPES[key.split('.').pop()],'Accept-Ranges':'bytes',
    'Cache-Control':'public, max-age=31536000, immutable',ETag:meta.httpEtag,'X-Content-Type-Options':'nosniff',
    'Content-Security-Policy':"default-src 'none'; sandbox"});
  const range=request.headers.get('Range'),ifRange=request.headers.get('If-Range');
  let start=0,end=meta.size-1,status=200;
  if(range&&(!ifRange||ifRange===meta.httpEtag)){
    const m=/^bytes=(\d*)-(\d*)$/i.exec(range);
    start=m?.[1]?Number(m[1]):Math.max(0,meta.size-Number(m?.[2]));
    end=m?.[1]&&m[2]?Math.min(meta.size-1,Number(m[2])):meta.size-1;
    if(!m||(!m[1]&&!m[2])||!Number.isSafeInteger(start)||start>end){
      headers.set('Content-Range','bytes */'+meta.size);return new Response(null,{status:416,headers});
    }
    status=206;headers.set('Content-Range',`bytes ${start}-${end}/${meta.size}`);
  }
  const length=end-start+1;headers.set('Content-Length',length);
  if(request.method==='HEAD')return new Response(null,{status,headers});
  const object=await env.MEDIA.get(key,status===206?{range:{offset:start,length}}:undefined);
  return object?new Response(object.body,{status,headers}):new Response(null,{status:404});
}
