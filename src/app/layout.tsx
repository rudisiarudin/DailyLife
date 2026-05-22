import type { Metadata, Viewport } from "next";
import { DevCacheReset } from "@/components/dev-cache-reset";
import "./globals.css";

export const metadata: Metadata = {
  title: "DailyLife",
  description: "Aplikasi personal harian all-in-one yang bekerja online dan offline.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "DailyLife",
    statusBarStyle: "default"
  }
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#1d6f5a"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body>
        <DevCacheReset />
        {children}
      </body>
    </html>
  );
}
