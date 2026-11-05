import Link from 'next/link';
import { ProductGrid } from '@/components/catalog/ProductCard';
import { loadedPluginIds, serverGet, type Product, type SearchPage } from '@/lib/api';

export const metadata = { title: 'Search' };

type Query = {
  q?: string; category?: string; minPrice?: string; maxPrice?: string; inStock?: string; sort?: string; page?: string;
};

const SORTS: [string, string][] = [
  ['relevance', 'Best match'], ['price_asc', 'Price: low to high'], ['price_desc', 'Price: high to low'], ['name', 'Name'],
];

/** Builds a /search link that keeps the current filters and changes only the given ones (undefined removes one). */
function href(current: Query, change: Partial<Record<keyof Query, string | undefined>>) {
  const merged: Query = { ...current, ...change };
  if (!('page' in change)) merged.page = undefined; // changing a filter or sort goes back to page 1
  const p = new URLSearchParams();
  (Object.entries(merged) as [string, string | undefined][]).forEach(([k, v]) => { if (v) p.set(k, v); });
  return `/search?${p.toString()}`;
}

export default async function SearchRoute({ searchParams }: { searchParams: Promise<Query> }) {
  const sp = await searchParams;
  const plugins = await loadedPluginIds();
  if (!plugins.includes('search')) return <BasicSearch q={sp.q ?? ''} />;

  const api = new URLSearchParams();
  (['q', 'category', 'minPrice', 'maxPrice', 'inStock', 'sort', 'page'] as const).forEach((k) => { if (sp[k]) api.set(k, sp[k]!); });
  const result = await serverGet<SearchPage>(`/api/search?${api.toString()}`);
  const products: Product[] = result.items;
  const pages = Math.max(1, Math.ceil(result.total / result.size));
  const sort = sp.sort ?? 'relevance';

  return (
    <>
      <h1>{sp.q ? `Results for "${sp.q}"` : 'All products'}</h1>
      <p className="muted">{result.total} product{result.total === 1 ? '' : 's'}
        {result.relaxed && ' (no product matched every word, showing partial matches)'}</p>

      <div className="search-layout" style={{ display: 'grid', gridTemplateColumns: 'minmax(180px, 220px) 1fr', gap: 24 }}>
        <aside aria-label="Filters">
          <h3>Category</h3>
          <ul style={{ listStyle: 'none', padding: 0 }}>
            {sp.category && <li><Link href={href(sp, { category: undefined })}>Any category</Link></li>}
            {result.facets.categories.map((c) => (
              <li key={c.id}>
                {c.id === sp.category ? <strong>{c.name}</strong> : <Link href={href(sp, { category: c.id })}>{c.name}</Link>}
                {' '}<span className="muted">({c.count})</span>
              </li>
            ))}
          </ul>

          <h3>Price</h3>
          <ul style={{ listStyle: 'none', padding: 0 }}>
            {(sp.minPrice || sp.maxPrice) && <li><Link href={href(sp, { minPrice: undefined, maxPrice: undefined })}>Any price</Link></li>}
            {result.facets.priceRanges.map((r) => {
              const max = r.max == null ? undefined : (r.max - 0.01).toFixed(2); // bucket upper bound is exclusive
              const active = sp.minPrice === String(r.min) && sp.maxPrice === max;
              return (
                <li key={r.label}>
                  {active ? <strong>{r.label}</strong> : <Link href={href(sp, { minPrice: String(r.min), maxPrice: max })}>{r.label}</Link>}
                  {' '}<span className="muted">({r.count})</span>
                </li>
              );
            })}
          </ul>

          <h3>Availability</h3>
          <p>
            {sp.inStock === 'true'
              ? <Link href={href(sp, { inStock: undefined })}>✓ In stock only (clear)</Link>
              : <Link href={href(sp, { inStock: 'true' })}>Show in stock only</Link>}
          </p>
        </aside>

        <section>
          <p>
            Sort:{' '}
            {SORTS.map(([value, label]) => (
              <span key={value} style={{ marginRight: 12 }}>
                {sort === value ? <strong>{label}</strong> : <Link href={href(sp, { sort: value })}>{label}</Link>}
              </span>
            ))}
          </p>
          <ProductGrid products={products} empty="No products match your search and filters." />
          {pages > 1 && (
            <p style={{ marginTop: 16 }}>
              {result.page > 0 && <Link href={href(sp, { page: String(result.page - 1) })}>&larr; Previous</Link>}
              {' '}Page {result.page + 1} of {pages}{' '}
              {result.page + 1 < pages && <Link href={href(sp, { page: String(result.page + 1) })}>Next &rarr;</Link>}
            </p>
          )}
        </section>
      </div>
    </>
  );
}

/** Fallback when the search plugin is not installed: the core's simple keyword search. */
async function BasicSearch({ q }: { q: string }) {
  const products = q.trim() ? await serverGet<Product[]>(`/api/products?q=${encodeURIComponent(q)}`) : [];
  return (
    <>
      <h1>Search results</h1>
      {!q.trim()
        ? <p>Enter a search term above.</p>
        : <ProductGrid products={products} empty={`No products match "${q}".`} />}
    </>
  );
}
