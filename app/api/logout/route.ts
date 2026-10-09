import {NextResponse} from 'next/server';
import {sameOrigin} from '@/lib/auth';
export async function POST(req:Request){if(!sameOrigin(req))return new Response(null,{status:403});const res=NextResponse.json({ok:true});res.cookies.delete('panga-session');return res;}
