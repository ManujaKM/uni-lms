import { withSentryConfig } from "@sentry/nextjs/config";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  env: {
    // One variable for Sentry: the browser SDK gets the same DSN (a DSN is
    // public by design; it only allows sending events).
    NEXT_PUBLIC_SENTRY_DSN: process.env.SENTRY_DSN ?? "",
  },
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
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          // Our pages can't be framed by other sites (clickjacking).
          { key: "X-Frame-Options", value: "DENY" },
          {
            key: "Content-Security-Policy",
            value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'",
          },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), payment=()",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000",
          },
        ],
      },
    ];
  },
  async redirects() {
    return [
      // Old enroll URL (step 4).
      {
        source: "/courses/:slug/enroll",
        destination: "/enroll/:slug",
        permanent: true,
      },
      // Photo credits moved to /credits.
      { source: "/photo-credits", destination: "/credits", permanent: true },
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

export default withSentryConfig(nextConfig, {
  // Source map upload during `next build`: needs SENTRY_ORG, SENTRY_PROJECT and
  // SENTRY_AUTH_TOKEN (Vercel env). Without them the build still works.
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT,
  authToken: process.env.SENTRY_AUTH_TOKEN,
  silent: !process.env.CI,
  // Smaller browser bundle: no debug logging, no browser tracing (Speed
  // Insights measures page speed), no Session Replay code.
  bundleSizeOptimizations: {
    excludeDebugStatements: true,
    excludeTracing: { client: true, server: false },
    excludeReplayIframe: true,
    excludeReplayShadowDom: true,
    excludeReplayWorker: true,
  },
});
