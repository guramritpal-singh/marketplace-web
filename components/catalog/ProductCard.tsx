import Link from 'next/link';
import type { Product } from '@/lib/api';
import { formatMoney } from '@/lib/format';

export default function ProductCard({ p }: { p: Product }) {
  return (
    <div className="card">
      <Link href={`/product/${p.id}`}><div className="img">{p.name}</div></Link>
      <h3><Link href={`/product/${p.id}`}>{p.name}</Link></h3>
      <p className="price">
        {formatMoney(p.price)}
        {p.onSale && p.listPrice != null && <s>{formatMoney(p.listPrice)}</s>}
      </p>
      <p className={`stock ${p.inStock ? 'in' : 'out'}`}>{p.inStock ? 'In stock' : 'Out of stock'}</p>
    </div>
  );
}

export function ProductGrid({ products, empty }: { products: Product[]; empty: string }) {
  if (products.length === 0) return <p>{empty}</p>;
  return <div className="grid">{products.map((p) => <ProductCard key={p.id} p={p} />)}</div>;
}
