import fs from 'node:fs/promises';
import path from 'node:path';
export type Asset = {id:string; name:string; category:'Logos'|'Maps'; description:string; tags:string[]; files:Partial<Record<'png'|'svg'|'pdf',string>>; createdAt:string; sample?:boolean};
export type Banner = {id:string; title:string; text:string; url:string; active:boolean};
export const root=path.resolve(process.env.PANGA_DATA_DIR || path.join(process.cwd(),'data'));
export async function readAssets():Promise<Asset[]>{try{return JSON.parse(await fs.readFile(path.join(root,'assets.json'),'utf8'));}catch(e){if((e as NodeJS.ErrnoException).code==='ENOENT')return [];throw e;}}
export async function readBanners():Promise<Banner[]>{try{return JSON.parse(await fs.readFile(path.join(root,'banners.json'),'utf8'));}catch(e){if((e as NodeJS.ErrnoException).code==='ENOENT')return [];throw e;}}
let queue:Promise<unknown>=Promise.resolve();
export function mutate<T>(fn:()=>Promise<T>):Promise<T>{const next=queue.then(fn,fn);queue=next.catch(()=>{});return next;}
export async function writeJSON(name:string,value:unknown){await fs.mkdir(root,{recursive:true});const file=path.join(root,name+'.json');await fs.writeFile(file+'.tmp',JSON.stringify(value,null,2));await fs.rename(file+'.tmp',file);}
