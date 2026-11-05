'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

/**
 * The page frame (categories, store name, installed plugins) is fetched on a full page load and then kept while the shopper clicks around, so
 * something changed in the ERP would not show until a manual reload. This asks Next.js to re-fetch the server-rendered parts in the background:
 * once a minute while the tab is visible, and when the shopper comes back to the tab. Client state (cart, sign-in, typed text) is not touched.
 */
export default function AutoRefresh({ everyMs = 60_000 }: { everyMs?: number }) {
  const router = useRouter();
  useEffect(() => {
    let last = Date.now();
    const refresh = () => {
      if (document.visibilityState !== 'visible') return;
      last = Date.now();
      router.refresh();
    };
    const timer = setInterval(refresh, everyMs);
    const onVisible = () => { if (Date.now() - last > 15_000) refresh(); };
    document.addEventListener('visibilitychange', onVisible);
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', onVisible); };
  }, [router, everyMs]);
  return null;
}
