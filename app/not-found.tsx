import Link from 'next/link';

export default function NotFound() {
  return (
    <>
      <h1>Not found</h1>
      <p>We could not find what you were looking for.</p>
      <p><Link href="/">Back to the store</Link></p>
    </>
  );
}
