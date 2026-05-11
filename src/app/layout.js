import 'bootstrap/dist/css/bootstrap.min.css';
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "Eğitim ve Okullaşma Portalı | Admin Dashboard",
  description: "Yönetim Bilişim Sistemleri (YBS) projesi kapsamında geliştirilmiş, Dünya Bankası (World Bank) API entegreli küresel eğitim ve okullaşma oranları yönetim paneli.",
  keywords: "Eğitim, Okullaşma, API, YBS, Yönetim Bilişim Sistemleri, Admin Panel, Dashboard, Nihan Çalışkan"
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
