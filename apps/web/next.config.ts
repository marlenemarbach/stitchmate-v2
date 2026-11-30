import path from "node:path";
import type { NextConfig } from "next";

// Monorepo root (two levels up from apps/web). Pinned explicitly so Next.js
// doesn't guess it from stray lockfiles elsewhere on the machine.
const monorepoRoot = path.join(__dirname, "../..");

const nextConfig: NextConfig = {
  cacheComponents: true,
  serverExternalPackages: ["@libsql/client", "libsql", "drizzle-orm"],
  outputFileTracingRoot: monorepoRoot,
  turbopack: {
    root: monorepoRoot,
  },
};

export default nextConfig;
