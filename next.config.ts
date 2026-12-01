import type { NextConfig } from "next";

const isHttpsSite = process.env.SITE_URL?.startsWith("https://") ?? false;
const isDev = process.env.NODE_ENV !== "production";

const SECURITY_HEADERS = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      "base-uri 'self'",
      "object-src 'none'",
      "frame-ancestors 'self'",
      `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' data: https://fonts.gstatic.com",
      "img-src 'self' data: blob: https:",
      "connect-src 'self' https:",
    ].join("; "),
  },
  ...(isHttpsSite ? [{ key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" }] : []),
];

// A plain object export: Hostinger merges its own `output: "standalone"` into it.
const nextConfig: NextConfig = {
  poweredByHeader: false,
  experimental: {
    // Post bodies are sent to server actions as JSON; images go through /api/uploads instead.
    serverActions: { bodySizeLimit: "4mb" },
    inlineCss: true,
  },
  images: {
    // Responsive sizes of uploaded images, made on first request and cached on disk.
    // WebP only (AVIF costs much more CPU) and few widths, to keep CPU and files low on shared hosting.
    localPatterns: [{ pathname: "/uploads/**", search: "" }],
    formats: ["image/webp"],
    deviceSizes: [640, 828, 1080, 1600],
    imageSizes: [64, 160, 320, 480],
    minimumCacheTTL: 31_536_000,
    qualities: [75],
  },
  async headers() {
    return [{ source: "/(.*)", headers: SECURITY_HEADERS }];
  },
};

export default nextConfig;
