import path from "path";
import { fileURLToPath } from "url";
import type { NextConfig } from "next";

const projectDir = path.dirname(fileURLToPath(import.meta.url));

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  productionBrowserSourceMaps: false,
  async headers() {
    if (process.env.NODE_ENV !== "production") return [];
    return [{
      source: "/(.*)",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "Referrer-Policy", value: "no-referrer" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
        { key: "Content-Security-Policy", value: [
          "default-src 'self'", "base-uri 'none'", "frame-ancestors 'none'",
          "object-src 'none'", "form-action 'none'", "frame-src 'none'",
          "script-src 'self' 'unsafe-inline'", "style-src 'self' 'unsafe-inline'",
          "img-src 'self' data: blob:", "font-src 'self' data:", "worker-src 'self' blob:",
          "media-src 'self' blob:", "connect-src 'self' blob: data:"
        ].join("; ") },
      ]
    }];
  },
  devIndicators: false,
  transpilePackages: ["three"],
  turbopack: {
    root: projectDir,
  },
  outputFileTracingRoot: projectDir,
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
