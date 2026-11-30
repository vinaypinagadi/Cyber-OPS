import path from 'node:path';
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  serverExternalPackages: ['better-sqlite3', 'argon2'],
  turbopack: {
    root: path.resolve(__dirname),
  },
};

export default nextConfig;
