'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useAuth } from '@/components/providers/Providers';
import { api, type Order } from '@/lib/api';
import { formatDate, formatMoney } from '@/lib/format';

export default function OrdersPage() {
  const { token, ready } = useAuth();
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!ready || !token) return;
    api<Order[]>('/api/orders', { token }).then(setOrders).catch((e: Error) => setError(e.message));
  }, [ready, token]);

  if (!ready) return <p>Loading…</p>;
  if (!token) return <p>Please <Link href="/login">log in</Link> to see your orders.</p>;

  return (
    <>
      <h1>Order history</h1>
      {error && <div className="alert error">{error}</div>}
      {orders && orders.length === 0 && <p>You have not placed any orders yet.</p>}
      {orders && orders.length > 0 && (
        <table>
          <thead><tr><th>Order</th><th>Placed</th><th>Status</th><th className="num">Total</th></tr></thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id}>
                <td><Link href={`/orders/${o.id}`}>#{o.id}</Link></td>
                <td>{formatDate(o.placedAt)}</td>
                <td>{o.status}</td>
                <td className="num">{formatMoney(o.grandTotal)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
