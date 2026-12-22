// Builds the whole website. Run: node src/build.mjs
import fs from 'node:fs'; import path from 'node:path'; import {fileURLToPath} from 'node:url';
import {store,esc,json,head,doc} from './render.mjs';import {sitemap,robots} from './share.mjs';
const src=path.dirname(fileURLToPath(import.meta.url)), root=path.join(src,'..'), out=path.join(root,'site'), prev=process.argv[2]; // optional folder for the one-page preview
const data=JSON.parse(fs.readFileSync(process.env.STORE||path.join(src,'store.json'),'utf8'));
const svgs=Object.fromEntries(['logo','mark','wordmark'].map(n=>[n,fs.readFileSync(path.join(src,n+'.svg'),'utf8').replace('<svg','<svg aria-hidden="true"')])), svg=n=>svgs[n];
const {site,pages,P}=store(data,svgs);
fs.mkdirSync(path.join(out,'bn'),{recursive:true});
for(const d of ['css','js'])fs.mkdirSync(path.join(out,'assets',d),{recursive:true});
fs.copyFileSync(path.join(src,'style.css'),path.join(out,'assets/css/style.css'));fs.copyFileSync(path.join(src,'app.js'),path.join(out,'assets/js/app.js'));fs.copyFileSync(path.join(src,'bd.js'),path.join(out,'assets/js/bd.js'));
for(const f of ['admin.js','admin.css'])fs.copyFileSync(path.join(src,f),path.join(out,'assets',f.endsWith('js')?'js':'css',f));
// what the Worker needs from this folder
const w={};new Function('window',fs.readFileSync(path.join(src,'bd.js'),'utf8'))(w);
fs.writeFileSync(path.join(root,'worker/data.mjs'),`// Made by src/build.mjs. Do not edit.\nexport const SVG=${JSON.stringify(svgs)};\nexport const CITY=${JSON.stringify(w.KHANJAR_CITY)};\nexport const BD=${JSON.stringify(w.KHANJAR_BD)};\n`);
fs.writeFileSync(path.join(out,'assets/img/icon.svg'),svg('mark').replace(/viewBox="0 0 (\d+) (\d+)"/,(m,w,h)=>`viewBox="${-(h*1.2-w)/2} ${-h*.1} ${h*1.2} ${h*1.2}"`).replace('fill="currentColor">','fill="#C9A24A"><rect x="-2000" y="-2000" width="6000" height="6000" fill="#101010"/>').replace(' aria-hidden="true"',''));
for(const f of ['favicon.ico','_headers'])fs.copyFileSync(path.join(src,f),path.join(out,f));
for(const lang of ['en','bn']){const s=site(lang,false),a=lang==='en'?'assets/':'../assets/';
  for(const pg of pages)fs.writeFileSync(path.join(out,lang==='bn'?'bn':'',pg+'.html'),doc(s,lang,pg,a))}
fs.writeFileSync(path.join(out,'sitemap.xml'),sitemap(data.business,pages));fs.writeFileSync(path.join(out,'robots.txt'),robots(data.business));
if(prev){ // the whole website inside one file: styling, fonts, photos, both languages and all logic
  const S={en:site('en',true),bn:site('bn',true)},A=path.join(out,'assets'),uri=(f,m)=>`data:${m};base64,${fs.readFileSync(path.join(A,f)).toString('base64')}`;
  const used=new Set(P.filter(p=>p.photo).map(p=>p.id+'.webp')),one=h=>h.replace(/ srcset="[^"]*"/g,'').replace(/src="assets\/img\/([^"]+)"/g,(m,n)=>(used.add(n),`data-img="${n}"`));
  const css=fs.readFileSync(path.join(src,'style.css'),'utf8').replace(/url\(\.\.\/(fonts\/[^)]+)\)/g,(m,f)=>`url(${uri(f,'font/woff2')})`);
  const tpl=['en','bn'].map(l=>pages.map(pg=>`<template data-p="${l}-${pg}" data-title="${esc(S[l].title(pg))}">${one(S[l].body(pg))}</template>`).join('\n')+`<template data-f="${l}">${one(S[l].footer)}</template>`).join('\n');
  fs.mkdirSync(prev,{recursive:true});
  fs.writeFileSync(path.join(prev,'index.html'),`<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Khanjar store preview</title><meta name="claude:search" content="Preview of an online perfume and attar shop. Browse bottles, filter by category, open product pages, fill a cart, switch between English and Bangla, and read the policy pages. Ivory, black, gold and burgundy look. Online store, ecommerce website."><meta name="description" content="${esc(S.en.desc('index'))}"><link rel="icon" href="${uri('img/icon.svg','image/svg+xml')}"><style>${css}</style></head><body><div id="app">${one(S.en.body('index'))}${S.en.footer}</div>${tpl}
<script>window.KHANJAR_ALL=${json({en:S.en.js,bn:S.bn.js})};window.KHANJAR=KHANJAR_ALL.en;window.KHANJAR_IMG=${json(Object.fromEntries([...used].map(n=>[n,uri('img/'+n,'image/webp')])))}</script>
<script>${fs.readFileSync(path.join(src,'bd.js'),'utf8')}</script>
<script>${fs.readFileSync(path.join(src,'app.js'),'utf8')}</script></body></html>\n`)}
console.log('Built',pages.length*2,'pages');
