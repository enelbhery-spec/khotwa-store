import { supabase } from "./supabase";

const COLS = "id,name,category,price,old_price,sizes,colors,image_url,badge,created_at";

export async function getProducts(category) {
  let q = supabase.from("products").select(COLS).eq("active", true).order("created_at", { ascending: false });
  if (category) q = q.eq("category", category);
  const { data, error } = await q;
  return { items: data || [], failed: !!error };
}
