// Khanjar: shop pages filled from the database, order saving, and the admin panel.
import {store,doc} from '../src/render.mjs';
import {sitemap} from '../src/share.mjs';
import defaults from '../src/store.json';
import {SVG,CITY,BD} from './data.mjs';
import {admin} from './admin.js';
import {now,json,fail,readJson,sameSite,tooMany,who,SETTINGS} from './lib.js';

// the test site (wrangler.staging.jsonc) stays out of Google
export default {async fetch(req,env){const r=await handle(req,env);if(!env.TEST_SITE)return r;const h=new Headers(r.headers);h.set('x-robots-tag','noindex, nofollow');return new Response(r.body,{status:r.status,headers:h})}};
async function handle(req,env){
  const url=new URL(req.url),p=url.pathname;
  try{
    if(p==='/admin'||p.startsWith('/admin/'))return await admin(req,env,url);
    if(p==='/api/orders')return req.method==='POST'?await saveOrder(req,env,url):fail(405,'method');
    if(p==='/sitemap.xml'){const d=await loadStore(env);return new Response(sitemap(d.business,pagesFor(d).S.pages),{headers:{'content-type':'application/xml; charset=utf-8','cache-control':'public, max-age=3600'}})}
    if(p.startsWith('/photo/'))return await photo(env,p.slice(7));
    if(req.method==='GET'||req.method==='HEAD'){const r=await page(env,url);if(r)return r}
  }catch(e){
    console.error(p.startsWith('/admin')?'admin':p.startsWith('/api')?'order':'page',e.message); // never log what customers typed
    if(p.startsWith('/admin')||p.startsWith('/api'))return fail(500,'server');
  }
  return env.ASSETS.fetch(req); // files, and the ready-made pages if the database cannot be reached
}

/* ---------- shop ---------- */
export async function loadStore(env){
  const [ps,ss,st]=await env.DB.batch([env.DB.prepare('SELECT * FROM products ORDER BY sort, id'),env.DB.prepare('SELECT * FROM sizes ORDER BY ml'),env.DB.prepare('SELECT data FROM settings WHERE id = 1')]);
  const s={...SETTINGS,...JSON.parse(st.results[0].data)};
  const products=ps.results.map(p=>{const sizes=ss.results.filter(x=>x.product_id===p.id).map(x=>({ml:x.ml,price:x.price,...(x.stock===0?{out:true}:{})}));
    return {id:p.id,name:p.name,nameBn:p.name_bn,type:p.type,cats:JSON.parse(p.cats),popular:!!p.popular,photo:p.photo==='original'?true:p.photo||false,gallery:JSON.parse(p.gallery),search:p.search,en:p.en,bn:p.bn,sizes,...(p.out||sizes.every(x=>x.out)?{out:true}:{})}}).filter(p=>p.sizes.length);
  const business={...defaults.business,whatsapp:s.whatsapp,deliveryInsideDhaka:s.shipIn,deliveryOutsideDhaka:s.shipOut,freeOn:s.freeOn,freeDeliveryFrom:s.freeFrom,giftOn:s.giftOn,giftBox:s.giftPrice};
  return {business,products,payments:s.payments,stock:ss.results};
}
// building the pages is the slow part, so they are kept until a product, price, stock or setting changes
let kept={};
function pagesFor(d){const k=JSON.stringify(d);if(k!==kept.k)kept={k,S:store(d,SVG),site:{}};return kept}
async function page(env,url){
  let p=url.pathname;
  if(p.endsWith('.html'))return Response.redirect(url.origin+p.slice(0,-5).replace(/(^|\/)index$/,'$1')+url.search,307);
  if(p==='/bn')return Response.redirect(url.origin+'/bn/'+url.search,307);
  const m=p.match(/^\/(bn\/)?([a-z0-9-]*)$/);if(!m)return;
  const lang=m[1]?'bn':'en',pg=m[2]||'index';
  const K=pagesFor(await loadStore(env)),S=K.S;
  if(!S.pages.includes(pg)&&!pg.startsWith('product-'))return;
  const ok=S.pages.includes(pg)&&pg!=='404';
  return new Response(doc(K.site[lang]??=S.site(lang,false),lang,ok?pg:'404',lang==='en'?'assets/':'../assets/'),{status:ok?200:404,headers:{'content-type':'text/html; charset=utf-8','cache-control':'public, max-age=0, must-revalidate','x-content-type-options':'nosniff','x-frame-options':'DENY','referrer-policy':'strict-origin-when-cross-origin','content-security-policy':"base-uri 'self'; object-src 'none'; frame-ancestors 'none'"}});
}
async function photo(env,id){
  const r=/^[a-f0-9-]{36}$/.test(id)&&await env.DB.prepare('SELECT type, data FROM photos WHERE id = ?').bind(id).first();
  if(!r)return new Response('Not found',{status:404});
  return new Response(new Uint8Array(r.data),{headers:{'content-type':r.type,'cache-control':'public, max-age=31536000, immutable','x-content-type-options':'nosniff','content-security-policy':"default-src 'none'"}});
}

/* ---------- saving an order ---------- */
const str=(v,max)=>typeof v==='string'?v.normalize('NFC').replace(/[\u0000-\u0009\u000b-\u001f\u007f\u200e\u200f\u202a-\u202e\u2066-\u2069]/g,' ').trim().slice(0,max):'';
const line=(v,max)=>str(v,max).replace(/\s+/g,' ');
export const phone=v=>{const d=String(v||'').replace(/[০-৯]/g,c=>'০১২৩৪৫৬৭৮৯'.indexOf(c)).replace(/[\s().+-]/g,'').replace(/^(00)?88(?=01)/,'');return /^01[3-9]\d{8}$/.test(d)?d:''};
async function saveOrder(req,env,url){
  if(!sameSite(req,url))return fail(403,'site');
  const b=await readJson(req,12000);if(!b||typeof b!=='object')return fail(400,'invalid');
  if(b.website)return fail(400,'invalid'); // hidden box that only robots fill in
  const key=String(b.key||'');if(!/^[a-f0-9-]{36}$/.test(key))return fail(400,'invalid');
  const old=await saved(env,key);if(old)return json(old); // the same order sent twice is saved once
  const f={name:line(b.name,80),phone:phone(b.phone),email:line(b.email,120),addr:str(b.addr,200),notes:str(b.notes,200),sender:line(b.sender,80),trx:line(b.trx,80)};
  if(f.name.length<2||!f.phone||f.addr.length<5||b.agree!==true||f.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email))return fail(400,'invalid');
  // place: the zone follows from the district and thana, not from what the browser says
  const div=BD.find(x=>x.n===b.div),dist=div?.d.find(x=>x.n===b.dist);if(!dist)return fail(400,'invalid');
  const city=dist.n==='Dhaka'&&CITY.some(x=>x[0]===b.thana),upa=dist.u.some(x=>x[0]===b.thana);
  if(!city&&!upa&&(b.thana||dist.n==='Dhaka'))return fail(400,'invalid'); // in Dhaka district the thana decides the charge
  const zone=city?'in':'out';if(zone!==b.zone)return fail(400,'invalid');
  const S=await loadStore(env),B=S.business;
  if(b.pay!=='cod'&&(!S.payments[b.pay]||!S.payments[b.pay].on||f.sender.length<3||f.trx.length<4))return fail(400,'invalid');
  if(b.pay==='cod')f.sender=f.trx='';
  // prices, delivery and total come only from the database
  if(!Array.isArray(b.items)||!b.items.length||b.items.length>30)return fail(400,'invalid');
  const items=[];let goods=0,gifts=0,priced=1;const need={};
  for(const x of b.items){
    const p=S.products.find(p=>p.id===x?.id),s=p?.sizes.find(s=>s.ml===x.s),q=x?.q;
    if(!Number.isInteger(q)||q<1||q>99)return fail(400,'invalid');
    if(!s)return fail(409,'gone');
    const gift=!!x.g&&B.giftOn,k=p.id+' '+s.ml;need[k]=(need[k]||0)+q;
    const left=S.stock.find(y=>y.product_id===p.id&&y.ml===s.ml).stock;
    if(p.out||left!=null&&need[k]>left)return fail(409,'stock',{id:p.id,name:p.name,nameBn:p.nameBn,ml:s.ml});
    if(s.price==null)priced=0;else goods+=s.price*q;if(gift)gifts+=B.giftBox*q;
    items.push({id:p.id,name:p.name,nameBn:p.nameBn,ml:s.ml,price:s.price,q,gift});
  }
  const charge=zone==='in'?B.deliveryInsideDhaka:B.deliveryOutsideDhaka,from=B.freeOn?B.freeDeliveryFrom:null,ship=from!=null&&goods+gifts>=from?0:charge,total=goods+gifts+ship;
  if(b.total!==total)return fail(409,'changed'); // the customer must see the new amount before ordering
  if(await tooMany(env,'order '+await who(req),20,3600)||(await env.DB.prepare('SELECT COUNT(*) n FROM orders WHERE phone = ? AND created_at > ?').bind(f.phone,now()-3600).first()).n>=5)return fail(429,'limit');
  const id='(SELECT id FROM orders WHERE key = ?1)',D=env.DB;
  try{await D.batch([
    D.prepare('INSERT INTO orders (key, created_at, name, phone, email, zone, division, district, thana, address, notes, lang, pay, sender, trx, goods, gifts, ship, total, priced, zone_charge, free_from) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)')
      .bind(key,now(),f.name,f.phone,f.email,zone,div.n,dist.n,city||upa?b.thana:'',f.addr,f.notes,b.lang==='bn'?'bn':'en',b.pay,f.sender,f.trx,goods,gifts,ship,total,priced,charge,from),
    ...items.map(x=>D.prepare(`INSERT INTO order_items (order_id, product_id, name, name_bn, ml, price, qty, gift) VALUES (${id},?2,?3,?4,?5,?6,?7,?8)`).bind(key,x.id,x.name,x.nameBn,x.ml,x.price,x.q,x.gift?1:0)),
    D.prepare(`INSERT INTO order_history (order_id, at, event) VALUES (${id},?2,'pending')`).bind(key,now())])}
  catch(e){const twin=await saved(env,key);if(twin)return json(twin);throw e} // two taps at the same moment
  return json(await saved(env,key),201);
}
async function saved(env,key){
  const o=await env.DB.prepare('SELECT id, goods, gifts, ship, total, priced FROM orders WHERE key = ?').bind(key).first();if(!o)return;
  const {results}=await env.DB.prepare('SELECT product_id id, name, name_bn nameBn, ml s, price p, qty q, gift g FROM order_items WHERE order_id = ? ORDER BY id').bind(o.id).all();
  return {order:{...o,id:'KH-'+o.id,items:results}};
}
