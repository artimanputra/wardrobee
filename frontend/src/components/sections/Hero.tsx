import Image from "next/image";
import { ArrowRight, Lock, Sparkles } from "lucide-react";
import Button from "../ui/Button";
import Eyebrow from "../ui/Eyebrow";
import { images } from "@/lib/images";

export default function Hero() {
  return (
    <section className="bg-ivory">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 pb-14 pt-10 sm:px-6 md:pt-14 lg:grid-cols-2 lg:gap-16 lg:px-8 lg:pb-16">
        <div className="max-w-lg">
          <div className="flex items-center gap-2">
            <Sparkles className="h-3.5 w-3.5 text-rose" strokeWidth={1.5} aria-hidden />
            <Eyebrow>Your wardrobe, reimagined</Eyebrow>
          </div>
          <h1 className="mt-6 font-serif text-[2.6rem] leading-[1.18] text-ink sm:text-5xl lg:text-[3.4rem]">
            Your Entire Wardrobe. One Beautiful Space.
          </h1>
          <p className="mt-6 max-w-md text-[15px] leading-relaxed text-muted">
            Fall in love with what you already own. Organize your pieces, discover outfits that feel like you, and make
            getting dressed a little more effortless.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button href="/signup">
              <ArrowRight className="h-4 w-4" aria-hidden /> Build My Wardrobe
            </Button>
            <Button href="#how-it-works" variant="secondary">
              Explore How It Works
            </Button>
          </div>
          <p className="mt-6 flex items-center gap-2 text-xs text-muted">
            <Lock className="h-3.5 w-3.5" aria-hidden /> Your clothes. Your style. Always private.
          </p>
        </div>

        <div className="relative">
          <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-canvas shadow-[0_20px_60px_-30px_rgba(48,44,41,0.3)] lg:aspect-[5/6]">
            <Image
              src={images.hero}
              alt="Woman in an ivory shirt and cream trousers carrying a tan tote on a European street"
              fill
              priority
              sizes="(min-width: 1024px) 560px, 100vw"
              className="object-cover object-top"
            />
          </div>
          <div className="absolute bottom-6 left-4 w-60 rounded-xl bg-white/95 p-5 shadow-lg backdrop-blur sm:left-6 lg:-left-6">
            <span className="inline-block rounded-full bg-sage px-2.5 py-1 text-[10px] font-medium text-sage-dark">
              Made from your wardrobe
            </span>
            <p className="mt-3 font-serif text-lg leading-snug text-ink">More possibilities. Less effort.</p>
            <p className="mt-2 text-[11px] text-muted">Wear more. Worry less.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
