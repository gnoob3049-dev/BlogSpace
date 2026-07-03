import type { Metadata } from "next";
import { Share_Tech_Mono } from "next/font/google";
import "./globals.css";
import { Toaster as SonnerToaster } from "@/components/ui/sonner";

const techMono = Share_Tech_Mono({
  variable: "--font-tech-mono",
  weight: "400",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "BlogSpace — Solari Departure Board",
  description: "A blog publishing platform rendered like a mechanical split-flap departure board. Warm amber, dark charcoal, analog soul.",
  keywords: ["BlogSpace", "blog", "Solari", "split-flap", "departure board", "Next.js"],
  authors: [{ name: "BlogSpace Terminal" }],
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
        className={`${techMono.variable} font-mono antialiased min-h-screen flex flex-col`}
      >
        {children}
        <SonnerToaster
          position="top-center"
          toastOptions={{
            style: {
              backgroundColor: '#141414',
              border: '1px solid #4a3a16',
              color: '#e8a840',
              fontFamily: 'var(--font-tech-mono), monospace',
              letterSpacing: '0.05em',
              boxShadow: 'inset 0 2px 6px rgba(0,0,0,0.85), 0 0 14px rgba(232,168,64,0.15)',
            },
          }}
        />
      </body>
    </html>
  );
}
