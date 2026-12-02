"use client";

import { useState } from "react";
import Link from "next/link";
import { BookmarkMinus, Heart, PanelsTopLeft, Sparkles, Trash2 } from "lucide-react";
import OutfitCollage from "./OutfitCollage";
import { apiUrl, type Outfit } from "@/lib/api";
import { titleCase } from "@/lib/outfits";

interface SavedOutfitCardProps {
  outfit: Outfit;
  onFavourite: () => void;
  onUnsave: () => void;
  onDelete: () => void;
}

export default function SavedOutfitCard({ outfit, onFavourite, onUnsave, onDelete }: SavedOutfitCardProps) {
  const [confirming, setConfirming] = useState(false);
  const fromStylist = !!outfit.generation_id;

  return (
    <article className="flex flex-col rounded-2xl border border-line bg-white p-4">
      <div className="flex items-center justify-between gap-2">
        <span className="rounded-full border border-rose/50 bg-blush px-3 py-1 text-[11px] text-ink">{titleCase(outfit.occasion)}</span>
        <button
          type="button"
          onClick={onFavourite}
          aria-pressed={outfit.is_favourite}
          aria-label={outfit.is_favourite ? "Remove from favourites" : "Add to favourites"}
          className="grid h-8 w-8 place-items-center rounded-full hover:bg-blush"
        >
          <Heart className={`h-4 w-4 text-rose ${outfit.is_favourite ? "fill-rose" : ""}`} strokeWidth={1.5} />
        </button>
      </div>

      <Link href={`/outfit-builder?outfit=${outfit.id}`} className="mt-3 block" aria-label={`Open ${outfit.name}`}>
        <OutfitCollage
          className="aspect-square"
          pieces={outfit.items.map((p) => ({ id: p.wardrobe_item_id, name: p.name, role: p.item_role, src: apiUrl(p.image_url) }))}
        />
      </Link>

      <h3 className="mt-4 truncate font-serif text-xl text-ink">{outfit.name}</h3>
      <p className="mt-1.5 flex items-center gap-1.5 text-[11px] text-muted">
        {fromStylist ? <Sparkles className="h-3.5 w-3.5 text-rose" aria-hidden /> : <PanelsTopLeft className="h-3.5 w-3.5 text-rose" aria-hidden />}
        {fromStylist ? "From your stylist" : "Built by you"} · {outfit.items.length} pieces
      </p>

      {confirming ? (
        <div role="alertdialog" aria-label="Confirm delete" className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3">
          <p className="text-xs text-ink">Delete this outfit? Your clothes stay in your wardrobe.</p>
          <div className="mt-3 flex gap-2">
            <button type="button" onClick={() => setConfirming(false)} className="rounded-lg border border-line bg-white px-3 py-2 text-[11px] font-semibold">
              Keep it
            </button>
            <button type="button" onClick={onDelete} className="rounded-lg bg-red-600 px-3 py-2 text-[11px] font-semibold text-white">
              Delete
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-auto flex items-center gap-2 pt-4">
          <Link
            href={`/outfit-builder?outfit=${outfit.id}`}
            className="flex-1 rounded-lg border border-line bg-white px-3 py-2.5 text-center text-xs font-semibold text-ink hover:border-rose/50"
          >
            Open in Builder
          </Link>
          <button
            type="button"
            onClick={onUnsave}
            aria-label="Remove from saved"
            title="Remove from saved"
            className="grid h-9 w-9 place-items-center rounded-lg border border-line text-ink hover:border-rose/50"
          >
            <BookmarkMinus className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setConfirming(true)}
            aria-label="Delete outfit"
            title="Delete outfit"
            className="grid h-9 w-9 place-items-center rounded-lg border border-line text-ink hover:border-red-300 hover:text-red-600"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      )}
    </article>
  );
}
