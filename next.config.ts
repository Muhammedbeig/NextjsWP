import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  experimental: {
    // Post bodies are sent to server actions as JSON; images go through /api/uploads instead.
    serverActions: { bodySizeLimit: "4mb" },
  },
};

export default nextConfig;
