import type { Metadata } from "next";
import { Cormorant_Garamond, Fraunces, Geist } from "next/font/google";
import { getSettings } from "@/lib/settings/queries";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  axes: ["opsz"],
});

// Alternative display font, selectable in Master Setting › Theme. Not preloaded.
const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  preload: false,
});

export async function generateMetadata(): Promise<Metadata> {
  const { seo } = (await getSettings()).global;
  return {
    title: { default: seo.titleDefault, template: seo.titleTemplate },
    description: seo.description,
  };
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const settings = await getSettings();
  return (
    <html
      lang={settings.global.brand.language}
      data-scroll-behavior="smooth"
      className={`${geistSans.variable} ${fraunces.variable} ${cormorant.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-canvas font-sans text-ink">{children}</body>
    </html>
  );
}
