export const now=()=>Math.floor(Date.now()/1000);
export const SETTINGS={freeOn:true,giftOn:true,lowStock:5};
export const json=(o,status=200,h={})=>new Response(JSON.stringify(o),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff',...h}});
export const fail=(status,error,more={})=>json({error,...more},status);
export async function readBytes(req,max){ // stops reading as soon as the body is too big
  if(+(req.headers.get('content-length')||0)>max||!req.body)return null;
  const r=req.body.getReader(),parts=[];let n=0;
  for(;;){const {done,value}=await r.read();if(done)break;n+=value.length;if(n>max){await r.cancel();return null}parts.push(value)}
  const out=new Uint8Array(n);let at=0;for(const p of parts){out.set(p,at);at+=p.length}return out}
export async function readJson(req,max){if(!(req.headers.get('content-type')||'').startsWith('application/json'))return null;const b=await readBytes(req,max);try{return JSON.parse(new TextDecoder().decode(b))}catch{return null}}
// a request that changes something must come from our own pages
export const sameSite=(req,url)=>req.headers.get('origin')===url.origin&&req.headers.get('x-khanjar')==='1';
export const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
export const unb64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
export const sha=async s=>b64(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)));
// a visitor, without keeping the address itself (IPv6 visitors are counted per network)
export const who=async req=>{const ip=req.headers.get('cf-connecting-ip')||'local';return (await sha('khanjar '+(ip.includes(':')?ip.split(':').slice(0,4).join(':'):ip))).slice(0,22)};
export async function tooMany(env,key,max,seconds){ // counts this try, then checks the limit
  const t=now(),r=await env.DB.batch([env.DB.prepare('DELETE FROM attempts WHERE at < ?').bind(t-86400),env.DB.prepare('INSERT INTO attempts (who, at) VALUES (?, ?)').bind(key,t),env.DB.prepare('SELECT COUNT(*) n FROM attempts WHERE who = ? AND at > ?').bind(key,t-seconds)]);
  return r[2].results[0].n>max}
