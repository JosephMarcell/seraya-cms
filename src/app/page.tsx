import { Categories, FeatureDuo, GiftCard, Hero, MeetTheWeaver, NewArrivals } from "@/components/home/sections";

export default function Home() {
  return (
    <>
      <Hero />
      <Categories />
      <NewArrivals />
      <FeatureDuo />
      <MeetTheWeaver />
      <GiftCard />
    </>
  );
}
