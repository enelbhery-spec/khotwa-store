import Store from "./Store";
import { getProducts } from "../lib/products";

export const revalidate = 60;

export default async function Page() {
  const { items, failed } = await getProducts();
  return <Store initial={items} failed={failed} />;
}
