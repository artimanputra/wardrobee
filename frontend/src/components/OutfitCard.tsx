import Image from "next/image";

export interface OutfitPiece {
  src: string;
  alt: string;
}

export interface OutfitCardProps {
  occasion: string;
  title: string;
  description: string;
  /** Main garments shown on the left (top + bottom, or a single dress). */
  main: OutfitPiece[];
  /** Accessories stacked in the right column. */
  accessories: OutfitPiece[];
}

export default function OutfitCard({ occasion, title, description, main, accessories }: OutfitCardProps) {
  const count = main.length + accessories.length;
  return (
    <article className="w-[78vw] max-w-[340px] shrink-0 snap-start rounded-xl bg-white p-3 shadow-[0_14px_40px_-30px_rgba(48,44,41,0.4)] sm:w-auto sm:max-w-none">
      <div className="grid aspect-[5/4] grid-cols-2 gap-3 rounded-lg bg-canvas p-4">
        <div className="flex min-h-0 flex-col gap-3">
          {main.map((p) => (
            <div key={p.alt} className="relative min-h-0 flex-1 overflow-hidden rounded-md">
              <Image src={p.src} alt={p.alt} fill sizes="160px" className="object-cover" />
            </div>
          ))}
        </div>
        <div className="flex min-h-0 flex-col items-center justify-between gap-2">
          {accessories.map((p) => (
            <div key={p.alt} className="relative w-[62%] flex-1 overflow-hidden rounded-md">
              <Image src={p.src} alt={p.alt} fill sizes="100px" className="object-cover" />
            </div>
          ))}
        </div>
      </div>
      <div className="px-2 pb-3 pt-4">
        <div className="flex items-center gap-2">
          <span className="rounded-full border border-rose/40 bg-blush px-2.5 py-0.5 text-[10px] text-rose-dark">
            {occasion}
          </span>
          <span className="text-[10px] text-muted">{count} owned pieces</span>
        </div>
        <h3 className="mt-3 font-serif text-lg text-ink">{title}</h3>
        <p className="mt-1 text-xs text-muted">{description}</p>
      </div>
    </article>
  );
}
