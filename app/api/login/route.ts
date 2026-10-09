import {NextResponse} from 'next/server';
import {equal,token,sameOrigin} from '@/lib/auth';
const attempts=new Map<string,{count:number; until:number}>();
export async function POST(req:Request){
 if(!sameOrigin(req))return NextResponse.json({error:'Invalid origin'},{status:403});
 if(!process.env.ADMIN_PASSWORD)return NextResponse.json({error:'Set ADMIN_PASSWORD in your server environment to enable admin sign-in.'},{status:503});
 const key='login';const old=attempts.get(key);if(old&&old.until>Date.now()&&old.count>=10)return NextResponse.json({error:'Too many attempts. Try again in 15 minutes.'},{status:429});
 const data=await req.json().catch(()=>null);
 if(!data||typeof data!=='object'||Array.isArray(data))return NextResponse.json({error:'Send a valid JSON object.'},{status:400});
 const {password}=data;
 if(typeof password!=='string'||!equal(password,process.env.ADMIN_PASSWORD)){attempts.set(key,{count:old&&old.until>Date.now()?old.count+1:1,until:old&&old.until>Date.now()?old.until:Date.now()+900000});return NextResponse.json({error:'Incorrect password.'},{status:401});}
 attempts.delete(key);const res=NextResponse.json({ok:true});res.cookies.set('panga-session',token(Date.now()+86400000),{httpOnly:true,sameSite:'strict',secure:new URL(req.url).protocol==='https:',maxAge:86400,path:'/'});return res;
}
