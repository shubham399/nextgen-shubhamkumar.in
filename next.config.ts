import type { NextConfig } from "next";
import path from "path";

// curl gets the plain-text TUI version of these pages.
const TUI_PATHS = [
  "/",
  "/blogs",
  "/blogs/:path+",
  "/dashboard",
  "/health",
  "/consulting",
];

const nextConfig: NextConfig = {
  outputFileTracingRoot: path.join(__dirname),
  // Rewrites run in Vercel's router, not in a function, so they do not count as function runs.
  // They replace a middleware (ran on every page view) and a /relay route (ran on every analytics event).
  async rewrites() {
    return {
      beforeFiles: TUI_PATHS.map((source) => ({
        source,
        has: [
          {
            type: "header" as const,
            key: "user-agent",
            value: ".*[Cc][Uu][Rr][Ll].*",
          },
        ],
        destination: source === "/" ? "/tui" : `/tui${source}`,
      })),
      afterFiles: [],
      // Mixpanel through our own domain, so ad blockers that block mixpanel.com do not drop it.
      fallback: [
        {
          source: "/relay/:path*",
          destination: "https://api-eu.mixpanel.com/:path*/",
        },
      ],
    };
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "avatars.githubusercontent.com" },
      { protocol: "https", hostname: "utfs.io" },
      { protocol: "https", hostname: "nez3hko8fm.ufs.sh" },
      { protocol: "https", hostname: "portal.airfi.aero" },
      { protocol: "https", hostname: "sandbox.picasso.juspay.in" },
      { protocol: "https", hostname: "cdn.cutshort.io" },
      { protocol: "https", hostname: "upload.wikimedia.org" },
      { protocol: "https", hostname: "companieslogo.com" },
      { protocol: "https", hostname: "www.shubhkumar.in" },
      { protocol: "https", hostname: "imagedelivery.net" },
    ],
  },
};

export default nextConfig;
