/** @type {import('next').NextConfig} */
const API_URL = process.env.API_URL ?? 'http://localhost:8080';

// Dev only: `next dev` refuses the scripts and hot-reload socket it serves to any host other than localhost, so a page opened
// by IP address (http://192.168.x.x:3000) is shown but never becomes interactive: Add to cart, the cart and checkout do nothing.
// Private LAN addresses are allowed by default; add more hosts with ALLOWED_DEV_ORIGINS=host1,host2 (restart `next dev`).
const extraDevOrigins = (process.env.ALLOWED_DEV_ORIGINS ?? '').split(',').map((h) => h.trim()).filter(Boolean);

const nextConfig = {
  allowedDevOrigins: ['192.168.*.*', '10.*.*.*', ...extraDevOrigins],
  // Browser code calls same-origin /api/*; Next proxies it to the Spring Boot backend (no CORS, one origin).
  async rewrites() {
    return [{ source: '/api/:path*', destination: `${API_URL}/api/:path*` }];
  },
};

export default nextConfig;
