import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { ClosingBell } from "@/components/shell/ClosingBell";
import { SiteNav } from "@/components/shell/SiteNav";
import { SiteTape } from "@/components/shell/SiteTape";
import { SITE } from "@/lib/site";
import "./globals.css";

const archivo = localFont({
  src: "./fonts/archivo-100-900-normal-1eaa1082.woff2",
  weight: "100 900",
  variable: "--font-archivo",
  display: "swap",
});

const mono = localFont({
  src: [
    { path: "./fonts/jetbrains-mono-400-normal-4488b140.woff2", weight: "400" },
    { path: "./fonts/jetbrains-mono-700-normal-0c7ad2ad.woff2", weight: "700" },
  ],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: "FBA Business Society (FBS) | University of Chittagong",
    template: "%s | FBS, University of Chittagong",
  },
  description: "FBA Business Society, University of Chittagong: competitions, prep guides, a teammate board and the club leaderboard.",
  openGraph: {
    type: "website",
    siteName: SITE.name,
    locale: "en_GB",
    images: [{ url: "/fbs-mark-square.png", width: 512, height: 512, alt: "FBA Business Society logo" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#b51f19",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${archivo.variable} ${mono.variable}`}>
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <SiteTape />
        <SiteNav />
        <main id="main" tabIndex={-1}>{children}</main>
        <ClosingBell />
      </body>
    </html>
  );
}
