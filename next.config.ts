import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["pg", "node:sqlite"],
  images: {
    unoptimized: false,
  },
  poweredByHeader: false,
};

export default nextConfig;
