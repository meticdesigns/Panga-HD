import Library from '@/components/Library';
import {readAssets,readBanners} from '@/lib/store';
export const dynamic='force-dynamic';
export default async function Page(){return <Library assets={await readAssets()} banners={await readBanners()}/>;}
