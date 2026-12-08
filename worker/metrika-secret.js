const asText=new TextEncoder();
async function cryptoKey(env){
  if(!env.ADMIN_PASSWORD)throw Error('Секрет шифрования не настроен.');
  const material=await crypto.subtle.digest('SHA-256',asText.encode('metrika-token:'+env.ADMIN_PASSWORD));
  return crypto.subtle.importKey('raw',material,'AES-GCM',false,['encrypt','decrypt']);
}
const encode=b=>btoa(String.fromCharCode(...new Uint8Array(b)));
const decode=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0));
export async function saveMetrikaToken(env,token){
  const iv=crypto.getRandomValues(new Uint8Array(12));
  const value=await crypto.subtle.encrypt({name:'AES-GCM',iv},await cryptoKey(env),asText.encode(token));
  await env.DB.prepare("INSERT INTO program(key,value) VALUES('metrika_auth',?) ON CONFLICT(key) DO UPDATE SET value=excluded.value").bind(encode(iv)+'.'+encode(value)).run();
}
export async function withMetrikaToken(env){
  const encrypted=await env.DB.prepare("SELECT value FROM program WHERE key='metrika_auth'").first('value');
  if(!encrypted)return env;
  try{
    const [iv,value]=encrypted.split('.').map(decode);
    const raw=await crypto.subtle.decrypt({name:'AES-GCM',iv},await cryptoKey(env),value);
    return {METRIKA_TOKEN:new TextDecoder().decode(raw)};
  }catch{return {METRIKA_TOKEN:null};}
}
