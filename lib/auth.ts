import {cookies} from 'next/headers';
import {createHmac,timingSafeEqual} from 'node:crypto';
export function equal(a:string,b:string){const x=Buffer.from(a),y=Buffer.from(b);return x.length===y.length&&timingSafeEqual(x,y);}
export function token(exp:number){return `${exp}.${createHmac('sha256',process.env.ADMIN_PASSWORD!).update(String(exp)).digest('hex')}`;}
export async function authorized(){if(!process.env.ADMIN_PASSWORD)return false;const value=(await cookies()).get('panga-session')?.value; if(!value)return false;const exp=Number(value.split('.')[0]);return Number.isFinite(exp)&&exp>Date.now()&&equal(value,token(exp));}
export function sameOrigin(req:Request){return req.headers.get('origin')===new URL(req.url).origin;}
