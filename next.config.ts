import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**" },
      { protocol: "http", hostname: "**" },
    ],
  },
  experimental: {
    // Prefetched `loading.tsx` boundaries are cached client-side for 5 minutes by default
    // (see staleTimes docs). That caching is what let one route's shimmer bleed into another
    // after navigating away — force every navigation to resolve its own fresh loading state.
    staleTimes: {
      dynamic: 0,
      static: 30,
    },
  },
};

export default nextConfig;
