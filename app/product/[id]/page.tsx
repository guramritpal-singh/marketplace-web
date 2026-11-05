import type { Metadata } from 'next';
import AddToCart from '@/components/cart/AddToCart';
import Reviews from '@/components/reviews/Reviews';
import { loadedPluginIds, serverGet, type Product } from '@/lib/api';
import { formatMoney } from '@/lib/format';

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const p = await serverGet<Product>(`/api/products/${encodeURIComponent(id)}`);
  return { title: p.name, description: p.description ?? undefined };
}

export default async function ProductPage({ params }: Props) {
  const { id } = await params;
  const [p, plugins] = await Promise.all([
    serverGet<Product>(`/api/products/${encodeURIComponent(id)}`),
    loadedPluginIds(),
  ]);

  return (
    <>
      <div className="two">
        <div className="img" style={{ height: 280 }}>{p.name}</div>
        <div>
          <h1>{p.name}</h1>
          <p className="muted">Item # {p.id}</p>
          <p className="price">
            {formatMoney(p.price)}
            {p.onSale && p.listPrice != null && <s>{formatMoney(p.listPrice)}</s>}
          </p>
          {p.description && <p>{p.description}</p>}
          <p className={`stock ${p.inStock ? 'in' : 'out'}`}>{p.inStock ? `${p.quantityOnHand} in stock` : 'Out of stock'}</p>
          <br />
          {p.inStock && <AddToCart productId={p.id} maxQty={p.quantityOnHand} />}
        </div>
      </div>
      {/* Only present when the backend has the reviews plugin installed */}
      {plugins.includes('reviews') && <Reviews productId={p.id} />}
    </>
  );
}
