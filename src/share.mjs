// What Google, Facebook and WhatsApp read: canonical links, share pictures, product data and the sitemap.
// The address comes from "url" in store.json, so a new domain is changed in that one place.
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const json=o=>JSON.stringify(o).replace(/</g,'\\u003c');
const link=(B,lang,pg)=>`${B.url}/${lang==='bn'?'bn/':''}${pg==='index'?'':pg}`;
const hidden=pg=>pg==='404'||pg==='checkout';
// one product's data; sizes whose price is not set yet are left out
function product(B,p,lang,name,desc,img){
  const url=link(B,lang,'product-'+p.id),offers=p.sizes.filter(s=>s.price!=null).map(s=>({'@type':'Offer',name:`${s.ml} ml`,url,price:s.price,priceCurrency:'BDT',availability:`https://schema.org/${p.out||s.out?'OutOfStock':'InStock'}`,itemCondition:'https://schema.org/NewCondition',seller:{'@type':'Organization',name:B.name}}));
  return {'@context':'https://schema.org','@type':'Product',name,description:desc,sku:p.id,url,...(img?{image:[img]}:{}),brand:{'@type':'Brand',name:'Khanjar'},...(offers.length?{offers:offers.length>1?offers:offers[0]}:{})};
}
export function share(B,P,lang,pg,title,desc,name){
  if(hidden(pg))return '<meta name="robots" content="noindex">';
  const p=P.find(p=>'product-'+p.id===pg),own=typeof p?.photo==='string'&&p.photo,at=B.url+'/assets/img/share/',url=link(B,lang,pg);
  const img=own?B.url+own:at+(p?.photo?p.id:'khanjar')+'.jpg';
  const data=p?product(B,p,lang,name(p),desc,p.photo&&img):pg==='index'?{'@context':'https://schema.org','@type':'OnlineStore',name:B.name,url:B.url+'/',logo:at+'logo.png',image:img,email:B.email,telephone:B.whatsapp,areaServed:'BD',address:{'@type':'PostalAddress',addressLocality:B.address,addressRegion:'Dhaka',addressCountry:'BD'},...([B.facebook,B.instagram].some(Boolean)?{sameAs:[B.facebook,B.instagram].filter(Boolean)}:{})}:null;
  const og={title,description:desc,type:'website',url,site_name:B.name,locale:lang==='bn'?'bn_BD':'en_GB',image:img,...(own?{}:{'image:width':1200,'image:height':630}),'image:alt':p?name(p):B.name};
  return `<link rel="canonical" href="${esc(url)}">${[['en','en'],['bn','bn'],['x-default','en']].map(([h,l])=>`<link rel="alternate" hreflang="${h}" href="${esc(link(B,l,pg))}">`).join('')}${Object.entries(og).map(([k,v])=>`<meta property="og:${k}" content="${esc(v)}">`).join('')}<meta name="twitter:card" content="summary_large_image">${data?`<script type="application/ld+json">${json(data)}</script>`:''}`;
}
export const sitemap=(B,pages)=>`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${pages.filter(pg=>!hidden(pg)).flatMap(pg=>['en','bn'].map(l=>`<url><loc>${esc(link(B,l,pg))}</loc>${['en','bn'].map(h=>`<xhtml:link rel="alternate" hreflang="${h}" href="${esc(link(B,h,pg))}"/>`).join('')}</url>`)).join('\n')}\n</urlset>\n`;
export const robots=B=>`User-agent: *\nAllow: /\n\nSitemap: ${B.url}/sitemap.xml\n`;
