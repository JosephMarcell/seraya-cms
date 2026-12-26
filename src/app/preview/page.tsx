import { Suspense } from "react";
import { HomeBlocks } from "@/components/home/registry";
import { getAdminSettings } from "@/lib/settings/admin";

export default function PreviewHomePage() {
  return (
    <Suspense>
      <PreviewHome />
    </Suspense>
  );
}

async function PreviewHome() {
  const { working: settings } = await getAdminSettings();
  return <HomeBlocks sections={settings.pages.home.sections} />;
}
