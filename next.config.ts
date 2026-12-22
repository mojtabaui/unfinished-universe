import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The parent folder holds other projects with their own lockfiles.
  turbopack: { root: path.resolve(__dirname) },
};

export default nextConfig;
