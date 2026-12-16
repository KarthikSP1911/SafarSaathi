import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // The landing page and menus link to sections that were never built.
  async redirects() {
    const targets: Record<string, string[]> = {
      "/destinations": ["explore"],
      "/tickets": ["search", "map"],
      "/travel-services": ["experiences"],
      "/chatbot": ["assistant"],
      "/memories": ["memory"],
      "/translate": ["native"],
      "/": ["about", "blog", "careers", "contact", "cookies", "privacy", "terms"],
    };
    return Object.entries(targets).flatMap(([destination, names]) =>
      names.map((name) => ({ source: `/${name}`, destination, permanent: false })),
    );
  },
  serverExternalPackages: ["@electric-sql/pglite"],
  outputFileTracingRoot: process.cwd(),
  images: {
    remotePatterns: [{ protocol: "https", hostname: "maps.geoapify.com" }],
  },
};

export default nextConfig;
