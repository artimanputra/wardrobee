"use client";

import Link from "next/link";
import { Bookmark, BookmarkCheck, Check, Heart, Shuffle } from "lucide-react";
import OutfitCollage from "./OutfitCollage";
import { apiUrl, type Outfit } from "@/lib/api";
import { titleCase } from "@/lib/outfits";

interface OutfitResultCardProps {
  outfit: Outfit;
  busy: boolean;
  onToggleSave: () => void;
  onToggleFavourite: () => void;
  onTryAnother: () => void;
}

export default function OutfitResultCard({ outfit, busy, onToggleSave, onToggleFavourite, onTryAnother }: OutfitResultCardProps) {
  const pieces = outfit.items;
  return (
    <article className={`flex flex-col rounded-2xl border border-line bg-white p-4 transition-opacity sm:p-5 ${busy ? "opacity-50" : ""}`} aria-busy={busy}>
      <div className="flex items-center justify-between">
        <span className="rounded-full border border-rose/50 bg-blush px-3 py-1 text-[11px] text-ink">{titleCase(outfit.occasion)}</span>
        <button
          type="button"
          onClick={onToggleFavourite}
          aria-pressed={outfit.is_favourite}
          className="inline-flex items-center gap-1.5 text-[11px] text-muted hover:text-rose"
        >
          <Heart className={`h-4 w-4 text-rose ${outfit.is_favourite ? "fill-rose" : ""}`} strokeWidth={1.5} aria-hidden />
          {outfit.is_favourite ? "Favourited" : "Favourite"}
        </button>
      </div>

      <OutfitCollage
        className="mt-4 aspect-[15/16]"
        pieces={pieces.map((p) => ({ id: p.wardrobe_item_id, name: p.name, role: p.item_role, src: apiUrl(p.image_url) }))}
      />

      <h3 className="mt-6 font-serif text-[1.7rem] leading-tight text-ink">{outfit.name}</h3>
      <p className="mt-2 text-xs text-muted">{outfit.description}</p>

      <p className="mt-5 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-sage-dark">
        <Check className="h-3.5 w-3.5" aria-hidden /> All {pieces.length} pieces from your wardrobe
      </p>
      <ul className="mt-3 space-y-2.5">
        {pieces.map((p) => (
          <li key={p.wardrobe_item_id}>
            <Link href={`/wardrobe/${p.wardrobe_item_id}`} className="flex items-center gap-3 text-xs text-ink hover:text-rose">
              {/* eslint-disable-next-line @next/next/no-img-element -- private, auth-checked API image */}
              <img src={apiUrl(p.image_url)} alt="" className="h-7 w-7 shrink-0 object-contain mix-blend-multiply" />
              {p.name}
            </Link>
          </li>
        ))}
      </ul>

      {outfit.why_it_works && (
        <div className="mt-5 rounded-xl bg-ivory p-4">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-rose">Why it works</p>
          <p className="mt-2 text-xs leading-relaxed text-muted">{outfit.why_it_works}</p>
        </div>
      )}

      <div className="mt-auto flex flex-wrap gap-2.5 pt-5">
        <button
          type="button"
          onClick={onToggleSave}
          disabled={busy}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold transition-colors ${
            outfit.is_saved ? "border border-sage-dark/30 bg-sage text-ink" : "bg-rose text-ink hover:bg-rose-dark hover:text-white"
          }`}
        >
          {outfit.is_saved ? <BookmarkCheck className="h-4 w-4" aria-hidden /> : <Bookmark className="h-4 w-4" aria-hidden />}
          {outfit.is_saved ? "Saved" : "Save Outfit"}
        </button>
        <Link
          href={`/outfit-builder?outfit=${outfit.id}`}
          className="inline-flex items-center rounded-lg border border-line bg-white px-4 py-2.5 text-xs font-semibold text-ink hover:border-rose/50"
        >
          Customize Outfit
        </Link>
        <button
          type="button"
          onClick={onTryAnother}
          disabled={busy}
          className="inline-flex items-center gap-2 rounded-lg border border-line bg-white px-4 py-2.5 text-xs font-semibold text-ink hover:border-rose/50 disabled:cursor-wait"
        >
          <Shuffle className="h-4 w-4" aria-hidden /> {busy ? "Finding another…" : "Try Another Combination"}
        </button>
      </div>
    </article>
  );
}
