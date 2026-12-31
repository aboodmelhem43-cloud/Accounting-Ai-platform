import type { NextConfig } from "next";
import { withSentryConfig } from "@sentry/nextjs";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      bodySizeLimit: "10mb",
    },
  },
  images: {
    remotePatterns: [],
  },
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.mohasabai.com" }],
        destination: "https://mohasabai.com/:path*",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          // CSP is set dynamically in middleware.ts with a per-request nonce.
          // Do NOT add a static CSP here — two CSP headers are enforced as an
          // intersection by browsers, which would block the nonce-based inline scripts.
        ],
      },
    ];
  },
};

export default withSentryConfig(nextConfig, {
  // Sentry org + project are read from SENTRY_ORG and SENTRY_PROJECT env vars
  // Source maps are uploaded only when SENTRY_AUTH_TOKEN is set (CI/CD)
  silent: true,
  // Disable auto-instrumentation of route handlers — it conflicts with `export const dynamic`
  autoInstrumentServerFunctions: false,
});
