// Makes migrations/0002_products.sql from store.json: the starting products and settings. Run once: node src/seed.mjs
import fs from 'node:fs';
const root=new URL('..',import.meta.url),d=JSON.parse(fs.readFileSync(new URL('src/store.json',root),'utf8')),B=d.business;
const q=v=>v==null?'NULL':typeof v==='number'?v:`'${String(v).replace(/'/g,"''")}'`,row=a=>`(${a.map(q).join(', ')})`;
const settings={whatsapp:B.whatsapp,shipIn:B.deliveryInsideDhaka,shipOut:B.deliveryOutsideDhaka,freeOn:true,freeFrom:B.freeDeliveryFrom,giftOn:true,giftPrice:B.giftBox,lowStock:5,payments:Object.fromEntries(Object.entries(d.payments).map(([k,v])=>[k,{on:true,...v}]))};
fs.writeFileSync(new URL('migrations/0002_products.sql',root),`-- Khanjar's 8 original products and current settings, from src/store.json. Stock starts as "not counted".
INSERT INTO products (id, name, name_bn, type, cats, popular, photo, gallery, search, en, bn, out, sort) VALUES
${d.products.map((p,i)=>row([p.id,p.name,p.nameBn||'',p.type,JSON.stringify(p.cats),p.popular?1:0,p.photo?'original':'',JSON.stringify(p.gallery||[]),p.search||'',p.en,p.bn,p.out?1:0,i+1])).join(',\n')};
INSERT INTO sizes (product_id, ml, price, stock) VALUES
${d.products.flatMap(p=>p.sizes.map(s=>row([p.id,s.ml,s.price,null]))).join(',\n')};
INSERT INTO settings (id, data) VALUES (1, ${q(JSON.stringify(settings))});
`);
