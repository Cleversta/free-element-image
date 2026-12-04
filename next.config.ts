import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";

// Public artwork paths are not content-hashed, so cache them for a day and
// allow a week of stale-while-revalidate rather than marking them immutable.
const publicAssetCache = [
  {
    key: "Cache-Control",
    value: "public, max-age=86400, stale-while-revalidate=604800",
  },
];

// Separate development output so production builds do not disrupt the open editor.
export default function nextConfig(phase: string): NextConfig {
  return {
    outputFileTracingIncludes: { "/api/publish": ["./public/assets/**/*"] },
    distDir: phase === PHASE_DEVELOPMENT_SERVER ? ".next-dev" : ".next",
    async headers() {
      return [
        "/assets/:path*",
        "/starter-previews/:path*",
        "/logo.png",
        "/logo-96.png",
        "/apple-touch-icon.png",
        "/social-preview.jpg",
      ].map((source) => ({ source, headers: publicAssetCache }));
    },
  };
}
