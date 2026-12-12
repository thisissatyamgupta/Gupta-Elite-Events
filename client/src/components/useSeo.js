import { useEffect } from 'react';
import { metaFor } from '../seo.js';

// Page badalne par browser tab ka title aur description badalta hai
// (prerender kiye hue page mein yeh pehle se HTML mein hota hai).
export default function useSeo(pathname) {
  useEffect(() => {
    const m = metaFor(pathname);
    document.title = m.title;
    const el = document.querySelector('meta[name="description"]');
    if (el && m.description) el.setAttribute('content', m.description);
  }, [pathname]);
}
