import type { Metadata } from "next";
import { Suspense } from "react";
import { CartProvider } from "@/components/cart/CartProvider";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { DraftBanner } from "@/components/theme/DraftBanner";
import { ThemeStyle } from "@/components/theme/ThemeStyle";
import { getAdminSettings } from "@/lib/settings/admin";

export const metadata: Metadata = {
  title: { default: "Preview Draft", template: "%s · Preview Draft" },
  robots: { index: false, follow: false },
};

export default function PreviewLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-canvas" />}>
      <PreviewShell>{children}</PreviewShell>
    </Suspense>
  );
}

async function PreviewShell({ children }: { children: React.ReactNode }) {
  const { working: settings } = await getAdminSettings();
  return (
    <>
      <ThemeStyle theme={settings.global.theme} />
      <CartProvider>
        <DraftBanner />
        <SiteHeader brand={settings.global.brand} header={settings.global.header} />
        <main className="flex-1">{children}</main>
        <SiteFooter brand={settings.global.brand} footer={settings.global.footer} />
      </CartProvider>
    </>
  );
}
