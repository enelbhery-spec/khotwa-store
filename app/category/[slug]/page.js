import { notFound } from "next/navigation";
import Store from "../../Store";
import { getProducts } from "../../../lib/products";
import { CATEGORIES, SLUGS, bySlug } from "../../../lib/categories";

export const revalidate = 60;

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ slug: SLUGS[c] }));
}

export function generateMetadata({ params }) {
  const name = bySlug(params.slug);
  if (!name) return {};
  return {
    title: `${name} | خطوة ستور`,
    description: `تسوق ${name} بأفضل سعر، الدفع عند الاستلام وشحن لكل المحافظات.`,
    alternates: { canonical: `/category/${params.slug}` },
  };
}

export default async function Page({ params }) {
  const name = bySlug(params.slug);
  if (!name) notFound();
  const { items, failed } = await getProducts(name);
  return <Store initial={items} failed={failed} initialCat={name} />;
}
