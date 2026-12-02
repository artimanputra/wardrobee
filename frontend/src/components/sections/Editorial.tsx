import Image from "next/image";
import Button from "../ui/Button";
import Eyebrow from "../ui/Eyebrow";
import { images } from "@/lib/images";

export default function Editorial() {
  return (
    <section id="about" className="bg-ivory py-20 lg:py-24">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-[1fr_1.05fr] lg:gap-16 lg:px-8">
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-canvas">
          <Image
            src={images.editorialWardrobe}
            alt="Neatly organized wardrobe with neutral clothing on wooden hangers, bags and shoes"
            fill
            sizes="(min-width: 1024px) 520px, 100vw"
            className="object-cover"
          />
        </div>
        <div>
          <Eyebrow>More you, not more things.</Eyebrow>
          <h2 className="mt-4 max-w-md font-serif text-3xl leading-snug text-ink sm:text-[2.1rem]">
            A better relationship with your wardrobe.
          </h2>
          <p className="mt-5 max-w-md text-[13px] leading-relaxed text-muted">
            Wardrobee is not another shopping list. It&apos;s a gentle invitation to slow down, rediscover forgotten
            favourites, and enjoy getting dressed with what you already have.
          </p>
          <Button href="/signup" variant="secondary" size="sm" className="mt-7">
            Meet your new wardrobe
          </Button>
        </div>
      </div>
    </section>
  );
}
