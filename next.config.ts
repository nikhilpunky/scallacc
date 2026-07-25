import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  allowedDevOrigins: ['72.61.171.147', 'cloudaccs.cyberpunk.co.in', 'superaihosting.deploidx.com'],
  serverExternalPackages: ['better-sqlite3'],
  async rewrites() {
    return [
      {
        source: '/api/spanel/:path*',
        destination: 'https://cloud-02951c.managed-vps.net/spanel/:path*',
      },
    ];
  },
  webpack: (config: any) => {
    config.watchOptions = {
      poll: 1000,
      aggregateTimeout: 300,
    };
    return config;
  },
  turbopack: {},
} as any;

export default nextConfig;
