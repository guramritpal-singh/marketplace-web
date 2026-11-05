import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import Providers from '@/components/providers/Providers';
import { loadStore, loadedPluginIds, serverGet, type Category } from '@/lib/api';
import MainTemplate from '@/template/MainTemplate';
import './globals.css';

export async function generateMetadata(): Promise<Metadata> {
  const store = await loadStore();
  return { title: { default: store.name, template: `%s | ${store.name}` }, description: `${store.name} online store` };
}

export const dynamic = 'force-dynamic';

export default async function RootLayout({ children }: { children: ReactNode }) {
  // Keep the shell rendering even if the backend is down; pages show their own errors.
  let categories: Category[] = [];
  try { categories = await serverGet<Category[]>('/api/categories'); } catch { /* backend unavailable */ }
  const plugins = await loadedPluginIds();
  const store = await loadStore();

  return (
    <html lang="en">
      <body>
        <Providers plugins={plugins}>
          <MainTemplate categories={categories} plugins={plugins} storeName={store.name}>{children}</MainTemplate>
        </Providers>
      </body>
    </html>
  );
}
