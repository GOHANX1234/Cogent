import type { NextConfig } from "next";

const replitDomain = process.env.REPLIT_DEV_DOMAIN ?? "";

const nextConfig: NextConfig = {
  turbopack: {},
  allowedDevOrigins: replitDomain
    ? [replitDomain, `*.${replitDomain}`, "*.replit.dev", "*.sisko.replit.dev"]
    : [],
};

export default nextConfig;
