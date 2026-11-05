'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { api, type AuthResponse, type Customer } from '@/lib/api';

// ---------- helpers: localStorage can throw (private mode / blocked) ----------
function load<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch { return fallback; }
}
function save(key: string, value: unknown) {
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, JSON.stringify(value));
  } catch { /* ignore */ }
}

// ---------- cart (client-side; the server re-prices at quote/checkout) ----------
export type CartItem = { productId: string; quantity: number };
type CartCtx = {
  items: CartItem[]; count: number; ready: boolean;
  /** Promo code typed by the shopper; only used when the promotions plugin is loaded. */
  promoCode: string;
  setPromoCode: (code: string) => void;
  add: (productId: string, quantity?: number) => void;
  setQuantity: (productId: string, quantity: number) => void;
  remove: (productId: string) => void;
  clear: () => void;
};
const CartContext = createContext<CartCtx | null>(null);
export const useCart = () => {
  const c = useContext(CartContext);
  if (!c) throw new Error('useCart outside Providers');
  return c;
};

// ---------- optional features: which backend plugins are loaded ----------
const PluginsContext = createContext<string[]>([]);
/** True when the backend has the given plugin loaded (for example "reviews" or "promotions"). */
export const usePlugin = (id: string) => useContext(PluginsContext).includes(id);

// ---------- auth ----------
type AuthCtx = {
  token: string | null; customer: Customer | null; ready: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (body: { email: string; password: string; firstName: string; lastName: string }) => Promise<void>;
  logout: () => void;
  setCustomer: (c: Customer) => void;
};
const AuthContext = createContext<AuthCtx | null>(null);
export const useAuth = () => {
  const c = useContext(AuthContext);
  if (!c) throw new Error('useAuth outside Providers');
  return c;
};

export default function Providers({ children, plugins }: { children: ReactNode; plugins: string[] }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [promoCode, setPromoCodeState] = useState('');
  const [session, setSession] = useState<{ token: string; customer: Customer } | null>(null);
  const [ready, setReady] = useState(false);

  // Load persisted state after mount so server and client first render match.
  useEffect(() => {
    setItems(load<CartItem[]>('cart', []));
    setPromoCodeState(load<string>('promo', ''));
    const s = load<{ token: string; customer: Customer; exp: number } | null>('session', null);
    if (s && s.exp > Date.now()) setSession({ token: s.token, customer: s.customer });
    setReady(true);
  }, []);

  const persistItems = useCallback((next: CartItem[]) => { setItems(next); save('cart', next); }, []);

  const setPromoCode = useCallback((code: string) => { setPromoCodeState(code); save('promo', code || null); }, []);

  const cart = useMemo<CartCtx>(() => ({
    items, ready, promoCode, setPromoCode,
    count: items.reduce((n, i) => n + i.quantity, 0),
    add: (productId, quantity = 1) => {
      const existing = items.find((i) => i.productId === productId);
      persistItems(existing
        ? items.map((i) => (i.productId === productId ? { ...i, quantity: Math.min(i.quantity + quantity, 999) } : i))
        : [...items, { productId, quantity: Math.min(quantity, 999) }]);
    },
    setQuantity: (productId, quantity) =>
      persistItems(quantity <= 0
        ? items.filter((i) => i.productId !== productId)
        : items.map((i) => (i.productId === productId ? { ...i, quantity: Math.min(quantity, 999) } : i))),
    remove: (productId) => persistItems(items.filter((i) => i.productId !== productId)),
    clear: () => { persistItems([]); setPromoCode(''); },
  }), [items, ready, promoCode, setPromoCode, persistItems]);

  const startSession = useCallback((r: AuthResponse) => {
    setSession({ token: r.token, customer: r.customer });
    save('session', { token: r.token, customer: r.customer, exp: Date.now() + r.expiresInSeconds * 1000 });
  }, []);

  const auth = useMemo<AuthCtx>(() => ({
    token: session?.token ?? null,
    customer: session?.customer ?? null,
    ready,
    login: async (email, password) => startSession(await api<AuthResponse>('/api/auth/login', { body: { email, password } })),
    register: async (body) => startSession(await api<AuthResponse>('/api/auth/register', { body })),
    logout: () => { setSession(null); save('session', null); },
    setCustomer: (customer) => {
      if (!session) return;
      const next = { ...session, customer };
      setSession(next);
      const prev = load<{ exp: number } | null>('session', null);
      save('session', { ...next, exp: prev?.exp ?? Date.now() });
    },
  }), [session, ready, startSession]);

  return (
    <PluginsContext.Provider value={plugins}>
      <AuthContext.Provider value={auth}>
        <CartContext.Provider value={cart}>{children}</CartContext.Provider>
      </AuthContext.Provider>
    </PluginsContext.Provider>
  );
}
