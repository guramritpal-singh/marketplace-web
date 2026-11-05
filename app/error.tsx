'use client';

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <>
      <h1>Something went wrong</h1>
      <p className="muted">The store backend may be unavailable. Check that the API is running, then try again.</p>
      <button onClick={reset}>Try again</button>
    </>
  );
}
