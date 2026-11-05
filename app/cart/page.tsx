'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import PromoBox, { Totals } from '@/components/cart/PromoBox';
import { useCart } from '@/components/providers/Providers';
import { api, type Quote } from '@/lib/api';
import { formatMoney } from '@/lib/format';

export default function CartPage() {
  const { items, ready, setQuantity, remove, promoCode } = useCart();
  const [quote, setQuote] = useState<Quote | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Re-price the cart on the server whenever it changes: prices/stock are never trusted from the browser.
  useEffect(() => {
    if (!ready) return;
    if (items.length === 0) { setQuote(null); return; }
    let cancelled = false;
    api<Quote>('/api/cart/quote', { body: { items, attributes: promoCode ? { promoCode } : {} } })
      .then((q) => { if (!cancelled) { setQuote(q); setError(null); } })
      .catch((e: Error) => {
        if (cancelled) return;
        setError(e.message); // for example an invalid promo code; the shopper can remove it below
      });
    return () => { cancelled = true; };
  }, [items, ready, promoCode]);

  if (!ready) return <p>Loading cart…</p>;
  if (items.length === 0) return (<><h1>Shopping cart</h1><p>Your cart is empty. <Link href="/">Continue shopping</Link></p></>);

  const hasUnavailable = quote?.lines.some((l) => !l.available) ?? false;

  return (
    <>
      <h1>Shopping cart</h1>
      {error && <div className="alert error">{error}</div>}
      {(quote || error) && <PromoBox />}
      {quote && (
        <>
          <table>
            <thead><tr><th>Item</th><th className="num">Price</th><th>Quantity</th><th className="num">Total</th><th /></tr></thead>
            <tbody>
              {quote.lines.map((l) => (
                <tr key={l.productId}>
                  <td>
                    <Link href={`/product/${l.productId}`}>{l.name}</Link>
                    {!l.available && <div className="err">Not enough stock for this quantity</div>}
                  </td>
                  <td className="num">{formatMoney(l.unitPrice)}</td>
                  <td>
                    <input
                      type="number" min={0} max={999} value={l.quantity} aria-label={`Quantity for ${l.name}`} style={{ width: 80 }}
                      onChange={(e) => setQuantity(l.productId, Number(e.target.value) || 0)}
                    />
                  </td>
                  <td className="num">{formatMoney(l.lineTotal)}</td>
                  <td><button className="link" onClick={() => remove(l.productId)}>Remove</button></td>
                </tr>
              ))}
            </tbody>
          </table>
          <Totals quote={quote} />
          <p style={{ textAlign: 'right' }}>
            {error
              ? <span className="err">Fix the problem above to continue.</span>
              : hasUnavailable
              ? <span className="err">Reduce quantities of unavailable items to continue.</span>
              : <Link href="/checkout"><button type="button">Checkout</button></Link>}
          </p>
        </>
      )}
    </>
  );
}
