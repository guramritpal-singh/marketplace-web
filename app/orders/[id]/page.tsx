'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useAuth } from '@/components/providers/Providers';
import { api, ApiError, type Order } from '@/lib/api';
import { formatDate, formatMoney } from '@/lib/format';

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { token, ready } = useAuth();
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!ready || !token) return;
    api<Order>(`/api/orders/${encodeURIComponent(id)}`, { token })
      .then(setOrder)
      .catch((e: unknown) => setError(e instanceof ApiError && e.status === 404 ? 'Order not found.' : 'Could not load the order.'));
  }, [ready, token, id]);

  if (!ready) return <p>Loading…</p>;
  if (!token) return <p>Please <Link href="/login">log in</Link> to see your orders.</p>;
  if (error) return <><h1>Order</h1><div className="alert error">{error}</div><p><Link href="/orders">&larr; All orders</Link></p></>;
  if (!order) return <p>Loading…</p>;

  const s = order.shipping;
  return (
    <>
      <h1>Order #{order.id}</h1>
      <p>Status: <strong>{order.status}</strong> · Placed {formatDate(order.placedAt)}
        {' · '}Payment: <strong>{order.paymentStatus === 'PAID' ? `Paid (${order.paymentMethod})` : 'Not paid'}</strong>
        {order.channel === 'POS' && ' · In-store sale'}</p>
      <p>Ship to: {s.name}, {s.address}, {s.city} {s.postalCode}, {s.country}</p>
      <table>
        <thead><tr><th>Item</th><th className="num">Price</th><th className="num">Qty</th><th className="num">Total</th></tr></thead>
        <tbody>
          {order.items.map((i) => (
            <tr key={i.productId}>
              <td>{i.productName}</td><td className="num">{formatMoney(i.unitPrice)}</td>
              <td className="num">{i.quantity}</td><td className="num">{formatMoney(i.lineTotal)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div style={{ textAlign: 'right' }}>
        {order.adjustments.map((a) => <p key={a.code} className="muted">{a.description}: {formatMoney(a.amount)}</p>)}
      </div>
      <p className="total">Total: {formatMoney(order.grandTotal)}</p>
      <p><Link href="/orders">&larr; All orders</Link></p>
    </>
  );
}
