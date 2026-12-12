import "./globals.css";
import { Cairo } from "next/font/google";

const cairo = Cairo({ subsets: ["arabic", "latin"], weight: ["400", "600", "800"] });

export const metadata = {
  title: "خطوة ستور | متجر الأحذية في مصر",
  description: "رياضي وكاجوال وكلاسيك للرجالي والحريمي والأطفال. الدفع عند الاستلام وشحن لكل المحافظات.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ar" dir="rtl">
      <body className={cairo.className}>{children}</body>
    </html>
  );
}
