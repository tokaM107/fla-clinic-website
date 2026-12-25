import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

const nextConfig: NextConfig = {
  async rewrites() {
    const backendUrl = process.env.BACKEND_URL ?? "http://localhost:3001";

    return [
      {
        source: "/api/staff/horses",
        destination: `${backendUrl}/api/staff/horses`,
      },
      {
        source: "/api/auth/sign-in",
        destination: `${backendUrl}/api/auth/sign-in`,
      },
      {
        source: "/api/auth/sign-out",
        destination: `${backendUrl}/api/auth/sign-out`,
      },
    ];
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

export default withNextIntl(nextConfig);
