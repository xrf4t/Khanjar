// Admin panel. Everything except the login page needs a valid session, checked here on the server.
import {now,json,fail,readBytes,readJson,sameSite,b64,unb64,sha,who,tooMany,SETTINGS} from './lib.js';
const COOKIE='__Host-khanjar_admin',HOURS=12,DAY=86400,DHAKA=21600;
const SAFE={'content-security-policy':"default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' blob:; font-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",'x-frame-options':'DENY','referrer-policy':'no-referrer','x-content-type-options':'nosniff','x-robots-tag':'noindex, nofollow','cache-control':'no-store'};
const cookie=(v,age)=>`${COOKIE}=${v}; Path=/; Max-Age=${age}; HttpOnly; Secure; SameSite=Strict`;
const shell=view=>new Response(`<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Khanjar admin</title><meta name="robots" content="noindex"><link rel="icon" href="/assets/img/icon.svg" type="image/svg+xml"><link rel="stylesheet" href="/assets/css/admin.css"></head><body data-view="${view}"><div id="app"></div><script src="/assets/js/admin.js"></script></body></html>`,{headers:{'content-type':'text/html; charset=utf-8',...SAFE}});

// Both are Worker secrets, never in the code. ADMIN_LOGIN_ID is the login ID (a mobile number or a name).
// ADMIN_PASSWORD_HASH looks like pbkdf2.<rounds>.<salt>.<hash>. The password itself is stored nowhere.
const loginId=v=>String(v||'').replace(/[০-৯]/g,c=>'০১২৩৪৫৬৭৮৯'.indexOf(c)).replace(/[\s-]/g,'').replace(/^\+?88(?=01\d{9}$)/,'').toLowerCase();
// changing the ID or the password ends every open session
const version=env=>sha(loginId(env.ADMIN_LOGIN_ID)+' '+env.ADMIN_PASSWORD_HASH.trim());
const parts=env=>{const m=/^pbkdf2\.(\d{4,6})\.([\w-]{16,})\.([\w-]{43})$/.exec((env.ADMIN_PASSWORD_HASH||'').trim());return m&&loginId(env.ADMIN_LOGIN_ID)&&{rounds:+m[1],salt:unb64(m[2]),hash:m[3]}};
async function correct(env,password){const h=parts(env),k=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveBits']);
  const a=new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:h.salt,iterations:h.rounds},k,256)),b=unb64(h.hash);let d=a.length^b.length;for(let i=0;i<a.length;i++)d|=a[i]^b[i];return d===0}
const token=req=>(req.headers.get('cookie')||'').split(/;\s*/).find(c=>c.startsWith(COOKIE+'='))?.slice(COOKIE.length+1)||'';
async function session(req,env){const t=token(req);if(!/^[\w-]{43}$/.test(t)||!parts(env))return false;
  return !!await env.DB.prepare('SELECT 1 FROM sessions WHERE token = ? AND expires > ? AND pass = ?').bind(await sha(t),now(),await version(env)).first()}

export async function admin(req,env,url){
  const p=url.pathname,m=req.method;
  if(p==='/admin/')return Response.redirect(url.origin+'/admin',307);
  if(!p.startsWith('/admin/api/')){if(p!=='/admin')return Response.redirect(url.origin+'/admin',302);return shell(!parts(env)?'setup':await session(req,env)?'app':'login')}
  const path=p.slice(11);
  if(m!=='GET'&&!sameSite(req,url))return fail(403,'site');
  if(path==='login'&&m==='POST'){
    if(!parts(env))return fail(503,'setup');
    // no lockout on the test site, so wrong tries there can be repeated at once; the live site (no TEST_SITE) keeps it
    if(!env.TEST_SITE&&await tooMany(env,'login '+await who(req),10,900))return fail(429,'limit');
    const b=await readJson(req,2000);if(typeof b?.password!=='string'||typeof b.id!=='string'||b.password.length>200||b.id.length>100)return fail(401,'password');
    const right=await correct(env,b.password),known=await sha(loginId(b.id))===await sha(loginId(env.ADMIN_LOGIN_ID));if(!right||!known)return fail(401,'password'); // never says which one was wrong
    const t=b64(crypto.getRandomValues(new Uint8Array(32)));
    await env.DB.batch([env.DB.prepare('DELETE FROM sessions WHERE expires < ?').bind(now()),env.DB.prepare('DELETE FROM attempts WHERE who = ?').bind('login '+await who(req)),env.DB.prepare('INSERT INTO sessions (token, expires, pass) VALUES (?,?,?)').bind(await sha(t),now()+HOURS*3600,await version(env))]);
    return json({ok:true},200,{'set-cookie':cookie(t,HOURS*3600)})}
  if(!await session(req,env))return fail(401,'login');
  if(path==='logout'&&m==='POST'){await env.DB.prepare('DELETE FROM sessions WHERE token = ?').bind(await sha(token(req))).run();return json({ok:true},200,{'set-cookie':cookie('',0)})}
  const [a,id,act]=path.split('/'),route=`${m} ${a}${id?'/:id':''}${act?'/'+act:''}`,f=ROUTES[route];
  return f?f({env,req,url,id,D:env.DB}):fail(404,'route');
}

/* ---------- orders ---------- */
const STATUS=['pending','confirmed','shipped','delivered','cancelled'],TAKES=['confirmed','shipped','delivered'];
const day=(s,add=0)=>/^\d{4}-\d\d-\d\d$/.test(s||'')&&!isNaN(Date.parse(s))?Date.parse(s+'T00:00:00+06:00')/1000+add:null;
function where(q){const w=[],v=[],add=(s,x)=>{w.push(s);v.push(x)};
  if(STATUS.includes(q.get('status')))add('status = ?',q.get('status'));if(['in','out'].includes(q.get('zone')))add('zone = ?',q.get('zone'));if(/^[a-z]{2,8}$/.test(q.get('pay')||''))add('pay = ?',q.get('pay'));
  if(day(q.get('from'))!=null)add('created_at >= ?',day(q.get('from')));if(day(q.get('to'))!=null)add('created_at < ?',day(q.get('to'),DAY));
  const s=(q.get('q')||'').trim().toLowerCase().slice(0,80).replace(/^\+?88(?=01)/,'');if(s)add("instr(lower('kh-' || id || ' ' || name || ' ' || phone || ' ' || district || ' ' || thana || ' ' || address || ' ' || trx || ' ' || sender || ' ' || courier), ?) > 0",s);
  return {w:w.length?'WHERE '+w.join(' AND '):'',v}}
// searches come in the request body, so customers' names and numbers never end up in web addresses or logs
const filters=async req=>new URLSearchParams(await readJson(req,2000)||{});
const withItems=async(D,rows)=>{if(!rows.length)return rows;const its=[];for(let i=0;i<rows.length;i+=90){const ids=rows.slice(i,i+90).map(r=>r.id);its.push(...(await D.prepare(`SELECT * FROM order_items WHERE order_id IN (${ids.map(()=>'?')}) ORDER BY id`).bind(...ids).all()).results)}
  const by={};for(const x of its)(by[x.order_id]??=[]).push(x);return rows.map(({key,...r})=>({...r,items:by[r.id]||[]}))};
const num=id=>/^\d{1,9}$/.test(id)?+id:-1;
async function one({D,id}){const n=num(id),o=(await withItems(D,(await D.prepare('SELECT * FROM orders WHERE id = ?').bind(n).all()).results))[0];if(!o)return fail(404,'order');
  const [h,t]=await D.batch([D.prepare('SELECT at, event FROM order_history WHERE order_id = ? ORDER BY id').bind(n),D.prepare("SELECT id FROM orders WHERE trx = ? AND trx <> '' AND id <> ? LIMIT 5").bind(o.trx,n)]);
  return json({order:{...o,history:h.results,sameTrx:t.results.map(x=>x.id)}})}
async function setStatus(c){const {D,req,id}=c,b=await readJson(req,1000),n=num(id);if(!STATUS.includes(b?.status)||!STATUS.includes(b.from))return fail(400,'invalid');
  if(b.status===b.from)return one(c);
  const take=TAKES.includes(b.status)?1:0,ok='EXISTS (SELECT 1 FROM orders WHERE id = ?1 AND status = ?2 AND stock_taken = ?3)',v=[n,b.from,take?0:1];
  const sum='(SELECT SUM(qty) FROM order_items WHERE order_id = ?1 AND taken = 1 AND product_id = sizes.product_id AND ml = sizes.ml)',mine='(product_id, ml) IN (SELECT product_id, ml FROM order_items WHERE order_id = ?1 AND taken = 1)';
  // one transaction: if a size has too few bottles, nothing changes
  const work=take?[D.prepare(`UPDATE order_items SET taken = 1 WHERE order_id = ?1 AND ${ok} AND EXISTS (SELECT 1 FROM sizes s WHERE s.product_id = order_items.product_id AND s.ml = order_items.ml AND s.stock IS NOT NULL)`).bind(...v),D.prepare(`UPDATE sizes SET stock = stock - ${sum} WHERE ${mine} AND ${ok}`).bind(...v)]
    :[D.prepare(`UPDATE sizes SET stock = stock + ${sum} WHERE stock IS NOT NULL AND ${mine} AND ${ok}`).bind(...v),D.prepare(`UPDATE order_items SET taken = 0 WHERE order_id = ?1 AND ${ok}`).bind(...v)];
  let r;try{r=await D.batch([...work,D.prepare('INSERT INTO order_history (order_id, at, event) SELECT id, ?3, ?4 FROM orders WHERE id = ?1 AND status = ?2').bind(n,b.from,now(),b.status),D.prepare('UPDATE orders SET status = ?3, stock_taken = ?4 WHERE id = ?1 AND status = ?2').bind(n,b.from,b.status,take)])}
  catch(e){if(!/CHECK/i.test(e.message))throw e;
    const s=await D.prepare('SELECT i.name, i.name_bn nameBn, i.ml, SUM(i.qty) need, s.stock FROM order_items i JOIN sizes s ON s.product_id = i.product_id AND s.ml = i.ml WHERE i.order_id = ? GROUP BY i.product_id, i.ml HAVING need > s.stock').bind(n).first();return fail(409,'stock',s||{})}
  return r[3].meta.changes?one(c):fail(409,'moved')}
async function note(c){const b=await readJson(c.req,4000);if(typeof b?.courier!=='string'||typeof b.note!=='string')return fail(400,'invalid');
  await c.D.prepare('UPDATE orders SET courier = ?, admin_note = ? WHERE id = ?').bind(b.courier.trim().slice(0,80),b.note.trim().slice(0,500),num(c.id)).run();return one(c)}
async function price(c){const {D}=c,b=await readJson(c.req,500),n=num(c.id);if(!Number.isInteger(b?.price)||b.price<0||b.price>1000000||!Number.isInteger(b.item))return fail(400,'invalid');
  const g='(SELECT COALESCE(SUM(price * qty), 0) FROM order_items WHERE order_id = ?1)';
  await D.batch([D.prepare('UPDATE order_items SET price = ?3 WHERE id = ?2 AND order_id = ?1 AND price IS NULL').bind(n,b.item,b.price),
    D.prepare(`UPDATE orders SET goods = ${g}, ship = CASE WHEN free_from IS NOT NULL AND ${g} + gifts >= free_from THEN 0 ELSE zone_charge END, priced = NOT EXISTS (SELECT 1 FROM order_items WHERE order_id = ?1 AND price IS NULL) WHERE id = ?1`).bind(n),
    D.prepare('UPDATE orders SET total = goods + gifts + ship WHERE id = ?1').bind(n)]);return one(c)}
async function erase(c){await c.D.batch([c.D.prepare("UPDATE orders SET name = '(erased)', phone = '', email = '', address = '', thana = '', notes = '', sender = '', trx = '', admin_note = '' WHERE id = ? AND status IN ('delivered','cancelled')").bind(num(c.id))]);return one(c)}
const local=t=>new Date((t+DHAKA)*1000).toISOString().slice(0,16).replace('T',' ');
// text starting with = + - @ would run as a formula in a spreadsheet, so it gets a ' in front
export const cell=v=>{let s=String(v??'');if(/^[\s]*[=+\-@\t\r＝＋－＠]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'};
async function csv({D,req}){const q=await filters(req);const {w,v}=where(q),rows=await withItems(D,(await D.prepare(`SELECT * FROM orders ${w} ORDER BY id DESC LIMIT 5000`).bind(...v).all()).results);
  const head=['Order ID','Date (Dhaka)','Status','Customer name','Phone','Email','Delivery zone','Division','District','Thana','Full address','Items','Bottles','Subtotal','Gift boxes','Delivery','Total','Payment method','Sender','Transaction ID','Customer note','Courier ID','Admin note'];
  const cap=s=>s[0].toUpperCase()+s.slice(1),PAY={cod:'Cash on Delivery',bkash:'bKash',bank:'Bank Transfer'};
  const out=[head,...rows.map(o=>['KH-'+o.id,local(o.created_at),cap(o.status),o.name,o.phone&&o.phone.slice(0,5)+'-'+o.phone.slice(5),o.email,o.zone==='in'?'Inside Dhaka City':'Outside Dhaka',o.division,o.district,o.thana,o.address,o.items.map(i=>`${i.name} ${i.ml} ml x ${i.qty}${i.gift?' + gift box':''}${i.price==null?' (price not set)':''}`).join('; '),o.items.reduce((a,i)=>a+i.qty,0),o.goods,o.gifts,o.ship,o.total,PAY[o.pay]||cap(o.pay),o.sender,o.trx,o.notes,o.courier,o.admin_note])];
  return new Response('\ufeff'+out.map(r=>r.map(cell).join(',')).join('\r\n')+'\r\n',{headers:{'content-type':'text/csv; charset=utf-8','content-disposition':`attachment; filename="khanjar-orders-${local(now()).slice(0,10)}.csv"`,'cache-control':'no-store','x-content-type-options':'nosniff'}})}

/* ---------- dashboard ---------- */
async function dashboard({D}){
  const t=now()+DHAKA,today=t-t%DAY-DHAKA,d=new Date(t*1000),y=d.getUTCFullYear(),mo=d.getUTCMonth(),first=Date.UTC(y,mo-11,1)/1000-DHAKA,month=Date.UTC(y,mo,1)/1000-DHAKA;
  const st=JSON.parse((await D.prepare('SELECT data FROM settings WHERE id = 1').first()).data),low=st.lowStock??SETTINGS.lowStock;
  const [k,ms,by,stock,recent]=await D.batch([
    D.prepare("SELECT COALESCE(SUM(created_at >= ?1), 0) today, COALESCE(SUM(created_at >= ?2), 0) month, COALESCE(SUM(CASE WHEN status = 'delivered' THEN total END), 0) sales, COALESCE(SUM(CASE WHEN status = 'delivered' AND created_at >= ?2 THEN total END), 0) monthSales, COALESCE(SUM(status IN ('pending','confirmed','shipped')), 0) waiting FROM orders").bind(today,month),
    D.prepare("SELECT strftime('%Y-%m', created_at + 21600, 'unixepoch') m, COUNT(*) n FROM orders WHERE created_at >= ? GROUP BY m").bind(first),
    D.prepare('SELECT status, COUNT(*) n FROM orders GROUP BY status'),
    D.prepare('SELECT p.id, p.name, p.name_bn nameBn, s.ml, s.stock FROM sizes s JOIN products p ON p.id = s.product_id WHERE s.stock <= ? ORDER BY s.stock, p.sort').bind(low),
    D.prepare('SELECT id, created_at, name, total, priced, status FROM orders ORDER BY id DESC LIMIT 6')]);
  const months=Array.from({length:12},(_,i)=>{const m=new Date(Date.UTC(y,mo-11+i,1)).toISOString().slice(0,7);return {m,n:ms.results.find(x=>x.m===m)?.n||0}});
  return json({...k.results[0],months,status:Object.fromEntries(by.results.map(x=>[x.status,x.n])),low:stock.results,recent:recent.results,uncounted:(await D.prepare('SELECT COUNT(*) n FROM sizes WHERE stock IS NULL AND price IS NOT NULL').first()).n})}
async function orders({D,req}){const q=await filters(req);const {w,v}=where(q),page=Math.max(1,Math.min(9999,+q.get('page')||1)),[n,r]=await D.batch([D.prepare(`SELECT COUNT(*) n FROM orders ${w}`).bind(...v),D.prepare(`SELECT * FROM orders ${w} ORDER BY id DESC LIMIT 25 OFFSET ${(page-1)*25|0}`).bind(...v)]);
  return json({count:n.results[0].n,page,orders:await withItems(D,r.results)})}

/* ---------- products ---------- */
async function products({D}){const [p,s]=await D.batch([D.prepare('SELECT * FROM products ORDER BY sort, id'),D.prepare('SELECT * FROM sizes ORDER BY ml')]);
  return json({products:p.results.map(x=>({...x,cats:JSON.parse(x.cats),gallery:JSON.parse(x.gallery),sizes:s.results.filter(z=>z.product_id===x.id).map(({ml,price,stock})=>({ml,price,stock}))}))})}
const int=(v,max)=>v===null||Number.isInteger(v)&&v>=0&&v<=max;
// photos that no product uses any more, once they are an hour old
const UNUSED="DELETE FROM photos WHERE created_at < ? AND '/photo/' || id NOT IN (SELECT photo FROM products UNION SELECT j.value FROM products p, json_each(p.gallery) j)";
async function saveProduct({D,req,id}){const b=await readJson(req,20000),s=(v,n)=>typeof v==='string'?v.trim().slice(0,n):'';if(!b)return fail(400,'invalid');
  const p={name:s(b.name,80),bn:s(b.name_bn,80),en:s(b.en,1500),tbn:s(b.bn,1500)},cats=['perfumes','arabian','attars','inspired'].filter(c=>Array.isArray(b.cats)&&b.cats.includes(c));
  if(p.name.length<2)return fail(400,'name');if(!['perfume','attar'].includes(b.type)||!cats.length)return fail(400,'invalid');
  const z=b.sizes;if(!Array.isArray(z)||!z.length||z.length>8||new Set(z.map(x=>x?.ml)).size!==z.length||z.some(x=>!Number.isInteger(x?.ml)||x.ml<1||x.ml>1000||!int(x.price,1000000)||!int(x.stock,100000)))return fail(400,'sizes');
  const old=id&&await D.prepare('SELECT photo, gallery FROM products WHERE id = ?').bind(id).first();if(id&&!old)return fail(404,'product');
  const stored=async x=>/^\/photo\/[a-f0-9-]{36}$/.test(x)&&!!await D.prepare('SELECT 1 FROM photos WHERE id = ?').bind(x.slice(7)).first();
  const photo=b.photo==='original'&&old?.photo==='original'||b.photo===''||await stored(b.photo)?b.photo:null;if(photo===null)return fail(400,'photo');
  // more photos: the ones the product already has, or newly uploaded ones
  const had=old?JSON.parse(old.gallery):[],more=b.gallery===undefined?had:b.gallery;if(!Array.isArray(more)||more.length>6||new Set(more).size!==more.length)return fail(400,'photo');
  for(const x of more)if(typeof x!=='string'||!(x.startsWith('/photo/')?await stored(x):had.includes(x)))return fail(400,'photo');
  let pid=id;if(!pid){const base=p.name.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,50)||'product',have=new Set((await D.prepare('SELECT id FROM products').all()).results.map(x=>x.id));pid=base;for(let i=2;have.has(pid)||/^\d+$/.test(pid);i++)pid=`${base}-${i}`}
  const v=[pid,p.name,p.bn,b.type,JSON.stringify(cats),b.popular?1:0,photo,p.en,p.tbn,b.out?1:0,JSON.stringify(more)];
  const r=await D.batch([id?D.prepare('UPDATE products SET name=?2, name_bn=?3, type=?4, cats=?5, popular=?6, photo=?7, en=?8, bn=?9, out=?10, gallery=?11 WHERE id=?1').bind(...v):D.prepare('INSERT INTO products (id,name,name_bn,type,cats,popular,photo,en,bn,out,gallery,sort) SELECT ?1,?2,?3,?4,?5,?6,?7,?8,?9,?10,?11,COALESCE(MAX(sort),0)+1 FROM products').bind(...v),
    D.prepare(`DELETE FROM sizes WHERE product_id = ? AND ml NOT IN (${z.map(()=>'?')})`).bind(pid,...z.map(x=>x.ml)),
    // stock that was not changed in the form is left alone, because an order may have changed it in the meantime
    ...z.map(x=>D.prepare('INSERT INTO sizes (product_id, ml, price, stock) VALUES (?1,?2,?3,?4) ON CONFLICT (product_id, ml) DO UPDATE SET price = ?3, stock = CASE WHEN ?5 = 1 THEN stock ELSE ?4 END').bind(pid,x.ml,x.price,x.stock,x.same?1:0)),
    D.prepare(UNUSED).bind(now()-3600)]);
  return json({id:pid},id?200:201)}
async function delProduct({D,id}){const r=await D.batch([D.prepare('DELETE FROM sizes WHERE product_id = ?').bind(id),D.prepare('DELETE FROM products WHERE id = ?').bind(id),D.prepare(UNUSED).bind(now()-3600)]);return r[1].meta.changes?json({ok:true}):fail(404,'product')}
async function upload({D,req}){const b=await readBytes(req,1000000);if(!b)return fail(413,'big');
  const s=String.fromCharCode(...b.slice(0,12)),type=s.startsWith('\x89PNG\r\n\x1a\n')?'image/png':s.startsWith('\xff\xd8\xff')?'image/jpeg':s.startsWith('RIFF')&&s.slice(8)==='WEBP'?'image/webp':'';if(!type)return fail(415,'type');
  const id=crypto.randomUUID();await D.prepare('INSERT INTO photos (id, type, data, created_at) VALUES (?,?,?,?)').bind(id,type,b,now()).run();return json({photo:'/photo/'+id},201)}

/* ---------- settings ---------- */
const getSettings=async({D})=>json({settings:{...SETTINGS,...JSON.parse((await D.prepare('SELECT data FROM settings WHERE id = 1').first()).data)}});
async function putSettings(c){const b=await readJson(c.req,10000),n=(v,max=100000)=>Number.isInteger(v)&&v>=0&&v<=max;if(!b)return fail(400,'invalid');
  const w=/^\+?(?:88)?(01[3-9]\d{8})$/.exec(String(b.whatsapp||'').replace(/[\s-]/g,''));if(!w)return fail(400,'whatsapp');
  if(![b.shipIn,b.shipOut,b.freeFrom,b.giftPrice,b.lowStock].every(v=>n(v))||typeof b.freeOn!=='boolean'||typeof b.giftOn!=='boolean')return fail(400,'invalid');
  const t=v=>String(v??'').trim().slice(0,300),payments=Object.fromEntries(['bkash','nagad','rocket','bank'].map(k=>[k,{on:b.payments?.[k]?.on===true,en:t(b.payments?.[k]?.en),bn:t(b.payments?.[k]?.bn)}]));
  const s={whatsapp:`+880 ${w[1].slice(1,5)}-${w[1].slice(5)}`,shipIn:b.shipIn,shipOut:b.shipOut,freeOn:b.freeOn,freeFrom:b.freeFrom,giftOn:b.giftOn,giftPrice:b.giftPrice,lowStock:b.lowStock,payments};
  await c.D.prepare('UPDATE settings SET data = ? WHERE id = 1').bind(JSON.stringify(s)).run();return getSettings(c)}

const ROUTES={'GET dashboard':dashboard,'POST orders':orders,'POST orders.csv':csv,'GET orders/:id':one,'POST orders/:id/status':setStatus,'POST orders/:id/note':note,'POST orders/:id/price':price,'POST orders/:id/erase':erase,
  'GET products':products,'POST products':saveProduct,'PUT products/:id':saveProduct,'DELETE products/:id':delProduct,'POST photos':upload,'GET settings':getSettings,'PUT settings':putSettings};
