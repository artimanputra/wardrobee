import { MAIN_ROLES } from "@/lib/outfits";

export interface CollagePiece {
  id: string;
  name: string;
  role: string;
  src: string;
}

/** Flat-lay style collage: main garments on the left, shoes/bag/jewellery stacked on the right. */
export default function OutfitCollage({ pieces, className = "" }: { pieces: CollagePiece[]; className?: string }) {
  const main = pieces.filter((p) => MAIN_ROLES.has(p.role));
  const extras = pieces.filter((p) => !MAIN_ROLES.has(p.role)).slice(0, 4);

  if (!pieces.length) {
    return (
      <div className={`grid place-items-center rounded-xl bg-canvas text-center text-xs text-muted ${className}`}>
        Choose pieces to see your outfit here.
      </div>
    );
  }

  return (
    <div className={`grid grid-cols-2 gap-3 rounded-xl bg-canvas p-5 sm:gap-4 sm:p-6 ${className}`}>
      <div className="flex min-h-0 flex-col gap-3">
        {(main.length ? main : extras.slice(0, 1)).map((p) => (
          // eslint-disable-next-line @next/next/no-img-element -- private, auth-checked API image
          <img key={p.id} src={p.src} alt={p.name} className="min-h-0 w-full flex-1 object-contain mix-blend-multiply" />
        ))}
      </div>
      <div className="flex min-h-0 flex-col gap-3">
        {(main.length ? extras : extras.slice(1)).map((p) => (
          // eslint-disable-next-line @next/next/no-img-element -- private, auth-checked API image
          <img key={p.id} src={p.src} alt={p.name} className="mx-auto min-h-0 w-[75%] flex-1 object-contain mix-blend-multiply" />
        ))}
      </div>
    </div>
  );
}
