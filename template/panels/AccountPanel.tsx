'use client';

import Link from 'next/link';
import { useAuth } from '@/components/providers/Providers';
import Panel from './Panel';

export default function AccountPanel() {
  const { customer, ready } = useAuth();
  if (!ready) return null;
  return (
    <Panel title="Your account">
      {customer ? (
        <>
          <p>Signed in as <strong>{customer.firstName} {customer.lastName}</strong></p>
          <ul className="tree">
            <li><Link href="/account">Profile and address</Link></li>
            <li><Link href="/orders">Order history</Link></li>
          </ul>
        </>
      ) : (
        <p><Link href="/login">Log in</Link> or <Link href="/register">register</Link> to see your orders and save your address.</p>
      )}
    </Panel>
  );
}
