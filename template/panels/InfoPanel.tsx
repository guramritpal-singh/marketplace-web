import Link from 'next/link';
import { serverGet, type CmsPageSummary } from '@/lib/api';
import Panel from './Panel';

/** Links to the published pages of the CMS plugin. Renders nothing without the plugin or without pages. */
export default async function InfoPanel({ plugins }: { plugins: string[] }) {
  if (!plugins.includes('cms')) return null;
  let pages: CmsPageSummary[] = [];
  try { pages = await serverGet<CmsPageSummary[]>('/api/cms/pages'); } catch { return null; }
  if (pages.length === 0) return null;
  return (
    <Panel title="Information">
      <ul className="tree">
        {pages.map((p) => <li key={p.slug}><Link href={`/pages/${p.slug}`}>{p.title}</Link></li>)}
      </ul>
    </Panel>
  );
}
