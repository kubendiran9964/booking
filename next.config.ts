import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: 'export',
  trailingSlash: true,
  images: {
    unoptimized: true
  },
  // Disable server-side features for static export
  eslint: {
    // Build ignoring ESLint errors
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
