import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
process.env.XDG_CACHE_HOME ||= path.join(os.tmpdir(),'panga-cache');
await fs.mkdir(process.env.XDG_CACHE_HOME,{recursive:true});
const {default:sharp}=await import('sharp');
import {PDFDocument} from 'pdf-lib';
const root=path.resolve(process.env.PANGA_DATA_DIR || path.join(process.cwd(),'data'));
await fs.mkdir(path.join(root,'files'),{recursive:true});
try{await fs.access(path.join(root,'assets.json'));console.log('Existing library preserved.');process.exit(0);}catch{}
const outline='M108 12 L158 25 L166 55 L205 46 L210 90 L251 102 L238 134 L265 157 L250 204 L211 214 L184 244 L155 226 L121 244 L96 216 L51 205 L25 172 L37 135 L17 105 L49 88 L76 59 L107 60 Z';
const variants=[{id:'zambia-towns',name:'Zambia — towns & cities',tags:['Zambia','Towns & cities'],extra:`<g fill="white" font-family="Arial">${[[96,185,'Lusaka'],[156,157,'Chipata'],[136,112,'Ndola'],[191,144,'Petauke'],[59,146,'Mongu'],[179,78,'Kasama']].map(([x,y,n])=>`<circle cx="${x}" cy="${y}" r="2.5"/><text x="${x+6}" y="${y+2}" font-size="7">${n}</text>`).join('')}</g>`},
{id:'zambia-rivers',name:'Zambia — river study',tags:['Zambia','Rivers'],extra:'<g stroke="#b9eeff" stroke-width="3" fill="none"><path d="M53 101Q90 135 77 157T131 214Q166 226 184 244M192 74Q143 119 168 152T211 214M122 122Q112 168 158 181"/></g>'},
{id:'zambia-regions',name:'Zambia — abstract regions',tags:['Zambia','Abstract regions'],extra:'<g stroke="#cdeafa" stroke-width="1.4" fill="none"><path d="M107 60L122 122L49 88M122 122L37 135M122 122L96 216M122 122L184 244M122 122L211 214M122 122L210 90M122 122L166 55M155 226L163 163L238 134"/></g>'}];
const assets=[];
for(const [i,v] of variants.entries()){const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1160" height="1040" viewBox="0 0 290 260"><defs><linearGradient id="m" x2="1" y2="1"><stop stop-color="#0042a0"/><stop offset="1" stop-color="#2ca0d2"/></linearGradient></defs><path d="${outline}" fill="url(#m)"/>${v.extra}</svg>`;const png=await sharp(Buffer.from(svg)).png().toBuffer();const pdf=await PDFDocument.create();const image=await pdf.embedPng(png);const page=pdf.addPage([580,520]);page.drawImage(image,{x:0,y:0,width:580,height:520});await fs.writeFile(path.join(root,'files',v.id+'.svg'),svg);await fs.writeFile(path.join(root,'files',v.id+'.png'),png);await fs.writeFile(path.join(root,'files',v.id+'.pdf'),await pdf.save());assets.push({id:v.id,name:v.name,category:'Maps',description:'Original Panga HD illustrative sample. The outline and features are stylised, not geographically authoritative. Not suitable for navigation or precise boundaries. Free to use with attribution to Panga HD.',tags:v.tags,files:{png:v.id+'.png',svg:v.id+'.svg',pdf:v.id+'.pdf'},sample:true,createdAt:new Date(Date.now()-i*1000).toISOString()});}
await fs.writeFile(path.join(root,'assets.json'),JSON.stringify(assets,null,2));console.log('Created 3 illustrative maps in PNG, SVG and PDF.');
