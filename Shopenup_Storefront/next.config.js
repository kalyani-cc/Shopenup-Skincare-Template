/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "http",
        hostname: "localhost",
        port: "9000",
      },
    ],
    unoptimized: true,
  },
  async redirects() {
    return [
      {
        source: "/order_return/:id",
        destination: "/order-return/:id",
        permanent: true,
      },
      {
        source: "/auth/forgot-password",
        destination: "/forgot-password",
        permanent: false,
      },
      {
        source: "/login",
        destination: "/account-login",
        permanent: false,
      },
    ];
  },
};

module.exports = nextConfig;
