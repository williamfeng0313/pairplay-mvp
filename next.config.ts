import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  async redirects() {
    return [{
      source: "/:path*",
      has: [{ type: "host", value: "www[.]twolumi[.]com" }],
      destination: "https://twolumi.com/:path*",
      permanent: true,
    }];
  }
};

export default nextConfig;
