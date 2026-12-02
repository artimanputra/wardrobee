import { CalendarDays, Shirt, Sparkles } from "lucide-react";
import FeatureCard, { type FeatureCardProps } from "../FeatureCard";
import Eyebrow from "../ui/Eyebrow";

const features: FeatureCardProps[] = [
  {
    icon: Shirt,
    title: "A wardrobe you can see",
    description: "Every piece, beautifully organized. Find the right colour, category or season in a moment.",
  },
  {
    icon: Sparkles,
    title: "A stylist that knows you",
    description: "Thoughtful outfit ideas built from your own clothes, your preferences and your plans.",
  },
  {
    icon: CalendarDays,
    title: "Ready for real life",
    description: "Plan a week, dress for an occasion, and give your favourite pieces a new chapter.",
  },
];

export default function Features() {
  return (
    <section id="features" className="bg-ivory py-20 lg:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <Eyebrow>Less clutter. More clarity.</Eyebrow>
          <h2 className="mt-4 font-serif text-3xl text-ink sm:text-[2.1rem]">
            Everything you need. Already in your closet.
          </h2>
          <p className="mt-4 text-sm text-muted">
            A beautiful home for your wardrobe, and a fresh perspective on your personal style.
          </p>
        </div>
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {features.map((f) => (
            <FeatureCard key={f.title} {...f} />
          ))}
        </div>
      </div>
    </section>
  );
}
