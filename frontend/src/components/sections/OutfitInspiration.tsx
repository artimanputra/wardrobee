import OutfitCard, { type OutfitCardProps } from "../OutfitCard";
import Eyebrow from "../ui/Eyebrow";
import { images as i } from "@/lib/images";

const outfits: OutfitCardProps[] = [
  {
    occasion: "Office",
    title: "Quiet confidence",
    description: "Polished, softly tailored.",
    main: [
      { src: i.silkShirt, alt: "White silk shirt" },
      { src: i.creamTrousers, alt: "Cream trousers" },
    ],
    accessories: [
      { src: i.brownHeels, alt: "Brown heels" },
      { src: i.tanTote, alt: "Tan handbag" },
      { src: i.goldEarrings, alt: "Gold hoop earrings" },
    ],
  },
  {
    occasion: "Brunch",
    title: "The slow weekend",
    description: "Relaxed, with a thoughtful twist.",
    main: [
      { src: i.sageTop, alt: "Sage green top" },
      { src: i.blueJeans, alt: "Blue jeans" },
    ],
    accessories: [
      { src: i.brownHeels, alt: "Brown loafers" },
      { src: i.tanTote, alt: "Tan handbag" },
      { src: i.scarf, alt: "Silk scarf" },
    ],
  },
  {
    occasion: "Date Night",
    title: "After-hours elegance",
    description: "Minimal, quietly memorable.",
    main: [{ src: i.blackDress, alt: "Black slip dress" }],
    accessories: [
      { src: i.blackHeels, alt: "Black heels" },
      { src: i.blackBag, alt: "Black handbag" },
      { src: i.goldEarrings, alt: "Gold hoop earrings" },
    ],
  },
];

export default function OutfitInspiration() {
  return (
    <section aria-labelledby="outfits-heading" className="bg-sage py-20 lg:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <Eyebrow tone="ink">Your clothes, a fresh perspective</Eyebrow>
            <h2 id="outfits-heading" className="mt-3 font-serif text-3xl text-ink sm:text-[2.1rem]">
              The outfit was there all along.
            </h2>
          </div>
          <p className="text-[11px] text-muted">Sample private wardrobe combinations.</p>
        </div>
        <div className="-mx-4 mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-3 lg:gap-5">
          {outfits.map((o) => (
            <OutfitCard key={o.title} {...o} />
          ))}
        </div>
      </div>
    </section>
  );
}
