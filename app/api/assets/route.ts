import {NextResponse} from 'next/server';
import {authorized,sameOrigin} from '@/lib/auth';
import {root,readAssets,writeJSON,mutate,Asset} from '@/lib/store';
import fs from 'node:fs/promises';
import path from 'node:path';
import {randomUUID} from 'node:crypto';
export async function POST(req:Request){
 if(!sameOrigin(req)||!await authorized())return NextResponse.json({error:'Sign in first.'},{status:401});
 if(Number(req.headers.get('content-length'))>32*1024*1024)return NextResponse.json({error:'Upload is too large.'},{status:413});
 try{const form=await req.formData();const name=String(form.get('name')||'').trim();const category=String(form.get('category'));const description=String(form.get('description')||'').trim();if(!name||name.length>100||!['Logos','Maps'].includes(category))throw new Error('Enter a name and valid category.');
 const id=randomUUID();const files:Asset['files']={};const buffers:Partial<Record<'png'|'svg'|'pdf',Buffer>>={};
 for(const format of ['png','svg','pdf'] as const){const file=form.get(format);if(!(file instanceof File)||!file.size)throw new Error('Upload PNG, SVG and PDF versions of the asset.');if(file.size>10*1024*1024)throw new Error('Each file must be smaller than 10 MB.');const buf=Buffer.from(await file.arrayBuffer());
 if(format==='png'&&!buf.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])))throw new Error('Invalid PNG file.');
 if(format==='pdf'&&!buf.subarray(0,5).equals(Buffer.from('%PDF-')))throw new Error('Invalid PDF file.');
 if(format==='svg'){const svg=buf.toString('utf8');if(!/<svg[\s>]/i.test(svg)||/<(?:script|foreignObject|iframe|object|embed|image|use)\b|\bon\w+\s*=|(?:href|url\s*\((?!\s*#)|<!DOCTYPE|<!ENTITY)/i.test(svg))throw new Error('SVG must be self-contained, with no scripts, external references, or embedded content.');}
 buffers[format]=buf;files[format]=`${id}.${format}`;}
 await fs.mkdir(path.join(root,'files'),{recursive:true});for(const format of ['png','svg','pdf'] as const)await fs.writeFile(path.join(root,'files',files[format]!),buffers[format]!);
 const asset:Asset={id,name,category:category as Asset['category'],description:description.slice(0,1000),tags:String(form.get('tags')||'').split(',').map(s=>s.trim()).filter(Boolean).slice(0,10),files,createdAt:new Date().toISOString()};
 await mutate(async()=>writeJSON('assets',[asset,...await readAssets()]));return NextResponse.json({ok:true});
 }catch(e){return NextResponse.json({error:e instanceof Error?e.message:'Upload failed.'},{status:400});}
}
export async function DELETE(req:Request){
 if(!sameOrigin(req)||!await authorized())return NextResponse.json({error:'Sign in first.'},{status:401});
 const data=await req.json().catch(()=>null);
 if(!data||typeof data.id!=='string'||!data.id.trim())return NextResponse.json({error:'Provide an asset ID.'},{status:400});
 const removed=await mutate(async()=>{
  const assets=await readAssets();const asset=assets.find(a=>a.id===data.id);
  if(!asset)return false;
  await writeJSON('assets',assets.filter(a=>a.id!==data.id));
  for(const file of Object.values(asset.files))await fs.rm(path.join(root,'files',path.basename(file)),{force:true});
  return true;
 });
 return removed?NextResponse.json({ok:true}):NextResponse.json({error:'Asset not found.'},{status:404});
}
