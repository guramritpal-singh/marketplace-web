'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { useAuth } from '@/components/providers/Providers';
import { ApiError } from '@/lib/api';

const FIELDS = [
  ['firstName', 'First name', 'text'], ['lastName', 'Last name', 'text'],
  ['email', 'Email', 'email'], ['password', 'Password (min 8 characters)', 'password'],
] as const;

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', password: '' });
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true); setError(null); setFieldErrors({});
    try {
      await register(form);
      router.push('/');
    } catch (err) {
      if (err instanceof ApiError) { setError(err.message); setFieldErrors(err.fieldErrors); }
      else setError('Could not register. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <h1>Create an account</h1>
      {error && <div className="alert error">{error}</div>}
      <form className="form" onSubmit={submit}>
        {FIELDS.map(([key, label, type]) => (
          <label key={key}>
            {label}
            <input type={type} value={form[key]} required onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
            {fieldErrors[key] && <span className="err">{fieldErrors[key]}</span>}
          </label>
        ))}
        <button type="submit" disabled={busy}>{busy ? 'Creating…' : 'Register'}</button>
      </form>
    </>
  );
}
