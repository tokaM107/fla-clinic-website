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
      {
        source: "/api/bookings",
        destination: `${backendUrl}/api/bookings`,
      },
      {
        source: "/api/bookings/:bookingId/payments",
        destination: `${backendUrl}/api/bookings/:bookingId/payments`,
      },
      {
        source: "/api/account/bookings/:bookingId/payment",
        destination: `${backendUrl}/api/account/bookings/:bookingId/payment`,
      },
      {
        source: "/api/payment-attempts/:attemptId/fake-outcome",
        destination: `${backendUrl}/api/payment-attempts/:attemptId/fake-outcome`,
      },
      {
        source: "/api/payments/webhooks/fake",
        destination: `${backendUrl}/api/payments/webhooks/fake`,
      },
      {
        source: "/api/staff/bookings/:bookingId/approve",
        destination: `${backendUrl}/api/staff/bookings/:bookingId/approve`,
      },
      {
        source: "/api/staff/bookings/:bookingId/invoice/retry",
        destination: `${backendUrl}/api/staff/bookings/:bookingId/invoice/retry`,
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
