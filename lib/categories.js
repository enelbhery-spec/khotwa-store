// أقسام المتجر. عدّل القائمة دي بس وهتتغير في المتجر ولوحة الإدارة.
export const CATEGORIES = [
  "كوتشي رجالي",
  "أحذية كلاسيك رجالي",
  "أحذية كاجوال رجالي",
  "أحذية صيفي رجالي",
  "شبشب رجالي",
  "هاف بوت رجالي",
  "كوتشي حريمي",
  "حذاء كعب حريمي",
  "حذاء فلات حريمي",
  "صندل حريمي",
  "هاف بوت حريمي",
  "أحذية أطفال",
];

// قسم العروض بيعرض أي منتج ليه سعر قبل الخصم أكبر من سعره الحالي
export const OFFERS = "عروض وتصفيات";

export function sizesFor(cat) {
  if (cat.includes("حريمي")) return "36,37,38,39,40,41";
  if (cat.includes("أطفال")) return "28,29,30,31,32,33";
  return "39,40,41,42,43,44";
}

// روابط الأقسام (إنجليزي عشان تطلع نظيفة في جوجل). لو ضفت قسم جديد ضيف له رابط هنا.
export const SLUGS = {
  "كوتشي رجالي": "men-sneakers",
  "أحذية كلاسيك رجالي": "men-classic",
  "أحذية كاجوال رجالي": "men-casual",
  "أحذية صيفي رجالي": "men-summer",
  "شبشب رجالي": "men-slippers",
  "هاف بوت رجالي": "men-boots",
  "كوتشي حريمي": "women-sneakers",
  "حذاء كعب حريمي": "women-heels",
  "حذاء فلات حريمي": "women-flats",
  "صندل حريمي": "women-sandals",
  "هاف بوت حريمي": "women-boots",
  "أحذية أطفال": "kids-shoes",
};

export const bySlug = (slug) => CATEGORIES.find((c) => SLUGS[c] === slug) || null;

export const hrefFor = (c) =>
  c === "الكل" ? "/" : c === OFFERS ? "/offers" : "/category/" + SLUGS[c];

// اسم الماركة اللي بيظهر على كل منتج (غيّره هنا لو احتجت)
export const BRAND = "ريموندا";
