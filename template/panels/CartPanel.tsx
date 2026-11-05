'use client';

import Link from 'next/link';
import PromoBox from '@/components/cart/PromoBox';
import { useCart } from '@/components/providers/Providers';
import Panel from './Panel';

/** Cart summary for the right column: what is in the cart, links to it, and the promo code box when that plugin is on. */
export default function CartPanel() {
  const { items, count, ready } = useCart();
  return (
    <Panel title="Cart summary">
      {!ready || count === 0 ? <p>Shopping cart empty</p> : (
        <>
          <p>{count} item{count === 1 ? '' : 's'} in {items.length} line{items.length === 1 ? '' : 's'}</p>
          <p className="stack-row">
            <Link className="btn secondary" href="/cart">View cart</Link>
            <Link className="btn" href="/checkout">Checkout</Link>
          </p>
        </>
      )}
      <PromoBox />
    </Panel>
  );
}
