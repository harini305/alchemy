/** @type {import('next').NextConfig} */
const longCache = [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }];

const nextConfig = {
  // Images are pre-sized WebP files; no Vercel image transformations.
  images: { unoptimized: true },
  async headers() {
    return [
      { source: '/images/:path*', headers: longCache },
      { source: '/fonts/:path*', headers: longCache },
      { source: '/favicon.png', headers: [{ key: 'Cache-Control', value: 'public, max-age=604800' }] },
    ];
  },
};

export default nextConfig;
