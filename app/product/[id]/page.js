import { notFound } from "next/navigation";
import Store from "../../Store";
import { supabase } from "../../../lib/supabase";
import { BRAND } from "../../../lib/categories";

export const revalidate = 60;

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://khotwa-store-seven.vercel.app";
const COLS = "id,name,category,price,old_price,sizes,colors,image_url,badge,description,created_at";

async function getOne(id) {
  const n = Number(id);
  if (!Number.isInteger(n)) return null;
  const { data, error } = await supabase.from("products").select(COLS).eq("id", n).eq("active", true).maybeSingle();
  // خطأ في قاعدة البيانات مش معناه إن المنتج مش موجود، فمنعرضش 404 غلط (وجوجل ما يحذفش الصفحة)
  if (error) throw new Error(error.message);
  return data;
}

export async function generateMetadata({ params }) {
  const p = await getOne(params.id);
  if (!p) return {};
  const title = `${p.name} | خطوة ستور`;
  const description = p.description
    ? p.description.replace(/\s+/g, " ").slice(0, 150)
    : `${p.name} - ${p.category} بسعر ${p.price} ج.م، الدفع عند الاستلام وشحن لكل المحافظات.`;
  return {
    title,
    description,
    alternates: { canonical: `/product/${p.id}` },
    openGraph: { title, description, images: p.image_url ? [p.image_url] : [] },
  };
}

export default async function Page({ params }) {
  const p = await getOne(params.id);
  if (!p) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    brand: { "@type": "Brand", name: BRAND },
    category: p.category,
    ...(p.description ? { description: p.description } : {}),
    ...(p.image_url ? { image: [p.image_url] } : {}),
    offers: {
      "@type": "Offer",
      url: `${SITE}/product/${p.id}`,
      priceCurrency: "EGP",
      price: String(p.price),
      availability: "https://schema.org/InStock",
      itemCondition: "https://schema.org/NewCondition",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <Store initial={[p]} failed={false} initialCat={p.category} product={p} />
    </>
  );
}
