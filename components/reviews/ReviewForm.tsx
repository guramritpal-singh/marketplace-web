'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { api, ApiError } from '@/lib/api';
import { useAuth } from '@/components/providers/Providers';

export default function ReviewForm({ productId }: { productId: string }) {
  const { token, ready } = useAuth();
  const router = useRouter();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  if (!ready) return null;
  if (!token) return <p><Link href="/login">Log in</Link> to write a review.</p>;

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true); setMsg(null);
    try {
      await api(`/api/products/${encodeURIComponent(productId)}/reviews`, { body: { rating, comment }, token });
      setComment('');
      setMsg({ ok: true, text: 'Thanks for your review!' });
      router.refresh(); // re-run the server component so the new review appears
    } catch (err) {
      setMsg({ ok: false, text: err instanceof ApiError ? err.message : 'Could not save your review.' });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="form" onSubmit={submit}>
      <h3>Write a review</h3>
      {msg && <div className={`alert ${msg.ok ? 'ok' : 'error'}`}>{msg.text}</div>}
      <label>Rating
        <select value={rating} onChange={(e) => setRating(Number(e.target.value))}>
          {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} star{n === 1 ? '' : 's'}</option>)}
        </select>
      </label>
      <label>Comment <textarea value={comment} maxLength={2000} rows={3} onChange={(e) => setComment(e.target.value)} /></label>
      <button type="submit" disabled={busy}>{busy ? 'Saving…' : 'Submit review'}</button>
    </form>
  );
}
