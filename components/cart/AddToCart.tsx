'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useCart } from '@/components/providers/Providers';

export default function AddToCart({ productId, maxQty }: { productId: string; maxQty: number }) {
  const { add } = useCart();
  const router = useRouter();
  const [qty, setQty] = useState(1);

  return (
    <form
      onSubmit={(e) => { e.preventDefault(); add(productId, qty); router.push('/cart'); }}
      style={{ display: 'flex', gap: 8 }}
    >
      <input
        type="number" min={1} max={Math.max(1, maxQty)} value={qty} aria-label="Quantity" style={{ width: 80 }}
        onChange={(e) => setQty(Math.min(Math.max(1, Number(e.target.value) || 1), Math.max(1, maxQty)))}
      />
      <button type="submit">Add to cart</button>
    </form>
  );
}
