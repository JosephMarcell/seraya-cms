import { CartProvider } from "@/components/cart/CartProvider";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { ThemeStyle } from "@/components/theme/ThemeStyle";
import { getSettings } from "@/lib/settings/queries";

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const settings = await getSettings();
  return (
    <CartProvider>
      <ThemeStyle theme={settings.global.theme} />
      <SiteHeader brand={settings.global.brand} header={settings.global.header} />
      <main className="flex-1">{children}</main>
      <SiteFooter brand={settings.global.brand} footer={settings.global.footer} />
    </CartProvider>
  );
}
