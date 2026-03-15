import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "大学城美食地图 Campus Food Map",
  description: "以插画式大学城地图为主舞台，帮助学生基于位置、预算、时间和氛围快速决定今天吃什么。"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className="bg-canvas text-ink antialiased">{children}</body>
    </html>
  );
}
