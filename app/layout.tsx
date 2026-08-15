import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { RouteProgress } from "@/components/ui/route-progress";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: {
    default: "WavePDF — PDF, Word & Excel tools that feel effortless",
    template: "%s | WavePDF",
  },
  description:
    "Free online PDF tools. Convert images to PDF, merge and split PDFs, convert PDF to Word, Word to PDF, Excel to PDF and PDF to Excel. No account, no watermarks, files auto-deleted.",
  keywords: [
    "pdf tools",
    "image to pdf",
    "merge pdf",
    "split pdf",
    "pdf to word",
    "word to pdf",
    "excel to pdf",
    "pdf to excel",
  ],
  openGraph: {
    type: "website",
    siteName: "WavePDF",
    title: "WavePDF — PDF tools that feel effortless",
    description:
      "Convert, merge, split, and organize PDFs and Office documents for free.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem("wavepdf-theme");var d=t==="dark"||(t!=="light"&&window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches);var r=document.documentElement;r.classList.toggle("dark",d);r.style.colorScheme=d?"dark":"light";}catch(e){}})();`,
          }}
        />
      </head>
      <body className="flex min-h-full flex-col">
        <RouteProgress />
        <ThemeProvider>
          <SiteHeader />
          <div className="flex-1">{children}</div>
          <SiteFooter />
        </ThemeProvider>
      </body>
    </html>
  );
}
