import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

const nextConfig: NextConfig = {
  async rewrites() {
    const backendUrl = process.env.BACKEND_URL ?? "http://localhost:3001";

    return [
      {
        source: "/api/packages",
        destination: `${backendUrl}/api/packages`,
      },
      {
        source: "/api/packages/:slug/quote",
        destination: `${backendUrl}/api/packages/:slug/quote`,
      },
      {
        source: "/api/staff/services",
        destination: `${backendUrl}/api/staff/services`,
      },
      {
        source: "/api/staff/services/:slug/booking",
        destination: `${backendUrl}/api/staff/services/:slug/booking`,
      },
      {
        source: "/api/staff/services/:slug",
        destination: `${backendUrl}/api/staff/services/:slug`,
      },
      {
        source: "/api/staff/packages",
        destination: `${backendUrl}/api/staff/packages`,
      },
      {
        source: "/api/staff/packages/:slug",
        destination: `${backendUrl}/api/staff/packages/:slug`,
      },
      {
        source: "/api/staff/packages/:slug/fees",
        destination: `${backendUrl}/api/staff/packages/:slug/fees`,
      },
      {
        source: "/api/staff/packages/:slug/publication",
        destination: `${backendUrl}/api/staff/packages/:slug/publication`,
      },
      {
        source: "/api/bookings",
        destination: `${backendUrl}/api/bookings`,
      },
      {
        source: "/api/staff/bookings/:id/review",
        destination: `${backendUrl}/api/staff/bookings/:id/review`,
      },
      {
        source: "/api/staff/bookings/:id/references",
        destination: `${backendUrl}/api/staff/bookings/:id/references`,
      },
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
