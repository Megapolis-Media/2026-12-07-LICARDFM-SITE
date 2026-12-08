import { metrikaReport } from './metrika.js';
const millisPerDay=86400000;
const uuid=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
export async function collect(request,db){
  if(request.method!=='POST')return new Response(null,{status:405});
  if(request.headers.get('Origin')!==new URL(request.url).origin)return new Response(null,{status:403});
  if(!request.headers.get('Content-Type')?.startsWith('application/json'))return new Response(null,{status:415});
  const reader=request.body?.getReader();
  if(!reader)return new Response(null,{status:400});
  let size=0,body='';
  const decoder=new TextDecoder();
  for(;;){
    const {value,done}=await reader.read();if(done)break;
    if((size+=value.length)>8192){await reader.cancel();return new Response(null,{status:413});}
    body+=decoder.decode(value,{stream:true});
  }
  let events;
  try{events=JSON.parse(body+decoder.decode());}catch{return new Response(null,{status:400});}
  if(!Array.isArray(events)||!events.length||events.length>12)return new Response(null,{status:422});
  const now=Math.floor(Date.now()/1000),batch=[];
  for(const e of events){
    if(!e||![e.id,e.visitor,e.visit].every(v=>typeof v==='string'&&uuid.test(v))||!['visit','radio','record','radio_time','record_time'].includes(e.kind)||typeof e.title!=='string'||e.title.length>160)return new Response(null,{status:422});
    const ts=Number.isSafeInteger(e.ts)?Math.min(now,Math.max(now-86400,e.ts)):now;
    batch.push(db.prepare(`INSERT OR IGNORE INTO audience SELECT ?,?,?,?,?,?,? WHERE (SELECT count(*) FROM audience WHERE visitor=? AND ts>?)<180`).bind(e.id,e.visitor,e.visit,e.kind,e.kind.startsWith('record')?e.title:'',ts,e.kind.endsWith('_time')?Math.max(0,Math.min(120,Math.round(Number(e.seconds)||0))):0,e.visitor,now-60));
  }
  await db.batch(batch);
  return new Response(null,{status:204});
}
const counts=`count(distinct visit) as visits,count(distinct visitor) as visitors,
 count(case when kind='radio' then 1 end) as radio,count(case when kind='record' then 1 end) as record,
 count(distinct case when kind='radio' then visitor end) as radioListeners,count(distinct case when kind='record' then visitor end) as recordListeners,
 count(distinct case when kind!='visit' then visitor end) as listeners,
 coalesce(sum(case when kind='radio_time' then seconds else 0 end),0) as radioSeconds,
 coalesce(sum(case when kind='record_time' then seconds else 0 end),0) as recordSeconds`;
function isDate(s){return typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().startsWith(s);}
export async function audienceReport(db,env,program,from,to){
  if(!isDate(from)||!isDate(to)||from<'2020-01-01'||from>to||Date.parse(to)-Date.parse(from)>365*millisPerDay||to>new Date(Date.now()+10800000).toISOString().slice(0,10))return null;
  const range=[Date.parse(from)/1000-10800,(Date.parse(to)+millisPerDay)/1000-10800],where=' WHERE ts>=? AND ts<?';
  const day="date(ts,'unixepoch','+3 hours') as day";
  const query=(select)=>db.prepare(select).bind(...range);
  const [stats,metrika]=await Promise.all([db.batch([
    query('SELECT '+counts+' FROM audience'+where),
    query('SELECT '+day+','+counts+' FROM audience'+where+' GROUP BY day'),
    query('SELECT '+day+',count(*) as messages FROM messages'+where+' GROUP BY day'),
    query("SELECT title,count(*) as plays,count(distinct visitor) as listeners FROM audience"+where+" AND kind='record' GROUP BY title ORDER BY plays DESC,title")
  ]),metrikaReport(env,program.counter,from,to)]);
  const [total,rows,messages,tracks]=stats.map(s=>s.results);
  const byDay=new Map(rows.map(r=>[r.day,r])),chat=new Map(messages.map(r=>[r.day,r.messages]));
  const daily=[];
  for(let n=Date.parse(from);n<=Date.parse(to);n+=millisPerDay){
    const date=new Date(n).toISOString().slice(0,10);
    daily.push({day:date,visits:0,visitors:0,radio:0,record:0,radioListeners:0,recordListeners:0,listeners:0,radioSeconds:0,recordSeconds:0,...byDay.get(date),messages:chat.get(date)||0});
  }
  return {ok:true,from,to,totals:{...total[0],messages:messages.reduce((n,r)=>n+r.messages,0)},daily,tracks,metrika};
}
