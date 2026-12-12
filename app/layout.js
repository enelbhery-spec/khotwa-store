import "./globals.css";
import Analytics from "./Analytics";
import { Cairo } from "next/font/google";

// خط متغيّر: ملف واحد لكل لغة بدل 3 ملفات، فالصفحة تفتح أسرع
const cairo = Cairo({ subsets: ["arabic", "latin"], display: "swap" });

export const metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://khotwa-store-seven.vercel.app"),
  title: "خطوة ستور | متجر الأحذية في مصر",
  description: "رياضي وكاجوال وكلاسيك للرجالي والحريمي والأطفال. الدفع عند الاستلام وشحن لكل المحافظات.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ar" dir="rtl">
      <body className={cairo.className}>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
