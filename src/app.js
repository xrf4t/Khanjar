// Shop behaviour: bottle line-up, filters, cart and WhatsApp messages.
(()=>{
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)],KEY='khanjar-cart-3',AREA='khanjar-area';
let K=window.KHANJAR,mem=[];const img=n=>window.KHANJAR_IMG?.[n]||K.a+'img/'+n;const T=()=>K.t;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=n=>new Intl.NumberFormat(K.lang==='bn'?'bn-BD':'en-US').format(n);
/* cart: [{id, s: size in ml, q: quantity, g: with gift box}] kept in this browser */
const unit=x=>(K.products[x.id].sizes[x.s].price||0)+(x.g?K.gift||0:0); // price of one bottle, gift box included; a price still to come counts as 0
const load=()=>{let c=mem;try{c=JSON.parse(localStorage.getItem(KEY))||mem}catch{}return Array.isArray(c)?c.map(x=>({...x,q:Math.min(99,Math.floor(+x?.q)||0),g:!!x?.g})).filter(x=>K.products[x.id]?.sizes[x.s]&&!K.products[x.id].sizes[x.s].out&&!K.products[x.id].out&&x.q>0).map(x=>K.gift==null?{...x,g:false}:x):[]};
const save=c=>{mem=c;try{localStorage.setItem(KEY,JSON.stringify(c))}catch{}badge();checkout()};
/* delivery area: 'in' or 'out' of Dhaka, '' until chosen */
let areaMem='';const area=()=>{let a=areaMem;try{a=localStorage.getItem(AREA)||a}catch{}return a==='in'||a==='out'?a:''};
const setArea=a=>{areaMem=a;try{localStorage.setItem(AREA,a)}catch{}};
const badge=()=>{const n=load().reduce((a,x)=>a+x.q,0);$$('.n').forEach(e=>{e.textContent=num(n);e.hidden=!n})};
const meta=s=>s.price==null?(s.ml==null?T().bothSoon:num(s.ml)+' '+T().ml+' · '+T().priceSoon):(s.ml==null?T().sizeSoon:num(s.ml)+' '+T().ml)+' · ৳'+num(s.price);
const put=(c,n)=>{const x=c.find(x=>x.id===n.id&&x.s===n.s&&!x.g===!n.g);x?x.q=Math.min(99,x.q+n.q):c.push(n);return c};
const photo=x=>{const p=K.products[x.id]?.photo;return p===true?img(x.id+'.webp'):p||''};
const add=(id,s,q,g)=>{save(put(load(),{id,s,q,g}));openCart()};

const dlg=document.createElement('dialog');dlg.className='drawer';document.body.append(dlg);
const note=document.createElement('dialog');note.className='note';document.body.append(note);
const X='<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>';
function drawCart(){
  const c=load(),t=T();let sum=0,priced=0;
  const rows=c.map((x,i)=>{const p=K.products[x.id],s=p.sizes[x.s];sum+=unit(x)*x.q;if(s.price!=null)priced++;
    return `<li><span class="th">${p.photo?`<img src="${photo(x)}" alt="">`:''}</span><div><a href="${p.href}">${esc(p.name)}</a><p>${meta(s)}</p><span class="qty"><button data-cq="${i},-1" aria-label="${t.less}">−</button><output>${num(x.q)}</output><button data-cq="${i},1" aria-label="${t.more}">+</button></span><button class="link" data-cq="${i},-99">${t.remove}</button>${K.gift==null?'':`<label class="gift"><input type="checkbox" data-cg="${i}"${x.g?' checked':''}><span>${t.gift} <b>${t.giftEach}</b></span></label>`}</div></li>`}).join('');
  const free=K.free!=null&&sum>=K.free,a=area(),ship=free?0:a?K.ship[a]:0;
  dlg.setAttribute('aria-label',t.cartH);
  dlg.innerHTML=`<div class="dh"><h2>${t.cartH}</h2><button class="sq ico" data-close aria-label="${t.close}">${X}</button></div>`+(c.length?`<ul>${rows}</ul><div class="sum">${free?'':`<fieldset class="area"><legend>${t.areaH}</legend>${['in','out'].map(k=>`<label><input type="radio" name="area" data-area="${k}"${a===k?' checked':''}><span>${t[k+'D']} <b>৳${num(K.ship[k])}</b></span></label>`).join('')}</fieldset>`}${ship?`<p class="ship"><span>${t.charge}</span><span>৳${num(ship)}</span></p>`:''}<p class="tot"><span>${t.total}</span><b>${priced?'৳'+num(sum+ship):t.totalSoon}</b></p>${priced&&priced<c.length?`<p class="muted">${t.totalSome}</p>`:''}${free?`<p class="free">${t.freeYes}</p>`:`<p class="muted">${a?'':t.plus} ${K.free!=null&&priced===c.length?t.freeMore.replace('{n}',num(K.free-sum)):''}</p>`}<a class="btn gold" id="checkout" href="${K.checkout}">${t.checkout}</a>${K.wa?`<a class="btn line" data-wa="cart" target="_blank" rel="noopener" href="https://wa.me/${K.wa}">${t.wa}</a>`:`<button class="btn line" data-wa="cart">${t.wa}</button>`}</div>`:`<div class="mt"><p>${t.empty}</p><a class="btn gold" href="${K.shop}">${t.go}</a></div>`);
}
const openCart=()=>{drawCart();if(!dlg.open)dlg.showModal()};
const text=(kind,b)=>{
  if(kind==='hi')return T().waHi;
  const box=b.closest('[data-product]'),items=kind==='back'?[]:kind==='cart'?load():[{id:b.dataset.id,s:size(box),q:qty(box),g:gift(box)}];
  if(kind==='back')return T().waBack+' '+K.products[b.dataset.id].name;
  let sum=0,all=true;const l=items.map(x=>{const p=K.products[x.id],s=p.sizes[x.s];sum+=unit(x)*x.q;if(s.price==null)all=false;return `- ${p.name}${s.ml!=null?` ${num(s.ml)} ${T().ml}`:''} × ${num(x.q)}${x.g?`, ${T().giftMsg}`:''}${s.price!=null?` = ৳${num(unit(x)*x.q)}`:` (${T().askPrice})`}`});
  const free=K.free!=null&&sum>=K.free,a=area(),ship=!free&&kind==='cart'&&a?K.ship[a]:0;
  const del=free?T().freeMsg:ship?`${T().charge} (${T()[a+'D']}): ৳${num(ship)}`:kind==='cart'?T().noArea:'';
  return T().waMsg+'\n'+l.join('\n')+(del?'\n'+del:'')+(all?`\n${T().total}: ৳${num(sum+ship)}`:'');
};
const size=box=>+($('input[type=radio]:checked',box)?.value??K.products[box.dataset.product].d),qty=box=>+($('[data-n]',box)?.dataset.n||1),gift=box=>!!$('[data-gift]',box)?.checked;
function whatsapp(kind,b){
  const m=text(kind,b);
  if(K.wa){b.href=`https://wa.me/${K.wa}?text=${encodeURIComponent(m)}`;return} // the link then opens by itself
  note.setAttribute('aria-label',T().waH);
  note.innerHTML=`<h2>${T().waH}</h2><p>${T().waP}</p><pre></pre><a class="mail" href="mailto:${K.email}?body=${encodeURIComponent(m)}">${K.email}</a><button class="btn gold" data-copy>${T().copy}</button><button class="btn line" data-close>${T().close}</button>`;
  $('pre',note).textContent=m;note.showModal();
}
/* ---------- checkout page ----------
   What the customer types stays in this browser tab (sessionStorage) until the order is placed. Then it is saved on the server
   (worker/index.js), and WhatsApp opens. If the server cannot be reached, the order goes through WhatsApp alone.
   bKash, Nagad, Rocket and bank transfer are paid by hand: the account details come from "payments" in store.json. */
const CO='khanjar-checkout',BD=window.KHANJAR_BD||[],CITY=window.KHANJAR_CITY||[],ARROW=' → ';
let fm={},tried=false,thanks=false;try{fm=JSON.parse(sessionStorage.getItem(CO))||{}}catch{}
const keep=()=>{try{sessionStorage.setItem(CO,JSON.stringify(fm))}catch{}};
const C=()=>K.t.co,say=x=>K.lang==='bn'?(x.b||x[1]):(x.n||x[0]);
const divn=()=>BD.find(x=>x.n===fm.div),dist=()=>divn()?.d.find(x=>x.n===fm.dist),cityArea=()=>CITY.find(x=>x[0]===fm.thana);
const thana=()=>(fm.dist==='Dhaka'&&cityArea())||dist()?.u.find(x=>x[0]===fm.thana);
/* zone, division, district and thana always agree. fm.auto = the zone was set by a dropdown, not by the customer */
function setZone(z){const was=area();setArea(z);fm.auto=false;
  if(z==='in'){if(fm.dist!=='Dhaka'||!cityArea())fm.thana='';fm.div=fm.dist='Dhaka'}
  else if(was==='in'){fm.div=fm.dist=fm.thana=''}
  keep()}
/* the zone can also change in the cart or in another tab: a place that does not fit it any more must be chosen again */
function fitPlace(){const a=area();if(!CITY.length)return;
  if(a==='in'&&(fm.div&&fm.div!=='Dhaka'||fm.dist&&fm.dist!=='Dhaka'||fm.thana&&!cityArea())){fm.div=fm.dist='Dhaka';fm.thana='';keep()}
  else if(a==='out'&&fm.dist==='Dhaka'&&cityArea()){fm.thana='';keep()}}
function setPlace(k,v){fm[k]=v;if(k==='div')fm.dist='';if(k!=='thana')fm.thana='';
  if(k==='thana'){if(fm.dist==='Dhaka'&&v){setArea(cityArea()?'in':'out');fm.auto=true}}
  else if(v&&v!=='Dhaka'){setArea('out');fm.auto=true}
  else if(v==='Dhaka'&&fm.auto){setArea('');fm.auto=false}
  keep()}
const phone=v=>{const d=(v||'').replace(/[০-৯]/g,c=>'০১২৩৪৫৬৭৮৯'.indexOf(c)).replace(/[\s().+-]/g,'').replace(/^(00)?88(?=01)/,'');return /^01[3-9]\d{8}$/.test(d)?d:''};
// name, size and price of one line: from the shop, or from the saved order
const info=x=>{const p=K.products[x.id],s=p?.sizes[x.s];return {name:x.name?(K.lang==='bn'&&x.nameBn||x.name):p.name,ml:x.s,price:x.name?x.p:s.price}};
function sums(){const v=fm.order;if(v)return {c:v.items,goods:v.goods,gifts:v.gifts,n:v.items.reduce((a,x)=>a+(x.g?x.q:0),0),all:!!v.priced,sum:v.goods+v.gifts,free:!v.ship,ship:v.ship,total:v.total};
  const c=load(),o={c,goods:0,gifts:0,n:0,all:true};
  for(const x of c){const p=K.products[x.id].sizes[x.s].price;if(p==null)o.all=false;else o.goods+=p*x.q;if(x.g){o.gifts+=K.gift*x.q;o.n+=x.q}}
  const a=area();o.sum=o.goods+o.gifts;o.free=K.free!=null&&o.sum>=K.free;o.ship=o.free?0:a?K.ship[a]:null;o.total=o.sum+(o.ship||0);return o}
const tk=n=>'৳'+num(n);
const lines=o=>{const t=C(),a=area();return [[t.sub,tk(o.goods)],...(o.gifts?[[`${t.giftL} (${num(o.n)})`,tk(o.gifts)]]:[]),[t.cost+(a?` (${T()[a+'D']})`:''),o.free?t.free:o.ship==null?t.pick:tk(o.ship)],[o.all?T().total:t.soFar,tk(o.total),1]]};
const table=o=>lines(o).map(([k,v,b])=>`<p class="${b?'tot':'ship'}"><span>${k}</span><b>${v}</b></p>`).join('')+(o.all?'':`<p class="muted">${T().totalSome}</p>`);
/* 'cod', or one of the ways to pay first */
const method=()=>K.pay[fm.pay]==null?'cod':fm.pay;
const paid=()=>{const t=C(),m=method();return [[t.pay,t[m]],...(m==='cod'?[]:[[t.sender,fm.sender],[t.trx,fm.trx]])]};
function errors(){const t=C(),e={};
  if(method()!=='cod'){if((fm.sender||'').trim().length<3)e.sender=t.eSender;if((fm.trx||'').trim().length<4)e.trx=t.eTrx}
  if((fm.name||'').trim().length<2)e.name=t.eName;
  if(!phone(fm.phone))e.phone=(fm.phone||'').trim()?t.ePhone2:t.ePhone;
  if((fm.email||'').trim()&&!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(fm.email.trim()))e.email=t.eEmail;
  if(!area())e.zone=t.eZone;if(!divn())e.div=t.eDiv;if(!dist())e.dist=t.eDist;
  if((fm.addr||'').trim().length<5)e.addr=t.eAddr;if(!fm.agree)e.agree=t.eAgree;return e}
const place=()=>[divn(),dist(),thana()].filter(Boolean).map(say).join(ARROW);
function order(){const t=C(),o=sums(),a=area();
  const items=o.c.map((x,i)=>{const p=info(x),s=p;return `${num(i+1)}. ${p.name}, ${num(s.ml)} ${T().ml} × ${num(x.q)}${s.price==null?` (${T().askPrice})`:` = ${tk(s.price*x.q)}`}${x.g?` (+ ${t.giftL})`:''}`});
  return [fm.order?t.waSaved.replace('{id}',fm.order.id):T().waMsg,...items,'',...lines(o).map(([k,v])=>`${k}: ${v}`),...paid().map(([k,v])=>`${k}: ${v.trim()}`),'',`${t.name}: ${fm.name.trim()}`,`${t.phone}: +88${phone(fm.phone)}`,...((fm.email||'').trim()?[`${t.email}: ${fm.email.trim()}`]:[]),`${t.zone}: ${T()[a+'D']}`,`${t.area}: ${place()}`,`${t.addr}: ${fm.addr.trim()}`,...((fm.notes||'').trim()?[`${t.notes}: ${fm.notes.trim()}`]:[])].join('\n')}
const waLink=()=>`https://wa.me/${K.wa}?text=${encodeURIComponent(order())}`;
const opts=(list,first,v)=>`<option value="">${first}</option>`+list.map(x=>{const id=x.n||x[0];return `<option value="${esc(id)}"${id===v?' selected':''}>${esc(say(x))}</option>`}).join('');
const thumb=x=>`<span class="th">${photo(x)?`<img src="${photo(x)}" alt="">`:`<small>${C().noPhoto}</small>`}</span>`;
const BIN='<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13M10 11v5M14 11v5"/></svg>';
function showErrors(){const r=$('[data-checkout]'),e=tried?errors():{};
  $$('[data-e]',r).forEach(p=>{const k=p.dataset.e;p.textContent=e[k]||'';p.hidden=!e[k];$$(`[data-f="${k}"]`,r).forEach(i=>i.setAttribute('aria-invalid',!!e[k]))});
  const n=Object.keys(e).length;$('[data-fix]',r).hidden=!n;return n}
/* what was placed: if the cart or the zone changes afterwards, the customer reviews the order again */
const made=()=>JSON.stringify([load(),area()]);
function checkout(){const r=$('[data-checkout]');if(!r)return;if(!fm.order)fitPlace();if(fm.order&&load().length){delete fm.order;fm.agree=false;fm.pay=fm.sender=fm.trx='';tried=false;keep()} // a new cart after a finished order
  const o=sums(),t=C(),f=$('form',r),done=$('[data-done]',r),sent=fm.order||fm.placed===made()&&o.c.length&&!Object.keys(errors()).length;
  f.hidden=!o.c.length||!!sent;$('[data-none]',r).hidden=!!o.c.length;$('[data-none] p',r).textContent=thanks?t.thanks:T().empty;done.hidden=!sent;$('h1',r).textContent=fm.order?t.savedH.replace('{id}',fm.order.id):sent?t.doneH:t.h;
  if(sent){done.innerHTML=`<div class="panel"><p class="lead">${fm.order?t.savedP:t.doneP}</p><a class="btn gold" target="_blank" rel="noopener" href="${esc(waLink())}">${t.open}</a><p class="muted">${t.doneHelp}</p><div class="acts"><button class="btn line" type="button" data-copy>${T().copy}</button>${fm.order?`<button class="btn line" type="button" data-finish>${T().go}</button>`:`<button class="btn line" type="button" data-edit>${t.edit}</button><button class="btn line" type="button" data-finish>${t.finish}</button>`}</div></div>
<div class="cols"><div class="panel"><h2>${t.review}</h2><ul class="rev">${o.c.map(x=>{const p=info(x),s=p;return `<li>${thumb(x)}<div><b>${esc(p.name)}</b><p>${num(s.ml)} ${T().ml} × ${num(x.q)}${x.g?` · ${T().giftMsg}`:''}</p></div><strong>${s.price==null?T().priceSoon:tk(s.price*x.q)}</strong></li>`}).join('')}</ul><div class="lines">${table(o)}</div></div>
<div class="panel"><h2>${t.ship}</h2><dl class="biz">${[[t.name,fm.name],[t.phone,'+88'+phone(fm.phone)],[t.email,fm.email],[t.zone,T()[area()+'D']],[t.area,place()],[t.addr,fm.addr],...paid(),[t.notes,fm.notes]].filter(x=>(x[1]||'').trim()).map(x=>`<div><dt>${x[0]}</dt><dd>${esc(x[1].trim())}</dd></div>`).join('')}</dl></div></div><details class="panel"><summary>${t.see}</summary><pre></pre></details>`;$('pre',done).textContent=order();return}
  if(!o.c.length)return;
  $('[data-review]',r).innerHTML=o.c.map((x,i)=>{const p=K.products[x.id],s=p.sizes[x.s];return `<li>${thumb(x)}<div><a href="${p.href}">${esc(p.name)}</a><p>${num(s.ml)} ${T().ml}${s.price==null?'':` · ${tk(s.price)}`}${x.g?` · ${T().giftMsg}`:''}</p><span class="qty"><button type="button" data-co="${i},-1"${x.q<2?' disabled':''} aria-label="${T().less}: ${esc(p.name)}">−</button><output>${num(x.q)}</output><button type="button" data-co="${i},1" aria-label="${T().more}: ${esc(p.name)}">+</button></span></div><div class="end"><strong>${s.price==null?T().priceSoon:tk(s.price*x.q)}</strong><button type="button" class="bin" data-co="${i},0" aria-label="${T().remove}: ${esc(p.name)}">${BIN}</button></div></li>`}).join('');
  for(const i of $$('[data-f]',r)){const k=i.dataset.f;if(k==='zone')i.checked=i.value===area();else if(k==='pay')i.checked=i.value===method();else if(k==='agree')i.checked=!!fm.agree;else if(i.tagName!=='SELECT'&&i.value!==(fm[k]||''))i.value=fm[k]||''}
  const sel=k=>$(`select[data-f=${k}]`,r),D=dist();
  sel('div').innerHTML=opts(BD,t.pDiv,fm.div);
  sel('dist').innerHTML=opts(divn()?.d||[],divn()?t.pDist:t.pDist0,fm.dist);sel('dist').disabled=!divn();
  const th=sel('thana');th.disabled=!D;const grp=(l,x)=>`<optgroup label="${l}">${x.map(y=>`<option value="${esc(y[0])}"${y[0]===fm.thana?' selected':''}>${esc(say(y))}</option>`).join('')}</optgroup>`;
  th.innerHTML=!D?opts([],t.pThana0):fm.dist!=='Dhaka'?opts(D.u,t.pThana,fm.thana):`<option value="">${t.pThana}</option>`+grp(T().inD,CITY)+(area()==='in'?'':grp(t.outCity,D.u));
  const m=method();$('[data-paybox]',r).hidden=m==='cod';
  if(m!=='cod')$('[data-payto]',r).innerHTML=`<dl><div><dt>${t.payTo} (${t[m]})</dt><dd>${esc(K.pay[m]||t.payNone)}</dd></div>${o.all&&o.ship!=null?`<div><dt>${t.payAmt}</dt><dd><b>${tk(o.total)}</b></dd></div>`:''}</dl>${o.all?o.ship==null?`<p class="muted">${t.payZone}</p>`:'':`<p class="muted">${t.payAsk}</p>`}`;
  const g=$('[data-allgift]',r),n=o.c.filter(x=>x.g).length;g.checked=n===o.c.length;g.indeterminate=n>0&&n<o.c.length;
  $('[data-sum]',r).innerHTML=table(o)+(o.free?`<p class="free">${T().freeYes}</p>`:o.all&&K.free!=null?`<p class="muted">${T().freeMore.replace('{n}',num(K.free-o.sum))}</p>`:'');
  $('[data-left]',r).textContent=t.left.replace('{n}',num((fm.notes||'').length)).replace('{m}',num($('textarea',r).maxLength));
  showErrors();const nt=$('[data-note]',r);nt.textContent=fm.note||'';nt.hidden=!fm.note}
/* sends the order to the server. {order} = saved, {error} = something must change first, null = the server cannot be reached */
async function sendOrder(){const o=sums(),b={items:o.c.map(x=>({id:x.id,s:+x.s,q:x.q,g:!!x.g})),total:o.total,name:fm.name,phone:fm.phone,email:fm.email||'',zone:area(),div:fm.div,dist:fm.dist,thana:fm.thana||'',addr:fm.addr,notes:fm.notes||'',pay:method(),sender:fm.sender||'',trx:fm.trx||'',agree:!!fm.agree,lang:K.lang,website:$('[data-hp]').value};
  if(!K.api||!location.protocol.startsWith('http'))return null;
  const sig=JSON.stringify(b);if(fm.sig!==sig||!fm.key){fm.sig=sig;fm.key=crypto.randomUUID?.()||'10000000-1000-4000-8000-100000000000'.replace(/[018]/g,c=>(+c^crypto.getRandomValues(new Uint8Array(1))[0]&15>>+c/4).toString(16));keep()}
  for(let i=0;i<2;i++)try{const c=new AbortController(),w=setTimeout(()=>c.abort(),12000),r=await fetch('/api/orders',{method:'POST',headers:{'content-type':'application/json','x-khanjar':'1'},body:JSON.stringify({...b,key:fm.key}),signal:c.signal}),j=await r.json();clearTimeout(w);if(r.status<500)return j}catch{}
  return null}
let busy=false;
async function placeOrder(){if(busy)return;tried=true;fm.note='';checkout();if(showErrors()){$('[data-checkout] [aria-invalid=true]').focus();return}
  const t=C(),b=$('[data-place]');busy=true;b.disabled=true;b.textContent=t.saving;const res=await sendOrder();busy=false;b.disabled=false;b.textContent=t.place;
  if(res?.order){fm.order=res.order;delete fm.sig;keep();save([])}
  else if(res?.error){const n=K.lang==='bn'&&res.nameBn||res.name;fm.note=res.error==='stock'?t.nStock.replace('{p}',`${n} ${num(res.ml)} ${T().ml}`):{changed:t.nChanged,gone:t.nChanged,limit:t.nLimit}[res.error]||t.nInvalid;keep();
    if(res.error==='changed'||res.error==='gone')return location.reload(); // shows the new prices, with the note
    checkout();$('[data-note]').scrollIntoView({block:'center'});return}
  else{fm.placed=made();keep()}
  const u=waLink();checkout();scrollTo(0,0);$('[data-checkout] h1').focus();
  const a=document.createElement('a');a.href=u;a.target='_blank';a.rel='noopener';document.body.append(a);a.click();a.remove()}
function coClick(b){const d=b.dataset,r=$('[data-checkout]');
  if(d.co){const[i,q]=d.co.split(',').map(Number),c=load();if(q)c[i].q=Math.max(1,Math.min(99,c[i].q+q));else c.splice(i,1);save(c);
    ($(`[data-co="${i},${q}"]:not(:disabled)`,r)||$(`[data-co="${i},1"]`,r)||$('[data-co]',r)||$('[data-none] a',r)).focus()}
  else if('place'in d)placeOrder();
  else if('edit'in d){fm.placed=false;keep();checkout();scrollTo(0,0);$('h1',r).focus()}
  else if('finish'in d){if(fm.order){fm={};keep();location.href=K.shop;return true}fm={};tried=false;thanks=true;keep();save([]);scrollTo(0,0);$('h1',r).focus()}
  else return false;return true}
function coInput(i){const k=i.dataset.f;if('hp'in i.dataset)return;fm.note='';
  if('allgift'in i.dataset){save(load().reduce((c,x)=>put(c,{...x,g:i.checked}),[]));return}
  if(k==='zone')setZone(i.value);else if(k==='pay'){fm.pay=i.value;fm.sender=fm.trx='';keep()}else if(i.tagName==='SELECT')setPlace(k,i.value);else{fm[k]=k==='agree'?i.checked:i.value;keep()}
  checkout()}

/* bottle line-up on the home page */
let at=3;
function lineup(){const L=$('[data-line]');if(!L)return;const b=$$('.b',L),n=b.length,h=Math.floor(n/2);at=(at%n+n)%n;
  b.forEach((e,i)=>{let d=((i-at)%n+n)%n;if(d>h)d-=n;const o=Math.abs(d);e.style.setProperty('--d',d);e.dataset.o=Math.min(o,3);e.tabIndex=o&&o<3?0:-1;e.toggleAttribute('aria-current',!o)});
  $$('[data-c]').forEach(e=>{e.hidden=+e.dataset.c!==at;if(!e.hidden){const p=$('.plus',L);p.dataset.add=e.dataset.id}});
}
const step=d=>{at+=d;lineup()};
/* shop filters */
let here=location.hash.slice(1); // current page in the one-file version
const sub=()=>{const h=window.KHANJAR_ALL?here:location.hash.slice(1);return window.KHANJAR_ALL?h.split('--')[1]||'':h};
let cat='all';
function filter(){const s=$('[data-shop]');if(!s)return;const q=$('input',s).value.trim().toLowerCase();let n=0;
  $$('.card',s).forEach(e=>{const ok=(cat==='all'||e.dataset.cats.split(' ').includes(cat))&&e.dataset.q.includes(q);e.hidden=!ok;n+=ok});
  $$('[data-cat]',s).forEach(b=>{const on=b.dataset.cat===cat,c=b.parentNode;b.setAttribute('aria-pressed',on);if(on)c.scrollLeft=b.offsetLeft-c.offsetLeft-16});
  $('[data-count]',s).textContent=n?(n===1?T().count1:T().count.replace('{n}',num(n))):'';$('.none',s).hidden=!!n;
}
function enter(){const s=$('[data-shop]'),k=sub();if(s){cat=$(`[data-cat="${CSS.escape(k||'all')}"]`,s)?k||'all':'all';filter();if(k==='search')$('input',s).focus()}lineup();badge();if(!s&&!$('[data-checkout]'))thanks=false;checkout()}
/* preview only: swap pages inside one file */
function route(){if(!window.KHANJAR_ALL)return enter();
  const id=here.split('--')[0]||'en-index',tp=$(`template[data-p="${CSS.escape(id)}"]`);if(!tp)return;
  if(document.body.dataset.p!==id){const l=id.slice(0,2);K=KHANJAR_ALL[l];document.documentElement.lang=l;$('#app').replaceChildren(tp.content.cloneNode(true),$(`template[data-f=${l}]`).content.cloneNode(true));$$('[data-img]').forEach(e=>{e.src=img(e.dataset.img)});document.title=tp.dataset.title;scrollTo(0,0);document.body.dataset.p=id}
  enter()}
const menu=o=>{const b=$('[data-menu]');if(b){b.setAttribute('aria-expanded',o);$('#nav').classList.toggle('open',o)}};

document.addEventListener('click',e=>{
  if(e.target===dlg||e.target===note)return e.target.close();
  if(!e.target.closest('.top'))menu(false);
  const b=e.target.closest('button,a');if(!b)return;const d=b.dataset;
  if(b.tagName==='A'){if(d.wa)return whatsapp(d.wa,b);if(b.lang&&$('[data-shop]')&&cat!=='all')b.setAttribute('href',b.getAttribute('href').split(/(?!^)#|--/)[0]+(window.KHANJAR_ALL?'--':'#')+cat);menu(false);if(dlg.open)dlg.close();const h=b.getAttribute('href');if(window.KHANJAR_ALL&&h[0]==='#'){e.preventDefault();here=h.slice(1);try{history.pushState(null,'',h)}catch{try{location.hash=h}catch{}}route()}return}
  if('copy'in d){const p=$('pre',b.closest('[data-done]')||note),ok=()=>{b.textContent=T().copied};const sel=()=>{const w=p.closest('details');if(w)w.open=true;const r=document.createRange();r.selectNodeContents(p);const s=getSelection();s.removeAllRanges();s.addRange(r)};navigator.clipboard?navigator.clipboard.writeText(p.textContent).then(ok,sel):sel()}
  else if(b.closest('[data-checkout]')&&coClick(b));
  else if('close'in d)b.closest('dialog').close();
  else if('cart'in d)openCart();
  else if('menu'in d)menu(b.getAttribute('aria-expanded')!=='true');
  else if(d.add){const x=b.closest('[data-product]');add(d.add,x?size(x):K.products[d.add].d,x?qty(x):1,!!x&&gift(x))}
  else if(d.wa)whatsapp(d.wa,b);
  else if(d.cq){const[i,q]=d.cq.split(',').map(Number),c=load(),f=$$('button',dlg).indexOf(b);c[i].q=Math.min(99,c[i].q+q);save(c.filter(x=>x.q>0));drawCart();($$('button',dlg)[f]||$('button',dlg)).focus()}
  else if(d.q){const o=$('[data-n]',b.parentNode);o.dataset.n=Math.max(1,Math.min(99,+o.dataset.n+ +d.q));o.textContent=num(o.dataset.n)}
  else if(d.i){at=+d.i;lineup()}
  else if(d.step)step(+d.step);
  else if(d.cat){cat=d.cat;filter()}
  else if('clear'in d){cat='all';$('[data-shop] input').value='';filter()}
});
document.addEventListener('input',e=>{if(e.target.closest('[data-checkout]'))return coInput(e.target);
  if(e.target.type==='search')filter();const ar=e.target.dataset.area;if(ar){setZone(ar);checkout();drawCart();$(`[data-area=${ar}]`,dlg).focus();return}
  const i=e.target.dataset.cg;if(i){const c=load(),x=c[i],g=!x.g,twin=c.findIndex(y=>y!==x&&y.id===x.id&&y.s===x.s&&!y.g===!g);if(twin<0)x.g=g;else{c[twin].q=Math.min(99,c[twin].q+x.q);c.splice(i,1)}save(c);drawCart();$$('[data-cg]',dlg)[Math.min(i,c.length-1)].focus()}
  if(e.target.type==='radio')$('[data-price]').innerHTML=e.target.dataset.meta});
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false);if(e.target.closest('[data-line]')&&/^Arrow(Left|Right)$/.test(e.key)){e.preventDefault();step(e.key==='ArrowLeft'?-1:1)}});
let x0=null;document.addEventListener('touchstart',e=>{x0=e.target.closest('[data-line]')?e.touches[0].clientX:null},{passive:true});
document.addEventListener('touchend',e=>{if(x0==null)return;const d=e.changedTouches[0].clientX-x0;if(Math.abs(d)>40)step(d<0?1:-1)});
const back=()=>{here=location.hash.slice(1);route()};addEventListener('hashchange',back);addEventListener('popstate',back);
const fresh=()=>{badge();checkout();if(dlg.open)drawCart()};addEventListener('storage',fresh);
// after Back or a reload the browser may bring back an older page or an earlier size choice
addEventListener('pageshow',()=>{const r=$('[data-product] input[type=radio]:checked');if(r)$('[data-price]').innerHTML=r.dataset.meta;fresh()});route();
})();
