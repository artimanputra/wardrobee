import Link from "next/link";
import { ArrowUpRight, Sparkles } from "lucide-react";
import OutfitCollage from "../outfits/OutfitCollage";
import { apiUrl, type Outfit } from "@/lib/api";
import { titleCase } from "@/lib/outfits";

/** Today's pick from the user's saved outfits, or a nudge to create one. */
export default function OutfitOfTheDay({ outfit }: { outfit: Outfit | null }) {
  return (
    <section aria-labelledby="ootd-title" className="rounded-2xl border border-line bg-white p-4 sm:p-7">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-rose">Your outfit of the day</p>
        {outfit && <span className="rounded-full bg-sage px-3 py-1.5 text-[11px] text-ink/80">{titleCase(outfit.occasion)}</span>}
      </div>

      {outfit ? (
        <div className="mt-5 grid items-center gap-6 md:grid-cols-[minmax(0,310px)_1fr] md:gap-7">
          <OutfitCollage
            className="aspect-[31/30]"
            pieces={outfit.items.map((p) => ({ id: p.wardrobe_item_id, name: p.name, role: p.item_role, src: apiUrl(p.image_url) }))}
          />
          <div>
            <h2 id="ootd-title" className="font-serif text-3xl text-ink sm:text-[2.1rem]">
              {outfit.name}
            </h2>
            {outfit.description && <p className="mt-5 text-sm leading-relaxed text-muted">{outfit.description}</p>}
            <p className="mt-4 text-[11px] leading-relaxed text-muted">{outfit.items.map((p) => p.name).join(" · ")}</p>
            <Link
              href={`/outfit-builder?outfit=${outfit.id}`}
              className="mt-6 inline-flex items-center gap-2 rounded-lg border border-line bg-white px-5 py-3 text-sm font-semibold text-ink transition-colors hover:border-rose/50 active:scale-[0.98]"
            >
              <ArrowUpRight className="h-4 w-4" aria-hidden /> View This Outfit
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-6 rounded-xl bg-canvas px-6 py-12 text-center">
          <h2 id="ootd-title" className="font-serif text-2xl text-ink">Your first look is waiting.</h2>
          <p className="mx-auto mt-3 max-w-sm text-sm text-muted">Save an outfit and we’ll bring a favourite back here each day.</p>
          <Link
            href="/outfit-ideas"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-rose px-5 py-3 text-sm font-semibold text-ink hover:bg-rose-dark hover:text-white"
          >
            <Sparkles className="h-4 w-4" aria-hidden /> Find My Outfits
          </Link>
        </div>
      )}
    </section>
  );
}
