const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://khotwa-store-seven.vercel.app";

export default function robots() {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin"] }],
    sitemap: SITE + "/sitemap.xml",
  };
}
