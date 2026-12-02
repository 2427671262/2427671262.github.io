import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import type { CSSProperties } from "react";
import content from "@/content/cms-content.json";
import { ContentProtection } from "@/components/content-protection";
import { SiteFooter } from "@/components/site-footer";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ZHENG",
  description: "ZHENG 品牌、包装、吉祥物与 AIGC 视觉设计作品集。",
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const appearanceStyle = {
    "--site-font-family": content.appearance.fontFamily,
    "--site-font-scale": String(content.appearance.fontScale),
    "--site-nav-scale": String(content.appearance.navScale ?? 1.28),
  } as CSSProperties;

  return (
    <html
      lang="zh-CN"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body
        className="min-h-full flex flex-col"
        style={appearanceStyle}
        suppressHydrationWarning
      >
        <ContentProtection />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
