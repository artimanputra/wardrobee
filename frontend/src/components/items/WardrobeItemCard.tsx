"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import { itemImageUrl, type Item } from "@/lib/api";

interface WardrobeItemCardProps {
  item: Item;
  onToggleFavourite: (item: Item) => void;
}

export default function WardrobeItemCard({ item, onToggleFavourite }: WardrobeItemCardProps) {
  const colour = item.colours[0];
  return (
    <article className="group relative overflow-hidden rounded-xl border border-line bg-white transition-shadow hover:shadow-[0_14px_30px_-22px_rgba(48,44,41,0.45)]">
      <Link href={`/wardrobe/${item.id}`} className="block focus-visible:outline-2 focus-visible:outline-rose">
        <div className="relative aspect-[6/5] bg-canvas">
          {/* eslint-disable-next-line @next/next/no-img-element -- private, auth-checked API image */}
          <img
            src={itemImageUrl(item.id, item.updated_at)}
            alt={item.name}
            loading="lazy"
            className="h-full w-full object-contain p-4 mix-blend-multiply transition-transform duration-300 group-hover:scale-[1.03] sm:p-6"
          />
        </div>
        <div className="p-3 sm:p-4">
          <h3 className="truncate text-xs font-semibold text-ink sm:text-[13px]">{item.name}</h3>
          <p className="mt-2 flex items-center gap-1.5 truncate text-[10px] text-muted sm:text-[11px]">
            {colour && <span className="h-2 w-2 shrink-0 rounded-full border border-black/10" style={{ background: colour.hex }} aria-hidden />}
            {item.category}
            {colour && ` · ${colour.name}`}
          </p>
        </div>
      </Link>
      <button
        type="button"
        onClick={() => onToggleFavourite(item)}
        aria-pressed={item.is_favourite}
        aria-label={item.is_favourite ? `Remove ${item.name} from favourites` : `Add ${item.name} to favourites`}
        className="absolute right-2.5 top-2.5 grid h-8 w-8 place-items-center rounded-full bg-white shadow-sm transition-transform active:scale-90"
      >
        <Heart className={`h-4 w-4 ${item.is_favourite ? "fill-rose text-rose" : "text-ink"}`} strokeWidth={1.75} />
      </button>
    </article>
  );
}
