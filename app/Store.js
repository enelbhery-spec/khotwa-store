"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { CATEGORIES, OFFERS, BRAND, hrefFor } from "../lib/categories";
import { parseColor, splitColors } from "../lib/colors";

const WA = process.env.NEXT_PUBLIC_WHATSAPP || "";
const CATS = ["الكل", OFFERS, ...CATEGORIES];
const GOVS = ["القاهرة","الجيزة","الإسكندرية","القليوبية","الشرقية","الدقهلية","البحيرة","الغربية","المنوفية","كفر الشيخ","دمياط","بورسعيد","الإسماعيلية","السويس","شمال سيناء","جنوب سيناء","الفيوم","بني سويف","المنيا","أسيوط","سوهاج","قنا","الأقصر","أسوان","البحر الأحمر","الوادي الجديد","مطروح"];
const SHIPPING = 60; // تكلفة الشحن لكل المحافظات (ج.م)
const PHONE = /^01[0125]\d{8}$/;
const clean = (s) => s.replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[\s-]/g, "");
const CUST0 = { name: "", phone: "", phone2: "", gov: "", area: "", address: "" };

export default function Store({ initial, failed, initialCat = "الكل", product = null }) {
  const items = initial;
  const state = failed ? "error" : "ok";
  const cat = initialCat;
  const [q, setQ] = useState("");
  const [sel, setSel] = useState({});
  const [col, setCol] = useState({});
  const [cart, setCart] = useState([]);
  const [ready, setReady] = useState(false);

  // السلة بتفضل محفوظة لما الزبون يتنقل بين الصفحات
  useEffect(() => {
    try {
      const s = localStorage.getItem("khotwa-cart");
      if (s) setCart(JSON.parse(s));
    } catch {}
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem("khotwa-cart", JSON.stringify(cart));
    } catch {}
  }, [cart, ready]);
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState("");
  const [cust, setCust] = useState(CUST0);
  const [errs, setErrs] = useState({});


  const list = items.filter(
    (p) =>
      (cat === "الكل" ||
        (cat === OFFERS ? Number(p.old_price) > Number(p.price) : p.category === cat)) &&
      p.name.includes(q.trim())
  );
  const total = cart.reduce((s, i) => s + i.p * i.q, 0);
  const count = cart.reduce((s, i) => s + i.q, 0);
  const grand = total + SHIPPING;

  function toast(t) {
    setMsg(t);
    setTimeout(() => setMsg(""), 2200);
  }
  function add(p) {
    const z = sel[p.id];
    const hasC = (p.colors || []).length > 0;
    const c = hasC ? col[p.id] : null;
    if (!z) return toast("اختار المقاس الأول");
    if (hasC && !c) return toast("اختار اللون الأول");
    setCart((cs) => {
      const f = cs.find((i) => i.id === p.id && i.z === z && i.c === c);
      return f
        ? cs.map((i) => (i === f ? { ...i, q: i.q + 1 } : i))
        : [...cs, { id: p.id, n: p.name, p: Number(p.price), z, c, q: 1 }];
    });
    window.gtag?.("event", "add_to_cart", {
      currency: "EGP",
      value: Number(p.price),
      items: [{ item_id: String(p.id), item_name: p.name, item_category: p.category, price: Number(p.price), quantity: 1 }],
    });
    toast("اتضاف للسلة");
  }
  function step(ix, d) {
    setCart((cs) =>
      cs.map((x, i) => (i === ix ? { ...x, q: x.q + d } : x)).filter((x) => x.q > 0)
    );
  }
  function set(k, v) {
    setCust((c) => ({ ...c, [k]: v }));
  }

  function send(e) {
    e.preventDefault();
    const er = {};
    const name = cust.name.trim().replace(/\s+/g, " ");
    const ph = clean(cust.phone);
    const ph2 = clean(cust.phone2);
    if (name.split(" ").length < 3) er.name = "اكتب الاسم ثلاثي";
    if (!PHONE.test(ph)) er.phone = "رقم الموبايل لازم يكون 11 رقم ويبدأ بـ 01";
    if (ph2 && !PHONE.test(ph2)) er.phone2 = "الرقم البديل غير صحيح";
    if (!cust.gov) er.gov = "اختار المحافظة";
    if (!cust.area.trim()) er.area = "اكتب المنطقة";
    if (cust.address.trim().length < 8) er.address = "اكتب العنوان بالتفصيل (الشارع، رقم المبنى، الدور، علامة مميزة)";
    setErrs(er);
    if (Object.keys(er).length) return;
    if (!WA) return toast("رقم واتساب المتجر غير مُعدّ");

    const text =
      "طلب جديد من خطوة ستور:\n\nالمنتجات:\n" +
      cart.map((i) => `- ${i.n} (مقاس ${i.z}${i.c ? "، لون " + i.c : ""}) × ${i.q}`).join("\n") +
      `\n\nقيمة المنتجات: ${total} ج.م\nالشحن: ${SHIPPING} ج.م\nالإجمالي المطلوب: ${grand} ج.م (الدفع عند الاستلام)` +
      `\n\nالاسم: ${name}\nالموبايل: ${ph}` +
      (ph2 ? `\nموبايل بديل: ${ph2}` : "") +
      `\nالمحافظة: ${cust.gov}\nالمنطقة: ${cust.area.trim()}\nالعنوان: ${cust.address.trim()}`;
    window.gtag?.("event", "begin_checkout", {
      currency: "EGP",
      value: grand,
      items: cart.map((i) => ({ item_id: String(i.id), item_name: i.n, price: i.p, quantity: i.q })),
    });
    window.open("https://wa.me/" + WA + "?text=" + encodeURIComponent(text), "_blank", "noopener");
  }

  const field = (id, label, node, k) => (
    <div>
      <label htmlFor={id}>{label}</label>
      {node}
      {errs[k] && <small className="err">{errs[k]}</small>}
    </div>
  );

  return (
    <>
      <div className="top">شحن لكل المحافظات بـ {SHIPPING} ج، والدفع عند الاستلام، واستبدال المقاس خلال 14 يوم</div>
      <header>
        <div className="wrap bar">
          <a className="logo" href="/"><i>👟</i>خطوة ستور</a>
          <input className="search" type="search" placeholder="ابحث عن حذاء..." aria-label="بحث"
            value={q} onChange={(e) => setQ(e.target.value)} />
          <button className="btn" onClick={() => setOpen(true)}>السلة ({count})</button>
        </div>
      </header>

      {!product && (
        <section className="hero">
          <div className="wrap">
            <h1>{cat === "الكل" ? "أحذية بس. مقاسك وسعرك وعلى باب بيتك." : cat}</h1>
            <p>رياضي وكاجوال وكلاسيك للرجالي والحريمي والأطفال.</p>
          </div>
        </section>
      )}

      <main className="wrap">
        {product && (
          <div className="crumbs">
            <Link href="/">الرئيسية</Link> › <Link href={hrefFor(product.category)}>{product.category}</Link>
          </div>
        )}
        <nav className="cats" aria-label="الأقسام">
          {CATS.map((c) => (
            <Link key={c} href={hrefFor(c)} className="chip" aria-current={c === cat ? "page" : undefined}>{c}</Link>
          ))}
        </nav>

        <div className={"grid" + (product ? " one" : "")}>
          {state === "loading" && <div className="note">جاري تحميل الأحذية...</div>}
          {state === "error" && <div className="note">مقدرناش نحمّل المنتجات. اتأكد من إعدادات Supabase وحاول تاني.</div>}
          {state === "ok" && !list.length && <div className="note">مفيش أحذية مطابقة. جرّب قسم تاني أو كلمة بحث مختلفة.</div>}
          {list.map((p, idx) => (
            <div className="card" key={p.id}>
              <div className="pic">
                {p.badge && <span className="tag">{p.badge}</span>}
                {p.image_url ? (
                  <Image src={p.image_url} alt={p.name} fill sizes="(max-width: 700px) 100vw, 260px"
                    priority={idx < 2} style={{ objectFit: "cover" }} />
                ) : "👟"}
              </div>
              <div className="info">
                <div className="brand">{BRAND}</div>
                {product ? (
                  <h1 className="ph">{p.name}</h1>
                ) : (
                  <h3><Link href={"/product/" + p.id}>{p.name}</Link></h3>
                )}
                <div className="meta">{p.category}</div>
                <div className="price">{p.price} ج.م{p.old_price ? <s>{p.old_price}</s> : null}</div>
                {product && p.description && <p className="desc">{p.description}</p>}
                {(p.colors || []).length > 0 && (
                  <>
                    <div className="lbl">اللون{col[p.id] ? ": " + col[p.id] : ""}</div>
                    <div className="sw" role="group" aria-label="اللون">
                      {p.colors.flatMap(splitColors).map((raw) => {
                        const { name, hex } = parseColor(raw);
                        return hex ? (
                          <button key={raw} className="swb" title={name} aria-label={name}
                            style={{ background: hex }} aria-pressed={col[p.id] === name}
                            onClick={() => setCol({ ...col, [p.id]: name })} />
                        ) : (
                          <button key={raw} className="sz" aria-pressed={col[p.id] === name}
                            onClick={() => setCol({ ...col, [p.id]: name })}>{name}</button>
                        );
                      })}
                    </div>
                  </>
                )}
                <div className="lbl">المقاس</div>
                <div className="sizes" role="group" aria-label="المقاس">
                  {(p.sizes || []).map((z) => (
                    <button key={z} className="sz" aria-pressed={sel[p.id] === z}
                      onClick={() => setSel({ ...sel, [p.id]: z })}>{z}</button>
                  ))}
                </div>
                <button className="btn add" onClick={() => add(p)}>أضف للسلة</button>
              </div>
            </div>
          ))}
        </div>
      </main>

      <footer>© 2026 خطوة ستور | الدفع عند الاستلام</footer>

      {open && (
        <>
          <div className="scrim" onClick={() => setOpen(false)} />
          <aside className="drawer" aria-label="السلة">
            <div className="dh"><h2 style={{ margin: 0 }}>سلة الطلبات</h2>
              <button onClick={() => setOpen(false)} aria-label="إغلاق">×</button></div>
            <div className="dbody">
              <div className="items">
                {!cart.length && <p className="meta">السلة فاضية. اختار مقاس ولون واضغط أضف للسلة.</p>}
                {cart.map((i, ix) => (
                  <div className="it" key={ix}>
                    <div>{i.n}<small>مقاس {i.z}{i.c ? " | " + i.c : ""} | {i.p} ج.م</small></div>
                    <div className="q">
                      <button onClick={() => step(ix, -1)} aria-label="نقص">−</button>{i.q}
                      <button onClick={() => step(ix, 1)} aria-label="زوّد">+</button>
                    </div>
                  </div>
                ))}
              </div>
              {cart.length > 0 && (
                <>
                  <div className="sub"><span>قيمة المنتجات</span><span>{total} ج.م</span></div>
                  <div className="sub"><span>الشحن</span><span>{SHIPPING} ج.م</span></div>
                  <div className="tot"><span>الإجمالي</span><span>{grand} ج.م</span></div>
                  <form className="cf" onSubmit={send} noValidate>
                    <h3 style={{ margin: "6px 0 0" }}>بيانات التوصيل</h3>
                    {field("cn", "الاسم ثلاثي",
                      <input id="cn" autoComplete="name" value={cust.name} onChange={(e) => set("name", e.target.value)} />, "name")}
                    {field("cp", "رقم الموبايل",
                      <input id="cp" type="tel" inputMode="tel" autoComplete="tel" placeholder="01XXXXXXXXX" value={cust.phone} onChange={(e) => set("phone", e.target.value)} />, "phone")}
                    {field("cp2", "رقم تليفون بديل (اختياري)",
                      <input id="cp2" type="tel" inputMode="tel" value={cust.phone2} onChange={(e) => set("phone2", e.target.value)} />, "phone2")}
                    {field("cg", "المحافظة",
                      <select id="cg" value={cust.gov} onChange={(e) => set("gov", e.target.value)}>
                        <option value="">اختار المحافظة</option>
                        {GOVS.map((g) => <option key={g}>{g}</option>)}
                      </select>, "gov")}
                    {field("ca", "المنطقة",
                      <input id="ca" value={cust.area} onChange={(e) => set("area", e.target.value)} />, "area")}
                    {field("cd", "العنوان بالتفصيل",
                      <textarea id="cd" placeholder="الشارع، رقم المبنى، الدور، الشقة، علامة مميزة" value={cust.address} onChange={(e) => set("address", e.target.value)} />, "address")}
                    <button className="btn" style={{ width: "100%", marginTop: 14 }}>أرسل الطلب على واتساب</button>
                    <p className="meta" style={{ marginTop: 8 }}>هيفتح واتساب برسالة جاهزة. اضغط <b>إرسال</b> هناك لتأكيد طلبك، وبدون كده الطلب مش بيوصلنا.</p>
                  </form>
                </>
              )}
            </div>
          </aside>
        </>
      )}
      {msg && <div className="toast" role="status">{msg}</div>}
    </>
  );
}
