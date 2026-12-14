import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";
import "./theme.css";
import { Navbar } from "@/components/layout/navbar";
import { FooterGate } from "@/components/layout/footer-gate";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair" });

export const metadata: Metadata = {
  title: "TwinScent | Discover Your Signature Scent",
  description: "A marketplace of authentic perfumes from trusted boutiques.",
};

// Applies the saved theme before first paint (no flash)
const themeScript = `(function(){try{var t=localStorage.getItem('ts-theme');if(t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches)){document.documentElement.classList.add('dark')}}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body
        className={`${inter.variable} ${playfair.variable} flex min-h-screen flex-col antialiased`}
        style={{ fontFamily: "var(--font-inter), system-ui, sans-serif" }}
      >
        <Navbar />
        <div className="flex-1">{children}</div>
        <FooterGate />
        <Toaster richColors position="top-right" />
      </body>
    </html>
  );
}
