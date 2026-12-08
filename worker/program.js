import {validateTracks} from './catalog.js';
export const sectionKeys=['main','orch','ann','part','pred','play','memo','mail','fin','after'];
export async function readProgram(db,base){
  const {results}=await db.prepare("SELECT key,value FROM program WHERE key IN ('sections','counter','tracks','archive')").all();
  const memoryOn=base?.memoryOn??(results.some(r=>r.key==='sections')?true:(await db.prepare('SELECT json FROM settings ORDER BY id DESC LIMIT 1').first().then(r=>r?JSON.parse(r.json).memoryOn:true)));
  return {sections:Object.fromEntries(sectionKeys.map(k=>[k,k==='memo'?memoryOn!==false:k!=='after'])),counter:'98907873',tracks:[{title:'Christmas Lounge · Holiday Classics Re-Grooved',url:'/api/christmas-lounge.mp3'}],archive:[],...Object.fromEntries(results.map(r=>[r.key,JSON.parse(r.value)]))};
}
export async function patchProgram(db,patch){
  if(!patch||typeof patch!=='object'||Array.isArray(patch)||!Object.keys(patch).length)throw Error('Выберите настройки.');
  const edits=[];
  for(const [key,input] of Object.entries(patch)){
    let value=input;
    if(key==='sections'){
      if(!input||sectionKeys.some(k=>typeof input[k]!=='boolean')||!sectionKeys.slice(0,-1).some(k=>input[k]))throw Error('Оставьте хотя бы одну сцену.');
      value=Object.fromEntries(sectionKeys.map(k=>[k,input[k]]));
    }else if(key==='counter'){
      if(typeof input!=='string'||(input!==''&&!/^[1-9]\d{0,14}$/.test(input)))throw Error('Введите числовой номер счётчика.');
    }else if(key==='archive'||key==='tracks'){value=validateTracks(input);}
    else throw Error('Неизвестная настройка.');
    edits.push(db.prepare('INSERT INTO program(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value').bind(key,JSON.stringify(value)));
  }
  await db.batch(edits);return readProgram(db);
}
