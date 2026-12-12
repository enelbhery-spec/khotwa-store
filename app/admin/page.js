"use client";
import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";
import { CATEGORIES, sizesFor } from "../../lib/categories";
import { COLORS, splitColors } from "../../lib/colors";

const SETS = { رجالي: "39,40,41,42,43,44", حريمي: "36,37,38,39,40,41", أطفال: "28,29,30,31,32,33" };
const colorList = splitColors;

// تصغير الصورة قبل الرفع (أقصى 1000 بكسل وصيغة WebP) عشان الموقع يفتح أسرع
async function shrink(file, max = 1000) {
  try {
    const bmp = await createImageBitmap(file);
    const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas");
    c.width = Math.round(bmp.width * k);
    c.height = Math.round(bmp.height * k);
    c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
    const blob = await new Promise((r) => c.toBlob(r, "image/webp", 0.82));
    return blob || null;
  } catch {
    return null;
  }
}
const EMPTY = { name: "", category: CATEGORIES[0], price: "", old_price: "", sizes: SETS["رجالي"], colors: "", badge: "", description: "" };

export default function Admin() {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [items, setItems] = useState([]);
  const [f, setF] = useState(EMPTY);
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const [editId, setEditId] = useState(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
      setReady(true);
    });
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setUser(s?.user ?? null));
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => { if (user) load(); }, [user]);

  function toggleColor(n) {
    const l = colorList(f.colors);
    setF({ ...f, colors: (l.includes(n) ? l.filter((x) => x !== n) : [...l, n]).join(", ") });
  }
  function startEdit(p) {
    setEditId(p.id);
    setF({
      name: p.name,
      category: p.category,
      price: String(p.price),
      old_price: p.old_price ? String(p.old_price) : "",
      sizes: (p.sizes || []).join(","),
      colors: (p.colors || []).join(", "),
      badge: p.badge || "",
      description: p.description || "",
    });
    setFile(null);
    setNote("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function cancelEdit() {
    setEditId(null);
    setF(EMPTY);
    setFile(null);
    setNote("");
    const pf = document.getElementById("pf");
    if (pf) pf.reset();
  }
  async function load() {
    const { data } = await supabase.from("products").select("*").order("created_at", { ascending: false });
    setItems(data || []);
  }
  async function login(e) {
    e.preventDefault();
    setErr("");
    const { error } = await supabase.auth.signInWithPassword({ email, password: pw });
    if (error) setErr("الإيميل أو كلمة السر غلط");
  }
  async function save(e) {
    e.preventDefault();
    const form = e.target;
    setBusy(true);
    setNote("");
    try {
      let image_url = null;
      if (file) {
        const small = await shrink(file);
        const body = small || file;
        const ext = small ? "webp" : (file.name.split(".").pop() || "jpg").toLowerCase();
        const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
        const up = await supabase.storage.from("product-images").upload(path, body, {
          contentType: small ? "image/webp" : file.type,
          cacheControl: "31536000",
        });
        if (up.error) throw up.error;
        image_url = supabase.storage.from("product-images").getPublicUrl(path).data.publicUrl;
      }
      const row = {
        name: f.name.trim(),
        category: f.category,
        price: Number(f.price),
        old_price: f.old_price ? Number(f.old_price) : null,
        sizes: f.sizes.split(/[,،\s]+/).filter(Boolean),
        colors: colorList(f.colors),
        badge: f.badge.trim() || null,
        description: f.description.trim() || null,
      };
      if (image_url) row.image_url = image_url;
      const { error } = editId
        ? await supabase.from("products").update(row).eq("id", editId)
        : await supabase.from("products").insert(row);
      if (error) throw error;
      setF({ ...f, name: "", price: "", old_price: "", colors: "", badge: "", description: "" });
      setEditId(null);
      setFile(null);
      form.reset();
      setNote(editId ? "تم حفظ التعديلات" : "تم حفظ المنتج");
      load();
    } catch (x) {
      setNote("حصلت مشكلة: " + (x.message || "حاول تاني"));
    }
    setBusy(false);
  }
  async function toggle(p) {
    await supabase.from("products").update({ active: !p.active }).eq("id", p.id);
    load();
  }
  async function del(p) {
    if (!window.confirm("تحذف " + p.name + "؟")) return;
    await supabase.from("products").delete().eq("id", p.id);
    load();
  }

  if (!ready) return <main className="wrap"><p>جاري التحميل...</p></main>;

  if (!user)
    return (
      <main className="wrap" style={{ maxWidth: 420 }}>
        <form className="box" onSubmit={login}>
          <h2 style={{ marginTop: 0 }}>دخول الإدارة</h2>
          <label htmlFor="e">الإيميل</label>
          <input id="e" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          <label htmlFor="p">كلمة السر</label>
          <input id="p" type="password" required value={pw} onChange={(e) => setPw(e.target.value)} />
          {err && <p className="err">{err}</p>}
          <button className="btn" style={{ width: "100%", marginTop: 14 }}>دخول</button>
        </form>
      </main>
    );

  return (
    <main className="wrap">
      <div className="dh" style={{ marginTop: 20 }}>
        <h1 style={{ margin: 0 }}>لوحة المنتجات</h1>
        <div className="acts" style={{ display: "flex", gap: 8 }}>
          <a className="btn ghost" href="/">المتجر</a>
          <button className="btn ghost" onClick={() => supabase.auth.signOut()}>خروج</button>
        </div>
      </div>

      <form className="box" id="pf" onSubmit={save}>
        <h2 style={{ marginTop: 0 }}>{editId ? "تعديل المنتج" : "إضافة منتج"}</h2>
        <label htmlFor="n">اسم المنتج</label>
        <input id="n" required maxLength={80} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
        <div className="r2">
          <div>
            <label htmlFor="c">القسم</label>
            <select id="c" value={f.category} onChange={(e) => setF({ ...f, category: e.target.value, sizes: sizesFor(e.target.value) })}>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="b">شارة (اختياري)</label>
            <input id="b" maxLength={20} placeholder="جديد" value={f.badge} onChange={(e) => setF({ ...f, badge: e.target.value })} />
          </div>
        </div>
        <div className="r2">
          <div>
            <label htmlFor="pr">السعر (ج.م)</label>
            <input id="pr" type="number" min="1" required value={f.price} onChange={(e) => setF({ ...f, price: e.target.value })} />
          </div>
          <div>
            <label htmlFor="op">السعر قبل الخصم (اختياري)</label>
            <input id="op" type="number" min="1" value={f.old_price} onChange={(e) => setF({ ...f, old_price: e.target.value })} />
          </div>
        </div>
        <label htmlFor="s">المقاسات (افصل بينها بفاصلة)</label>
        <input id="s" required value={f.sizes} onChange={(e) => setF({ ...f, sizes: e.target.value })} />
        <div style={{ display: "flex", gap: 6, marginTop: 6 }}>
          {Object.keys(SETS).map((k) => (
            <button type="button" key={k} className="btn ghost" onClick={() => setF({ ...f, sizes: SETS[k] })}>{k}</button>
          ))}
        </div>
        <label htmlFor="co">الألوان المتاحة (اضغط على اللون لإضافته أو إزالته، أو اكتب الاسم يدوي)</label>
        <input id="co" placeholder="أسود, أبيض, كحلي" value={f.colors} onChange={(e) => setF({ ...f, colors: e.target.value })} />
        <div className="sw" style={{ marginTop: 8 }}>
          {Object.entries(COLORS).map(([n, h]) => (
            <button type="button" key={n} className="swb" title={n} aria-label={n}
              style={{ background: h }} aria-pressed={colorList(f.colors).includes(n)}
              onClick={() => toggleColor(n)} />
          ))}
        </div>
        <label htmlFor="d">وصف المنتج (اختياري)</label>
        <textarea id="d" rows={4} maxLength={1000} placeholder="الخامة، المميزات، طريقة العناية..." value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} />
        <label htmlFor="i">صورة المنتج (يفضل أقل من 1 ميجا){editId ? " - اتركها فاضية للإبقاء على الصورة الحالية" : ""}</label>
        <input id="i" type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0] || null)} />
        <button className="btn" disabled={busy} style={{ width: "100%", marginTop: 14 }}>
          {busy ? "جاري الحفظ..." : editId ? "حفظ التعديلات" : "حفظ المنتج"}
        </button>
        {editId && (
          <button type="button" className="btn ghost" style={{ width: "100%", marginTop: 8, padding: 10 }} onClick={cancelEdit}>إلغاء التعديل</button>
        )}
        {note && <p className="meta" role="status">{note}</p>}
      </form>

      <div className="box">
        <h2 style={{ marginTop: 0 }}>المنتجات ({items.length})</h2>
        {!items.length && <p className="meta">لسه مفيش منتجات.</p>}
        {items.map((p) => (
          <div className="row" key={p.id}>
            <span>{p.name} <small className="meta">| {p.category} | {p.price} ج.م {p.active ? "" : "| مخفي"}</small></span>
            <span className="acts">
              <button className="btn ghost" onClick={() => startEdit(p)}>تعديل</button>
              <button className="btn ghost" onClick={() => toggle(p)}>{p.active ? "إخفاء" : "إظهار"}</button>
              <button className="btn ghost" onClick={() => del(p)}>حذف</button>
            </span>
          </div>
        ))}
      </div>
    </main>
  );
}
