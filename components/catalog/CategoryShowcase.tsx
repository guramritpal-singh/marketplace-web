import Link from 'next/link';
import { serverGet, type Category, type Product } from '@/lib/api';

/** Home page showcase: a card per top-level category with a few of its products and a link to the rest. */
export default async function CategoryShowcase({ categories, perCategory = 4 }: { categories: Category[]; perCategory?: number }) {
  const cards = await Promise.all(categories.map(async (c) => {
    let products: Product[] = [];
    try { products = await serverGet<Product[]>(`/api/categories/${encodeURIComponent(c.id)}/products`); } catch { /* show the card without products */ }
    return { category: c, products };
  }));
  if (cards.length === 0) return <p className="muted">No categories yet.</p>;
  return (
    <div className="showcase">
      {cards.map(({ category, products }) => (
        <div className="showcase-card" key={category.id}>
          <Link className="showcase-title" href={`/category/${category.id}`}>{category.name}</Link>
          <ul>
            {products.slice(0, perCategory).map((p) => <li key={p.id}><Link href={`/product/${p.id}`}>{p.name}</Link></li>)}
            {products.length > perCategory && <li><Link href={`/category/${category.id}`}>More…</Link></li>}
          </ul>
        </div>
      ))}
    </div>
  );
}
