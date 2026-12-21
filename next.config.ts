import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  experimental: {
    serverActions: {
      // Deposit slips are up to 5 MB (plus the form fields).
      bodySizeLimit: "6mb",
    },
  },
  images: {
    // Course thumbnails stored in Supabase Storage.
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.supabase.co",
        pathname: "/storage/v1/object/**",
      },
    ],
  },
  partialPrefetching: true,
  async redirects() {
    return [
      // Old enroll URL (step 4).
      {
        source: "/courses/:slug/enroll",
        destination: "/enroll/:slug",
        permanent: true,
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
