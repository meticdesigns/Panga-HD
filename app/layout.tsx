import type {Metadata} from 'next';
import './globals.css';
export const metadata:Metadata={title:'Panga HD — Made for your next big idea',description:'Find high-quality Zambian logos and maps. Free PNG, SVG and PDF downloads for your next creative project.'};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>;}
