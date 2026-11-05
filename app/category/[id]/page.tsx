import Link from 'next/link';
import { ProductGrid } from '@/components/catalog/ProductCard';
import { serverGet, type Category, type Product } from '@/lib/api';

export default async function CategoryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [category, products] = await Promise.all([
    serverGet<Category>(`/api/categories/${encodeURIComponent(id)}`),
    serverGet<Product[]>(`/api/categories/${encodeURIComponent(id)}/products`),
  ]);

  return (
    <>
      {category.parentId && <p><Link href={`/category/${category.parentId}`}>&larr; Back to parent</Link></p>}
      <h1>{category.name}</h1>
      {category.description && <p>{category.description}</p>}
      {category.children.length > 0 && (
        <p>Subcategories: {category.children.map((c) => <span key={c.id}><Link href={`/category/${c.id}`}>{c.name}</Link>{' '}</span>)}</p>
      )}
      <ProductGrid products={products} empty="No products in this category." />
    </>
  );
}
