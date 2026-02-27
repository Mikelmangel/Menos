import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  transpilePackages: ["@repo/db", "@repo/types"],
  experimental: {
    serverComponentsExternalPackages: ["@prisma/client"],
  },
}

export default nextConfig
