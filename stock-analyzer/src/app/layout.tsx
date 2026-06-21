import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Stock Analyzer — IPOT Tape Reading & Bandarmologi",
  description: "Analisis data IPOT Done Detail: bandarmologi, algo/HFT, iceberg order, whale score. Berjalan langsung di browser, data tidak dikirim ke server.",
  keywords: ["IPOT", "stock analyzer", "tape reading", "bandarmologi", "IDX", "saham", "whale score", "iceberg order"],
  authors: [{ name: "Stock Analyzer" }],
  openGraph: {
    title: "Stock Analyzer — IPOT Tape Reading",
    description: "Analisis bandarmologi, algo/HFT, iceberg, whale score langsung di browser",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Stock Analyzer — IPOT Tape Reading",
    description: "Analisis bandarmologi, algo/HFT, iceberg, whale score langsung di browser",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
