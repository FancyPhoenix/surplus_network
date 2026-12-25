import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
    // Shop registration uploads a photo, so allow more than the 1MB default.
    serverActions: { bodySizeLimit: "5mb" },
  },
  // Terms and privacy copy lives in terms.txt and is read by server components.
  outputFileTracingIncludes: {
    "/*": ["./terms.txt"],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
