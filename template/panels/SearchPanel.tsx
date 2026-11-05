'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { usePlugin } from '@/components/providers/Providers';
import Panel from './Panel';

/** Keyword search box. With the search plugin it offers type-ahead suggestions (debounced); without it, a plain keyword search. */
export default function SearchPanel() {
  const router = useRouter();
  const hasSearch = usePlugin('search');
  const [q, setQ] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);

  useEffect(() => {
    if (!hasSearch || q.trim().length < 2) { setSuggestions([]); return; }
    const ctl = new AbortController();
    const t = setTimeout(() => {
      fetch(`/api/search/suggest?q=${encodeURIComponent(q.trim())}`, { signal: ctl.signal })
        .then((r) => (r.ok ? r.json() : []))
        .then((s: string[]) => setSuggestions(s))
        .catch(() => { /* aborted or backend down: just no suggestions */ });
    }, 200);
    return () => { clearTimeout(t); ctl.abort(); };
  }, [q, hasSearch]);

  return (
    <Panel title="Search catalog">
      <form className="stack" onSubmit={(e) => { e.preventDefault(); router.push(`/search?q=${encodeURIComponent(q)}`); }}>
        <input
          type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products"
          aria-label="Search products" list={hasSearch ? 'search-suggestions' : undefined} autoComplete="off"
        />
        {hasSearch && <datalist id="search-suggestions">{suggestions.map((s) => <option key={s} value={s} />)}</datalist>}
        <button type="submit">Find</button>
      </form>
    </Panel>
  );
}
