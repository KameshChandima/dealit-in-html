import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "cdn.shopify.com" },
      { protocol: "https", hostname: "www.jurawatches.co.uk" },

      // ✅ add this
      { protocol: "https", hostname: "images.unsplash.com" },
    ],
  },
};

export default nextConfig;
