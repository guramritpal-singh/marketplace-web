'use client';

import Link from 'next/link';
import { useEffect, useState, type FormEvent } from 'react';
import { useAuth } from '@/components/providers/Providers';
import { api, ApiError, type Customer } from '@/lib/api';

export default function AccountPage() {
  const { customer, token, ready, setCustomer } = useAuth();
  const [form, setForm] = useState({ address: '', city: '', postalCode: '', country: '' });
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    if (customer) setForm({
      address: customer.address ?? '', city: customer.city ?? '',
      postalCode: customer.postalCode ?? '', country: customer.country ?? '',
    });
  }, [customer]);

  if (!ready) return <p>Loading…</p>;
  if (!customer) return <p>Please <Link href="/login">log in</Link> to see your account.</p>;

  async function submit(e: FormEvent) {
    e.preventDefault();
    setMsg(null);
    try {
      setCustomer(await api<Customer>('/api/me/address', { method: 'PUT', body: form, token }));
      setMsg({ ok: true, text: 'Address saved.' });
    } catch (err) {
      setMsg({ ok: false, text: err instanceof ApiError ? err.message : 'Could not save.' });
    }
  }

  return (
    <>
      <h1>My account</h1>
      <p><strong>{customer.firstName} {customer.lastName}</strong><br />{customer.email}</p>
      <h2>Default shipping address</h2>
      {msg && <div className={`alert ${msg.ok ? 'ok' : 'error'}`}>{msg.text}</div>}
      <form className="form" onSubmit={submit}>
        {(['address', 'city', 'postalCode', 'country'] as const).map((k) => (
          <label key={k}>
            {k === 'postalCode' ? 'Postal code' : k[0].toUpperCase() + k.slice(1)}
            <input value={form[k]} required onChange={(e) => setForm({ ...form, [k]: e.target.value })} />
          </label>
        ))}
        <button type="submit">Save</button>
      </form>
      <p><Link href="/orders">View order history</Link></p>
    </>
  );
}
