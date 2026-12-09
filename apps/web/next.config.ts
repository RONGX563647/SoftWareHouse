import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  reactStrictMode: true,
  serverExternalPackages: ["@prisma/client"],
  transpilePackages: [
    "@softfactory/core",
    "@softfactory/contracts",
    "@softfactory/db",
    "@softfactory/ui",
  ],
};

export default nextConfig;
