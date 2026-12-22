import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import Stage from "@/components/Stage";
import SiteNav from "@/components/SiteNav";
import "./globals.css";

const satoshi = localFont({
  src: "../fonts/Satoshi-Variable.woff2",
  variable: "--font-sans",
  weight: "300 900",
});

const plexMono = localFont({
  src: [
    { path: "../fonts/ibm-plex-mono-latin-400-normal.woff2", weight: "400" },
    { path: "../fonts/ibm-plex-mono-latin-500-normal.woff2", weight: "500" },
  ],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: {
    default: "The Unfinished Universe | Mojtaba Yazdanpanah",
    template: "%s | Mojtaba Yazdanpanah",
  },
  description:
    "The portfolio of Mojtaba Yazdanpanah, Senior Product Designer and Project Manager, built as a small universe of six worlds.",
  authors: [{ name: "Mojtaba Yazdanpanah" }],
};

export const viewport: Viewport = {
  themeColor: "#101B2C",
  colorScheme: "dark",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // Stage writes data-view and data-stage onto <html> after hydration.
    <html lang="en" className={`${satoshi.variable} ${plexMono.variable}`} suppressHydrationWarning>
      <body>
        <a href="#content" className="skip">
          Skip to content
        </a>
        <Stage />
        <SiteNav />
        {children}
      </body>
    </html>
  );
}
