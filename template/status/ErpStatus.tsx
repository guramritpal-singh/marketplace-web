'use client';

import { useEffect, useState } from 'react';
import { usePlugin } from '@/components/providers/Providers';

type State = 'CONNECTED' | 'UNREACHABLE' | 'NOT_CONFIGURED' | 'CHECKING' | 'UNKNOWN';

const LABEL: Record<State, string> = {
  CONNECTED: 'ERP connected',
  UNREACHABLE: 'ERP not reachable',
  NOT_CONFIGURED: 'ERP sync installed but not configured',
  CHECKING: 'Checking ERP connection',
  UNKNOWN: 'ERP status unavailable: the installed erp-sync plugin is too old, upload the current one',
};

/** A small plug icon with a coloured dot (green connected, red unreachable, grey otherwise). Only shown when the erp-sync plugin is running. */
export default function ErpStatus() {
  const installed = usePlugin('erp-sync');
  const [state, setState] = useState<State>('CHECKING');

  useEffect(() => {
    if (!installed) return;
    let cancelled = false;
    const check = () => {
      fetch('/api/erp-sync/connection', { cache: 'no-store' })
        .then((r) => {
          if (r.status === 404) { if (!cancelled) setState('UNKNOWN'); return null; } // an older plugin without the status endpoint
          return r.ok ? r.json() : Promise.reject(new Error(String(r.status)));
        })
        .then((j: { state: State } | null) => { if (j && !cancelled) setState(j.state); })
        .catch(() => { if (!cancelled) setState('UNREACHABLE'); }); // the shop itself did not answer
    };
    check();
    const t = setInterval(check, 30_000);
    return () => { cancelled = true; clearInterval(t); };
  }, [installed]);

  if (!installed) return null;
  return (
    <span className={`erp-status erp-${state.toLowerCase().replace('_', '-')}`} role="img" aria-label={LABEL[state]} title={LABEL[state]}>
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
        <path d="M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0zM12 17v4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <i className="erp-dot" />
    </span>
  );
}
