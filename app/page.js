import { supabase } from "../lib/supabase";
import Store from "./Store";

// الصفحة بتتجهز على السيرفر وبتتحدّث كل 60 ثانية (أسرع بكتير من التحميل في المتصفح)
export const revalidate = 60;

export default async function Page() {
  const { data, error } = await supabase
    .from("products")
    .select("id,name,category,price,old_price,sizes,colors,image_url,badge,created_at")
    .eq("active", true)
    .order("created_at", { ascending: false });

  return <Store initial={data || []} failed={!!error} />;
}
