import type { NextConfig } from "next";

// A plain object export: Hostinger merges its own `output: "standalone"` into it.
const nextConfig: NextConfig = {
  poweredByHeader: false,
  experimental: {
    // Post bodies are sent to server actions as JSON; images go through /api/uploads instead.
    serverActions: { bodySizeLimit: "4mb" },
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
};

export default nextConfig;
