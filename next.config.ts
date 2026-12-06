import fs from 'node:fs';
import path from 'node:path';
import type { NextConfig } from 'next';

const monorepoRoot = path.join(__dirname, '..');
const outputFileTracingRoot = fs.existsSync(path.join(monorepoRoot, 'package-lock.json'))
  ? monorepoRoot
  : __dirname;

const nextConfig: NextConfig = {
  ...(process.env.NEXT_OUTPUT === 'standalone' ? { output: 'standalone' as const } : {}),
  outputFileTracingRoot,
  poweredByHeader: false,
  reactStrictMode: true,
};

export default nextConfig;
