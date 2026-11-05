import type { ReactNode } from 'react';
import { CmsBanners } from '@/components/cms/Cms';
import AutoRefresh from '@/components/providers/AutoRefresh';
import type { Category } from '@/lib/api';
import SiteFooter from './footer/SiteFooter';
import SiteHeader from './header/SiteHeader';
import MainNav from './nav/MainNav';
import AccountPanel from './panels/AccountPanel';
import CartPanel from './panels/CartPanel';
import InfoPanel from './panels/InfoPanel';
import SearchPanel from './panels/SearchPanel';
import ShopByCategoryPanel from './panels/ShopByCategoryPanel';

/**
 * The page frame every route is shown in: announcement strip, header, dark navigation bar, then three columns
 * (search and categories on the left, the page in the middle, cart / account / information on the right) and the footer.
 */
export default function MainTemplate({ children, categories, plugins, storeName }: { children: ReactNode; categories: Category[]; plugins: string[]; storeName: string }) {
  return (
    <div className="template">
      <AutoRefresh />
      <CmsBanners plugins={plugins} />
      <SiteHeader storeName={storeName} />
      <MainNav />
      <div className="columns">
        <aside className="col-left" aria-label="Browse">
          <SearchPanel />
          <ShopByCategoryPanel categories={categories} />
        </aside>
        <main className="col-main">{children}</main>
        <aside className="col-right" aria-label="Your shopping">
          <CartPanel />
          <AccountPanel />
          <InfoPanel plugins={plugins} />
        </aside>
      </div>
      <SiteFooter />
    </div>
  );
}
