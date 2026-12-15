import type { NextConfig } from "next";
import path from "node:path";

// Monorepo root (two levels up from apps/web). Pinned explicitly so Next.js
// doesn't guess it from stray lockfiles elsewhere on the machine.
const monorepoRoot = path.join(__dirname, "../..");

const nextConfig: NextConfig = {
  cacheComponents: true,
  transpilePackages: ["@stitchmate/design-system"],
  serverExternalPackages: ["@libsql/client", "libsql", "drizzle-orm"],
  outputFileTracingRoot: monorepoRoot,
  turbopack: {
    root: monorepoRoot,
  },
};

export default nextConfig;
