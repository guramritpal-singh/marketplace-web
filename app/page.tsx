import { ProductGrid } from '@/components/catalog/ProductCard';
import { serverGet, type Product } from '@/lib/api';
import Panel from '@/template/panels/Panel';

export default async function Home() {
  const featured = await serverGet<Product[]>('/api/products/featured');
  return (
    <Panel title="Featured products"><ProductGrid products={featured} empty="No products yet." /></Panel>
  );
}
