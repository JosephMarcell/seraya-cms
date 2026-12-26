import type { BlockOf, BlockType, HomeBlock } from "@/lib/settings/schema";
import { Categories, FeatureDuo, GiftCard, Hero, MeetTheWeaver, NewArrivals } from "./sections";

/** Block type → component (DESIGN.md §6.6). Unknown types never reach here: normalizeSettings drops them. */
const REGISTRY: { [T in BlockType]: (props: { block: BlockOf<T> }) => React.ReactNode | Promise<React.ReactNode> } = {
  hero: Hero,
  categories: Categories,
  newArrivals: NewArrivals,
  featureDuo: FeatureDuo,
  weaver: MeetTheWeaver,
  giftCard: GiftCard,
};

/**
 * Renders enabled home sections in their configured order. Each is wrapped
 * with data-block so the admin's live preview can isolate the selected section.
 */
export function HomeBlocks({ sections }: { sections: HomeBlock[] }) {
  const enabled = sections.filter((block) => block.enabled);
  return enabled.map((block, i) => {
    const Component = REGISTRY[block.type] as (props: { block: HomeBlock; first: boolean }) => React.ReactNode;
    return (
      <div
        key={block.id}
        data-block={block.id}
        // A full-bleed hero at the top can sit under a transparent header (Header › transparentOverHero).
        data-hero-overlay={i === 0 && block.type === "hero" && block.variant === "full-bleed" ? "" : undefined}
      >
        <Component block={block} first={i === 0} />
      </div>
    );
  });
}
