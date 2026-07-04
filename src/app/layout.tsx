import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Toaster as SonnerToaster } from "@/components/ui/sonner";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "BlogSpace — Spatial Publishing Platform",
  description: "A premium blog publishing platform with immersive spatial design. Read, write, and explore stories in a dark, futuristic interface.",
  keywords: ["BlogSpace", "blog", "publishing", "spatial", "premium", "Next.js"],
  authors: [{ name: "BlogSpace" }],
  icons: {
    icon: "https://z-cdn.chatglm.cn/z-ai/static/logo.svg",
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
        className={`${inter.variable} font-sans antialiased min-h-screen flex flex-col`}
      >
        {children}
        <SonnerToaster
          position="top-center"
          toastOptions={{
            style: {
              backgroundColor: 'rgba(12, 12, 12, 0.9)',
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(255,255,255,0.08)',
              color: '#e8e6e1',
              fontFamily: 'var(--font-inter), sans-serif',
              borderRadius: '0.75rem',
            },
          }}
        />
      </body>
    </html>
  );
}
