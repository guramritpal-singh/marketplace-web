'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/providers/Providers';
import ErpStatus from '../status/ErpStatus';

/** The dark navigation bar under the header. Login (or Log out once signed in) is always the last item on the right. */
export default function MainNav() {
  const { customer, logout, ready } = useAuth();
  const router = useRouter();
  return (
    <nav className="main-nav" aria-label="Main">
      <div className="main-nav-side">
        <Link href="/">Main</Link>
        <Link href="/search">Search</Link>
      </div>
      <div className="main-nav-side">
        <ErpStatus />
        {ready && customer && (
          <>
            <Link href="/account">Profile</Link>
            <Link href="/orders">Order history</Link>
            <button className="nav-link" onClick={() => { logout(); router.push('/'); }}>Log out</button>
          </>
        )}
        {ready && !customer && <Link href="/login">Login</Link>}
      </div>
    </nav>
  );
}
