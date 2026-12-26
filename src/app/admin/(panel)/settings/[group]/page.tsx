import { notFound } from "next/navigation";
import { PreviewPane } from "@/components/admin/preview/PreviewPane";
import { PreviewProvider } from "@/components/admin/preview/PreviewContext";
import { BrandForm, FooterForm, HeaderForm, PoliciesForm, ProductPageForm, ShopPageForm } from "@/components/admin/settings/GeneralForms";
import { HomeForm, type PickerProduct } from "@/components/admin/settings/HomeForm";
import { ThemeForm } from "@/components/admin/settings/ThemeForm";
import { can } from "@/lib/auth/permissions";
import { getCurrentUser } from "@/lib/auth/session";
import { listCategoriesForAdmin, listProductsForAdmin } from "@/lib/products/admin";
import { getAdminSettings } from "@/lib/settings/admin";
import { isSettingsGroup, settingsGroups, type SettingsGroup, type SiteSettings } from "@/lib/settings/schema";

export async function generateMetadata({ params }: PageProps<"/admin/settings/[group]">) {
  const { group } = await params;
  return { title: isSettingsGroup(group) ? settingsGroups[group].label : "Pengaturan" };
}

/** The storefront page that best shows the group being edited. */
function previewPath(group: SettingsGroup, s: SiteSettings, productSlug: string | undefined, categorySlug: string | undefined): string {
  switch (group) {
    case "product":
    case "policies":
      return productSlug ? `/products/${productSlug}` : "/";
    case "shop": {
      const slug = s.pages.shop.collections[0]?.slug ?? categorySlug;
      return slug ? `/shop/${slug}` : "/";
    }
    default:
      return "/";
  }
}

export default async function SettingsPage({ params }: PageProps<"/admin/settings/[group]">) {
  const { group } = await params;
  if (!isSettingsGroup(group)) notFound();

  const [state, products, categories, user] = await Promise.all([
    getAdminSettings(),
    listProductsForAdmin(),
    listCategoriesForAdmin(),
    getCurrentUser(),
  ]);
  const s = state.working;
  // Remount the form only when the draft is replaced underneath it (discard, restore), not on every autosave.
  const key = `${group}-${state.revision}`;
  const firstActive = products.find((p) => p.status === "active");

  let form: React.ReactNode;
  switch (group) {
    case "brand":
      form = <BrandForm key={key} initial={{ brand: s.global.brand, seo: s.global.seo }} />;
      break;
    case "theme":
      form = <ThemeForm key={key} initial={s.global.theme} live={state.live.global.theme} />;
      break;
    case "header":
      form = <HeaderForm key={key} initial={s.global.header} />;
      break;
    case "footer":
      form = <FooterForm key={key} initial={s.global.footer} />;
      break;
    case "policies":
      form = <PoliciesForm key={key} initial={s.global.policies} />;
      break;
    case "product":
      form = <ProductPageForm key={key} initial={s.pages.product} />;
      break;
    case "shop":
      form = <ShopPageForm key={key} initial={s.pages.shop} categories={categories.map((c) => ({ id: c.id, label: c.label }))} />;
      break;
    case "home": {
      const options: PickerProduct[] = products
        .filter((p) => p.status !== "archived")
        .map((p) => ({
          slug: p.slug,
          name: p.name,
          price: p.price,
          status: p.status,
          category: p.categoryLabel,
          image: p.images[0]?.src ?? null,
        }));
      form = (
        <HomeForm
          key={key}
          initial={s.pages.home}
          products={options}
          categories={categories.map((c) => ({ id: c.id, slug: c.slug, label: c.label, image: c.image, sortOrder: c.sortOrder }))}
          canManageCategories={can(user?.role, "categories.manage")}
        />
      );
      break;
    }
  }

  return (
    <PreviewProvider path={previewPath(group, s, firstActive?.slug, categories[0]?.slug)}>
      <div className="mx-auto max-w-[1600px]">
        <h1 className="mb-6 text-xl font-semibold">{settingsGroups[group].label}</h1>
        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(420px,0.9fr)]">
          <div className="min-w-0">{form}</div>
          <PreviewPane />
        </div>
      </div>
    </PreviewProvider>
  );
}
