import { serverGet, type ReviewSummary } from '@/lib/api';
import { formatDate } from '@/lib/format';
import ReviewForm from '@/components/reviews/ReviewForm';

const stars = (n: number) => '★'.repeat(n) + '☆'.repeat(5 - n);

/** Server component; the page only renders it when the backend has the "reviews" plugin loaded. */
export default async function Reviews({ productId }: { productId: string }) {
  const summary = await serverGet<ReviewSummary>(`/api/products/${encodeURIComponent(productId)}/reviews`);

  return (
    <section style={{ marginTop: 32 }}>
      <h2>Reviews</h2>
      {summary.count > 0
        ? <p><strong>{summary.averageRating.toFixed(1)}</strong> / 5 · {summary.count} review{summary.count === 1 ? '' : 's'}</p>
        : <p className="muted">No reviews yet.</p>}
      {summary.reviews.map((r) => (
        <div key={r.id} className="card" style={{ marginBottom: 12 }}>
          <div aria-label={`${r.rating} out of 5 stars`}>{stars(r.rating)}{r.verifiedPurchase && <span className="stock in"> · Verified purchase</span>}</div>
          {r.comment && <p>{r.comment}</p>}
          <p className="muted">{r.author} · {formatDate(r.createdAt)}</p>
        </div>
      ))}
      <ReviewForm productId={productId} />
    </section>
  );
}
