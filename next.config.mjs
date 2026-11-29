/** @type {import('next').NextConfig} */
const nextConfig = {
  skipTrailingSlashRedirect: true,
  poweredByHeader: false,
  async headers() {
    return [{
      source: "/:path*",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "SAMEORIGIN" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Strict-Transport-Security", value: "max-age=31536000" },
      ],
    }];
  },
  // Database drivers run on the server only.
  serverExternalPackages: ["pg", "better-sqlite3"],
  experimental: {
    // Allows product/bundle photo uploads (up to 5 MB) from the admin panel.
    serverActions: { bodySizeLimit: "6mb" },
  },
};
export default nextConfig;
