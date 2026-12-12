// أسماء الألوان وأكوادها. تقدر تضيف لون جديد بسطر هنا.
export const COLORS = {
  "أسود": "#14171C", "أبيض": "#FFFFFF", "رمادي": "#8A8F98", "فضي": "#C0C4CC",
  "كحلي": "#1B2A4A", "أزرق": "#1E5BFF", "سماوي": "#6EC6F0", "تركواز": "#1FB5A8",
  "أخضر": "#2E9E5B", "زيتي": "#5B6B3A", "أصفر": "#FFD400", "برتقالي": "#FF7A1A",
  "أحمر": "#D62828", "عنابي": "#6D1A2E", "وردي": "#F4A3C0", "بنفسجي": "#7A4FD1",
  "بني": "#6B4226", "هافان": "#8B5A2B", "جملي": "#C68B4E", "بيج": "#E3D2B4", "ذهبي": "#D4AF37",
};

// توحيد الحروف العربية: أ إ آ = ا ، ى = ي ، ة = ه (عشان "اسود" و"زيتى" يتعرفوا)
const norm = (s) =>
  s.trim().replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/\s+/g, " ");
const INDEX = Object.fromEntries(Object.keys(COLORS).map((k) => [norm(k), k]));
const canon = (n) => INDEX[norm(n)] || n.trim();

// يفصل الألوان سواء كتبتها بفاصلة أو بمسافة، ويصحح كتابتها لو هي من القائمة
export function splitColors(str) {
  const out = [];
  for (const piece of str.split(/[,،\n]+/)) {
    const t = piece.trim();
    if (!t) continue;
    const words = t.split(/\s+/);
    const known = words.filter((w) => INDEX[norm(w)]).length;
    if (t.includes(":")) out.push(t);
    else if (words.length === 1 || known < 2) out.push(canon(t));
    else out.push(...words.map(canon));
  }
  return out;
}

// يقبل "أسود" أو "لبني:#7FD1F0" (اسم مع كود لون مخصص)
export function parseColor(s) {
  const [name, hex] = s.split(":");
  const n = canon(name);
  const h = (hex || "").trim();
  return { name: n, hex: /^#[0-9a-fA-F]{6}$/.test(h) ? h : COLORS[n] || null };
}
