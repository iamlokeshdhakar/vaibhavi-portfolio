import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Every page is static, so `npm run build` writes a plain site to /out
  // that any host can serve.
  output: "export",
  images: { unoptimized: true },
  reactStrictMode: true,
};

export default nextConfig;
