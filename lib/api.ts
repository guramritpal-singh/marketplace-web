import { notFound } from 'next/navigation';

// ---- types mirroring the backend DTOs ----
export type Category = { id: string; name: string; description: string | null; parentId: string | null; children: Category[] };
export type Product = {
  id: string; name: string; description: string | null; price: number; listPrice: number | null;
  onSale: boolean; inStock: boolean; quantityOnHand: number; categoryIds: string[];
};
/** Which store this app is, from the backend's storefront.store.id / storefront.store.name. */
export type StoreInfo = { id: string; name: string };
export type Shipping = { name: string; email: string; address: string; city: string; postalCode: string; country: string };
export type QuoteLine = { productId: string; name: string; unitPrice: number; quantity: number; lineTotal: number; available: boolean };
export type Adjustment = { code: string; description: string; amount: number };
export type Quote = { lines: QuoteLine[]; subtotal: number; adjustments: Adjustment[]; total: number };
export type OrderItem = { productId: string; productName: string; quantity: number; unitPrice: number; lineTotal: number };
export type Order = {
  id: number; status: string; placedAt: string; grandTotal: number; shipping: Shipping;
  items: OrderItem[]; adjustments: Adjustment[];
  channel: string; paymentStatus: string; paymentMethod: string | null; paymentReference: string | null;
};
export type PaymentMethod = { id: string; name: string; hint: string };
// ---- optional features contributed by backend plugins ----
export type PluginView = { id: string; name: string; version: string; description: string };
export type Review = { id: number; author: string; rating: number; comment: string | null; verifiedPurchase: boolean; createdAt: string };
export type ReviewSummary = { averageRating: number; count: number; reviews: Review[] };
// search plugin
export type SearchItem = Product & { score: number };
export type CategoryFacet = { id: string; name: string; count: number };
export type PriceFacet = { label: string; min: number; max: number | null; count: number };
export type SearchPage = {
  total: number; page: number; size: number; relaxed: boolean; items: SearchItem[];
  facets: { categories: CategoryFacet[]; priceRanges: PriceFacet[] };
};
// cms plugin
export type CmsPageSummary = { slug: string; title: string };
export type CmsPage = { slug: string; title: string; body: string; updatedAt: string };
export type CmsBanner = { id: number; text: string; linkUrl: string | null };
export type Customer = {
  id: number; email: string; firstName: string; lastName: string;
  address: string | null; city: string | null; postalCode: string | null; country: string | null;
};
export type AuthResponse = { token: string; expiresInSeconds: number; customer: Customer };

// ---- server components: call the backend directly ----
const SERVER_API = process.env.API_URL ?? 'http://localhost:8080';

export async function serverGet<T>(path: string): Promise<T> {
  const res = await fetch(`${SERVER_API}${path}`, { cache: 'no-store' });
  if (res.status === 404) notFound();
  if (!res.ok) throw new Error(`Backend ${path} failed with ${res.status}`);
  return res.json() as Promise<T>;
}

/** The store this app is. Falls back to a generic name if the backend is unreachable, so the shell still renders. */
export async function loadStore(): Promise<StoreInfo> {
  try {
    const res = await fetch(`${SERVER_API}/api/store`, { cache: 'no-store' });
    if (res.ok) return (await res.json()) as StoreInfo;
  } catch { /* backend unavailable */ }
  return { id: '', name: 'Online Store' };
}

/** Ids of the plugins the backend has loaded. Empty if the backend is unreachable, so the shell still renders. */
export async function loadedPluginIds(): Promise<string[]> {
  try {
    const res = await fetch(`${SERVER_API}/api/plugins`, { cache: 'no-store' });
    return res.ok ? ((await res.json()) as PluginView[]).map((p) => p.id) : [];
  } catch { return []; }
}

// ---- browser: same-origin /api (proxied by next.config.mjs) ----
export class ApiError extends Error {
  constructor(public status: number, message: string, public fieldErrors: Record<string, string> = {}) {
    super(message);
  }
}

export async function api<T>(path: string, opts: { method?: string; body?: unknown; token?: string | null } = {}): Promise<T> {
  const res = await fetch(path, {
    method: opts.method ?? (opts.body ? 'POST' : 'GET'),
    headers: {
      ...(opts.body ? { 'Content-Type': 'application/json' } : {}),
      ...(opts.token ? { Authorization: `Bearer ${opts.token}` } : {}),
    },
    body: opts.body ? JSON.stringify(opts.body) : undefined,
    cache: 'no-store',
  });
  if (!res.ok) {
    let detail = res.status === 401 ? 'Please log in again.' : `Request failed (${res.status})`;
    let fields: Record<string, string> = {};
    try {
      const p = await res.json();
      if (p.detail) detail = p.detail;
      if (p.errors) fields = p.errors;
    } catch { /* empty body */ }
    throw new ApiError(res.status, detail, fields);
  }
  return res.status === 204 ? (undefined as T) : ((await res.json()) as T);
}
