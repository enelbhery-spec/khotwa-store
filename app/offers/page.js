import Store from "../Store";
import { getProducts } from "../../lib/products";
import { OFFERS } from "../../lib/categories";

export const revalidate = 60;

export const metadata = {
  title: "عروض وتصفيات الأحذية | خطوة ستور",
  description: "أحدث عروض وتخفيضات الأحذية الرجالي والحريمي والأطفال مع الدفع عند الاستلام.",
  alternates: { canonical: "/offers" },
};

export default async function Page() {
  const { items, failed } = await getProducts();
  return <Store initial={items} failed={failed} initialCat={OFFERS} />;
}
