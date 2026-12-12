# خطوة ستور (Next.js + Supabase)

## التشغيل على جهازك
1. ثبّت Node.js (نسخة 18 أو أحدث).
2. انسخ `.env.local.example` إلى `.env.local` واملأ القيم
   (من Supabase: Project Settings > API: الـ URL ومفتاح anon).
3. في الترمنال داخل المجلد:
   npm install
   npm run dev
4. افتح http://localhost:3000 للمتجر، و http://localhost:3000/admin للوحة الإدارة.

## إعداد Supabase (مرة واحدة)
- جدول products وصلاحياته (الكود اللي أخدته في الشات).
- Storage: Bucket اسمه product-images وخليه Public.
- Authentication > Users > Add user: أنشئ مستخدم بنفس الإيميل اللي حطيته في الصلاحيات
  مع كلمة سر، وفعّل Auto Confirm.
- صلاحية رفع الصور (SQL Editor، وبدّل YOUR_EMAIL):

  create policy "admin images" on storage.objects
    for all to authenticated
    using (bucket_id = 'product-images' and (auth.jwt() ->> 'email') = 'YOUR_EMAIL')
    with check (bucket_id = 'product-images' and (auth.jwt() ->> 'email') = 'YOUR_EMAIL');

## النشر على Vercel
ارفع المشروع على GitHub، واستورده في Vercel، وأضف نفس متغيرات `.env.local`
في Settings > Environment Variables، ثم Deploy.
