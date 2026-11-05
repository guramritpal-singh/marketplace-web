'use client';

import Link from 'next/link';
import { useEffect, useState, type FormEvent } from 'react';
import { Totals } from '@/components/cart/PromoBox';
import { useAuth, useCart } from '@/components/providers/Providers';
import { api, ApiError, type Order, type PaymentMethod, type Quote, type Shipping } from '@/lib/api';
import { formatMoney } from '@/lib/format';

const EMPTY: Shipping = { name: '', email: '', address: '', city: '', postalCode: '', country: '' };
const FIELDS: [keyof Shipping, string, string][] = [
  ['name', 'Full name', 'text'], ['email', 'Email', 'email'], ['address', 'Address', 'text'],
  ['city', 'City', 'text'], ['postalCode', 'Postal code', 'text'], ['country', 'Country', 'text'],
];

export default function CheckoutPage() {
  const { items, ready, clear, promoCode } = useCart();
  const { token, customer } = useAuth();
  const [quote, setQuote] = useState<Quote | null>(null);
  const [form, setForm] = useState<Shipping>(EMPTY);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [placed, setPlaced] = useState<Order | null>(null);
  // Payment methods come from the backend; none means no payment plugin is installed and orders stay unpaid.
  const [methods, setMethods] = useState<PaymentMethod[]>([]);
  const [method, setMethod] = useState('');
  const [payToken, setPayToken] = useState('');

  useEffect(() => {
    api<PaymentMethod[]>('/api/payment-methods')
      .then((m) => { setMethods(m); setMethod((cur) => cur || m[0]?.id || ''); })
      .catch(() => setMethods([]));
  }, []);

  useEffect(() => {
    if (!customer) return;
    setForm((f) => ({
      name: f.name || `${customer.firstName} ${customer.lastName}`,
      email: f.email || customer.email,
      address: f.address || customer.address || '',
      city: f.city || customer.city || '',
      postalCode: f.postalCode || customer.postalCode || '',
      country: f.country || customer.country || '',
    }));
  }, [customer]);

  useEffect(() => {
    if (!ready || items.length === 0 || placed) return;
    api<Quote>('/api/cart/quote', { body: { items, attributes: promoCode ? { promoCode } : {} }, token })
      .then(setQuote).catch((e: Error) => setError(e.message));
  }, [items, ready, placed, promoCode, token]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true); setError(null); setFieldErrors({});
    try {
      const order = await api<Order>('/api/orders', {
        body: {
          items, shipping: form, attributes: promoCode ? { promoCode } : {},
          ...(methods.length > 0 ? { payment: { method, token: payToken } } : {}),
        },
        token,
      });
      clear();
      setPayToken('');
      setPlaced(order);
    } catch (err) {
      if (err instanceof ApiError) { setError(err.message); setFieldErrors(err.fieldErrors); }
      else setError('Could not place the order. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  if (placed) {
    return (
      <>
        <h1>Thank you for your order</h1>
        <div className="alert ok">
          Order <strong>#{placed.id}</strong> was placed{placed.paymentStatus === 'PAID' ? ' and paid' : ''}. Total <strong>{formatMoney(placed.grandTotal)}</strong>.
          A confirmation will be sent to {placed.shipping.email}.
        </div>
        <p>
          {customer && <><Link href={`/orders/${placed.id}`}>View order</Link> · </>}
          <Link href="/">Continue shopping</Link>
        </p>
      </>
    );
  }

  if (!ready) return <p>Loading…</p>;
  if (items.length === 0) return (<><h1>Checkout</h1><p>Your cart is empty. <Link href="/">Continue shopping</Link></p></>);

  return (
    <>
      <h1>Checkout</h1>
      {error && <div className="alert error">{error}</div>}
      {!customer && <p>Checking out as guest. <Link href="/login">Log in</Link> to use your saved details and see your order history.</p>}
      <div className="two">
        <form className="form" onSubmit={submit} noValidate>
          <h2>Shipping</h2>
          {FIELDS.map(([key, label, type]) => (
            <label key={key}>
              {label}
              <input type={type} value={form[key]} required onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
              {fieldErrors[`shipping.${key}`] && <span className="err">{fieldErrors[`shipping.${key}`]}</span>}
            </label>
          ))}
          {methods.length > 0 && (
            <>
              <h2>Payment</h2>
              <label>Method
                <select value={method} onChange={(e) => setMethod(e.target.value)}>
                  {methods.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                </select>
              </label>
              <label>Payment token
                {/* An opaque token from the gateway, never a card number. autocomplete off keeps browsers from saving it. */}
                <input value={payToken} required autoComplete="off" spellCheck={false} onChange={(e) => setPayToken(e.target.value)} />
                <span className="muted">{methods.find((m) => m.id === method)?.hint}</span>
              </label>
            </>
          )}
          <button type="submit" disabled={busy || !quote || (methods.length > 0 && !payToken.trim())}>
            {busy ? 'Placing order…' : 'Place order'}
          </button>
        </form>
        <div>
          <h2>Order summary</h2>
          {quote && (
            <>
              <table>
                <tbody>
                  {quote.lines.map((l) => (
                    <tr key={l.productId}><td>{l.name} × {l.quantity}</td><td className="num">{formatMoney(l.lineTotal)}</td></tr>
                  ))}
                </tbody>
              </table>
              <Totals quote={quote} />
            </>
          )}
          {error && !quote && <p><Link href="/cart">Back to your cart</Link></p>}
          {methods.length === 0 && <p className="muted">No payment plugin is installed on the backend; orders are created unpaid.</p>}
        </div>
      </div>
    </>
  );
}
