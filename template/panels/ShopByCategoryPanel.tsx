import CategoryShowcase from '@/components/catalog/CategoryShowcase';
import type { Category } from '@/lib/api';
import Panel from './Panel';

/** Left-pane category browser: a card per top-level category with some of its products and a link to the rest. */
export default function ShopByCategoryPanel({ categories }: { categories: Category[] }) {
  return (
    <Panel title="Shop by category">
      <CategoryShowcase categories={categories} />
    </Panel>
  );
}
