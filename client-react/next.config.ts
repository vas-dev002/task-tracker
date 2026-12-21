import type { NextConfig } from 'next';

// node-api's origin. The screen proxies /api/* to it, so acceptance tests reach
// both the screen and the API at one base URL (.factory/runtime.yml).
const apiOrigin = process.env.API_ORIGIN ?? 'http://localhost:3000';

const nextConfig: NextConfig = {
  transpilePackages: ['@task-tracker/shared-react'],
  async rewrites() {
    return [{ source: '/api/:path*', destination: `${apiOrigin}/api/:path*` }];
  },
};

export default nextConfig;
