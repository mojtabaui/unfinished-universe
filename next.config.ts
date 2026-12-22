import path from "node:path";
import type { NextConfig } from "next";

// Set by the Pages workflow: the site is a static export served under a subfolder.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH;

const nextConfig: NextConfig = {
  ...(basePath && {
    basePath,
    output: "export" as const,
    trailingSlash: true,
    images: { unoptimized: true },
  }),
  // The parent folder holds other projects with their own lockfiles.
  turbopack: { root: path.resolve(__dirname) },
};

export default nextConfig;
