import Link from 'next/link';

/** Top band: logo on the left, the store's name in the middle. (The cart lives in the right-hand Cart summary panel.) */
export default function SiteHeader({ storeName }: { storeName: string }) {
  return (
    <header className="site-header">
      <Link className="site-logo" href="/" aria-label="Storefront home">
        <svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true">
          <rect width="48" height="48" rx="10" fill="var(--accent)" />
          <path d="M12 16h24l-3 16H15z" fill="none" stroke="#fff" strokeWidth="3" strokeLinejoin="round" />
          <circle cx="19" cy="38" r="2.5" fill="#fff" />
          <circle cx="31" cy="38" r="2.5" fill="#fff" />
        </svg>
        <span>Storefront</span>
      </Link>
      <div className="site-title">
        <p className="site-name">{storeName}</p>
      </div>
    </header>
  );
}
