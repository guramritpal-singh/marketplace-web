import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { loadedPluginIds, serverGet, type CmsPage } from '@/lib/api';

type Props = { params: Promise<{ slug: string }> };

async function load(slug: string): Promise<CmsPage> {
  if (!(await loadedPluginIds()).includes('cms')) notFound();
  return serverGet<CmsPage>(`/api/cms/pages/${encodeURIComponent(slug)}`);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return { title: (await load(slug)).title };
}

/** CMS bodies are plain text: paragraphs split on blank lines, rendered as text nodes (never as HTML). */
export default async function CmsPageRoute({ params }: Props) {
  const { slug } = await params;
  const page = await load(slug);
  const paragraphs = page.body.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);

  return (
    <article style={{ maxWidth: 720 }}>
      <h1>{page.title}</h1>
      {paragraphs.map((p, i) => <p key={i} style={{ whiteSpace: 'pre-line' }}>{p}</p>)}
      <p className="muted">Updated {new Date(page.updatedAt).toLocaleDateString()}</p>
    </article>
  );
}
