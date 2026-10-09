import {authorized,sameOrigin} from '@/lib/auth';
import {readBanners,writeJSON,mutate} from '@/lib/store';
import {NextResponse} from 'next/server';
export async function POST(req:Request){
 if(!sameOrigin(req)||!await authorized())return NextResponse.json({error:'Sign in first.'},{status:401});
 const data=await req.json().catch(()=>null);
 if(!data||typeof data!=='object'||Array.isArray(data))return NextResponse.json({error:'Send a valid JSON object.'},{status:400});
 if(typeof data.title!=='string'||!data.title.trim())return NextResponse.json({error:'Enter a sponsor name.'},{status:400});
 if(typeof data.url!=='string'||typeof data.active!=='boolean'||(data.text!==undefined&&typeof data.text!=='string'))return NextResponse.json({error:'Provide a URL, text and a boolean visibility setting.'},{status:400});
 try{const url=new URL(data.url);if(url.protocol!=='https:'||url.username||url.password)throw new Error();}catch{return NextResponse.json({error:'Use a valid HTTPS link without credentials.'},{status:400});}
 await mutate(async()=>writeJSON('banners',[{id:'main',title:data.title.trim().slice(0,100),text:(data.text||'').slice(0,200),url:data.url,active:data.active}]));
 return NextResponse.json({ok:true});
}
export async function GET(){return NextResponse.json(await readBanners());}
