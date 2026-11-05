'use client';

import { useState } from 'react';
import { formatMoney } from '@/lib/format';
import type { Quote } from '@/lib/api';
import { useCart, usePlugin } from '@/components/providers/Providers';

/** Promo code entry. Renders nothing unless the backend has the "promotions" plugin loaded. */
export default function PromoBox() {
  const enabled = usePlugin('promotions');
  const { promoCode, setPromoCode } = useCart();
  const [draft, setDraft] = useState('');
  if (!enabled) return null;

  return (
    <div style={{ margin: '12px 0' }}>
      {promoCode ? (
        <p>Promo code <strong>{promoCode}</strong> <button className="link" onClick={() => setPromoCode('')}>Remove</button></p>
      ) : (
        <form
          style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}
          onSubmit={(e) => { e.preventDefault(); if (draft.trim()) { setPromoCode(draft.trim()); setDraft(''); } }}
        >
          <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Promo code" aria-label="Promo code" />
          <button type="submit" className="secondary">Apply</button>
        </form>
      )}
    </div>
  );
}

/** Subtotal, plugin-supplied adjustments (discounts are negative) and the total. */
export function Totals({ quote }: { quote: Quote }) {
  return (
    <div style={{ textAlign: 'right' }}>
      <p>Subtotal: {formatMoney(quote.subtotal)}</p>
      {quote.adjustments.map((a) => (
        <p key={a.code} className="muted">{a.description}: {formatMoney(a.amount)}</p>
      ))}
      <p className="total">Total: {formatMoney(quote.total)}</p>
    </div>
  );
}
