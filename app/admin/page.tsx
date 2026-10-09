import {authorized} from '@/lib/auth';
import {readAssets,readBanners} from '@/lib/store';
import Admin from '@/components/Admin';
export const dynamic='force-dynamic';
export default async function Page(){const loggedIn=await authorized();return <Admin loggedIn={loggedIn} assets={loggedIn?await readAssets():[]} banner={loggedIn?(await readBanners())[0]:undefined}/>;}
