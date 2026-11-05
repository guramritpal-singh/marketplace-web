import Link from 'next/link';
import { serverGet, type CmsBanner } from '@/lib/api';

/** Defense in depth: the backend already validates, but only ever render site-relative or https links. */
function safeLink(url: string | null): { href: string; external: boolean } | null {
  if (!url) return null;
  if (/^\/(?!\/)\S*$/.test(url)) return { href: url, external: false };
  if (/^https:\/\/[^\s/]\S*$/.test(url)) return { href: url, external: true };
  return null;
}

/** Announcement strip(s) from the cms plugin. Renders nothing if the plugin is absent or has no banners. */
export async function CmsBanners({ plugins }: { plugins: string[] }) {
  if (!plugins.includes('cms')) return null;
  let banners: CmsBanner[] = [];
  try { banners = await serverGet<CmsBanner[]>('/api/cms/banners'); } catch { return null; }
  if (banners.length === 0) return null;

  return (
    <div className="banners" role="region" aria-label="Announcements">
      {banners.map((b) => {
        const link = safeLink(b.linkUrl);
        if (!link) return <p key={b.id}>{b.text}</p>;
        return (
          <p key={b.id}>
            {link.external
              ? <a href={link.href} rel="noopener noreferrer" target="_blank">{b.text}</a>
              : <Link href={link.href}>{b.text}</Link>}
          </p>
        );
      })}
    </div>
  );
}
