import { HomeBlocks } from "@/components/home/registry";
import { getSettings } from "@/lib/settings/queries";

export default async function Home() {
  const settings = await getSettings();
  return <HomeBlocks sections={settings.pages.home.sections} />;
}
