import { supabase } from "../lib/supabase";
import { SLUGS } from "../lib/categories";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://khotwa-store-seven.vercel.app";

export const revalidate = 3600;

export default async function sitemap() {
  const now = new Date();
  const { data } = await supabase
    .from("products")
    .select("id,category,old_price,price,created_at")
    .eq("active", true);
  const rows = data || [];
  const cats = [...new Set(rows.map((p) => p.category))].filter((c) => SLUGS[c]);
  const hasOffers = rows.some((p) => Number(p.old_price) > Number(p.price));

  return [
    { url: SITE, lastModified: now, changeFrequency: "daily", priority: 1 },
    ...(hasOffers ? [{ url: SITE + "/offers", lastModified: now, changeFrequency: "daily", priority: 0.8 }] : []),
    ...cats.map((c) => ({ url: `${SITE}/category/${SLUGS[c]}`, lastModified: now, changeFrequency: "daily", priority: 0.8 })),
    ...rows.map((p) => ({ url: `${SITE}/product/${p.id}`, lastModified: new Date(p.created_at), changeFrequency: "weekly", priority: 0.6 })),
  ];
}
